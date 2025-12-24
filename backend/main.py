from __future__ import annotations

from typing import List, Literal, Dict, Any
from collections import Counter

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

import numpy as np
import pandas as pd
import yfinance as yf

from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_squared_error, mean_absolute_percentage_error

from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout, Bidirectional, LayerNormalization


Action = Literal["BUY", "SELL", "HOLD"]
Confidence = Literal["High", "Moderate", "Low Risk"]
RiskLevel = Literal["HIGH", "MODERATE", "LOW"]

app = FastAPI(title="Chart Genie Model API", version="1.0.0")

# If you use the Vite proxy, CORS isn't required. Keeping it enabled makes direct calls easy too.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------
# DATA + FEATURE ENGINEERING
# --------------------------

def download_data(ticker: str = "TSLA", period: str = "5y") -> pd.DataFrame:
    df = yf.download(ticker, period=period)[["Open", "High", "Low", "Close", "Volume"]]

    df["Return"] = df["Close"].pct_change()
    df["LogReturn"] = np.log1p(df["Return"])
    df["MA5"] = df["Close"].rolling(window=5).mean()
    df["MA10"] = df["Close"].rolling(window=10).mean()
    df["Volatility"] = df["LogReturn"].rolling(window=10).std()
    df["Price_Change_1d"] = df["Close"].diff(1)
    df["Price_Change_3d"] = df["Close"].diff(3)

    df["Rolling_Slope_5"] = df["Close"].rolling(5).apply(
        lambda x: np.polyfit(range(5), x, 1)[0] if len(x) == 5 else np.nan
    )

    # RSI (simple rolling)
    delta = df["Close"].diff()
    gain = np.where(delta > 0, delta, 0).flatten()
    loss = np.where(delta < 0, -delta, 0).flatten()
    avg_gain = pd.Series(gain, index=df.index).rolling(14).mean()
    avg_loss = pd.Series(loss, index=df.index).rolling(14).mean()
    rs = avg_gain / avg_loss
    df["RSI"] = 100 - (100 / (1 + rs))

    df = df.dropna()
    return df


def scale_features(
    df_train: pd.DataFrame, df_test: pd.DataFrame, features: List[str]
) -> tuple[np.ndarray, np.ndarray, MinMaxScaler]:
    scaler = MinMaxScaler()
    scaler.fit(df_train[features])
    train_scaled = scaler.transform(df_train[features])
    test_scaled = scaler.transform(df_test[features])
    return train_scaled, test_scaled, scaler


def create_lstm_sequences(
    scaled_data: np.ndarray, lookback: int = 20, pred_days: int = 10
) -> tuple[np.ndarray, np.ndarray]:
    X, y = [], []
    for i in range(len(scaled_data) - lookback - pred_days):
        X.append(scaled_data[i : i + lookback])
        y.append(scaled_data[i + lookback : i + lookback + pred_days, 0])
    return np.array(X), np.array(y)


# --------------------------
# MODEL
# --------------------------

def build_model(
    timesteps: int,
    n_features: int,
    pred_days: int,
    bidirectional: bool = True,
    dropout_rate: float = 0.2,
) -> Sequential:
    model = Sequential()

    if bidirectional:
        model.add(
            Bidirectional(
                LSTM(64, return_sequences=True),
                input_shape=(timesteps, n_features),
            )
        )
    else:
        model.add(LSTM(64, return_sequences=True, input_shape=(timesteps, n_features)))

    model.add(Dropout(dropout_rate))
    model.add(LayerNormalization())

    if bidirectional:
        model.add(Bidirectional(LSTM(32)))
    else:
        model.add(LSTM(32))

    model.add(Dropout(dropout_rate))
    model.add(Dense(pred_days))

    model.compile(optimizer="adam", loss="mse")
    return model


def inverse_close(scaler: MinMaxScaler, scaled_close: np.ndarray) -> np.ndarray:
    """Inverse-transform ONLY the Close column (no zero-padding tricks)."""
    close_min = scaler.data_min_[0]
    close_max = scaler.data_max_[0]
    return scaled_close * (close_max - close_min) + close_min


def predict_windows(
    model: Sequential,
    X_test: np.ndarray,
    y_test: np.ndarray,
    scaler: MinMaxScaler,
) -> tuple[np.ndarray, np.ndarray, float, float]:
    y_pred_scaled = model.predict(X_test, verbose=0)  # (n_samples, pred_days)
    y_pred = inverse_close(scaler, y_pred_scaled)
    y_true = inverse_close(scaler, y_test)

    usable = min(len(y_pred), len(y_true))
    y_pred = y_pred[:usable]
    y_true = y_true[:usable]

    mse = float(mean_squared_error(y_true.flatten(), y_pred.flatten()))
    mape = float(mean_absolute_percentage_error(y_true.flatten(), y_pred.flatten()))
    return y_true, y_pred, mse, mape


def simulate_buy_sell_hold(
    actuals: np.ndarray, preds: np.ndarray, threshold: float = 0.01
) -> tuple[List[Dict[str, Any]], float]:
    results: List[Dict[str, Any]] = []
    for i in range(len(actuals)):
        true = actuals[i]
        pred = preds[i]

        actual_return = float((true[-1] - true[0]) / true[0])
        predicted_return = float((pred[-1] - pred[0]) / pred[0])

        if predicted_return >= threshold:
            action: Action = "BUY"
        elif predicted_return <= -threshold:
            action = "SELL"
        else:
            action = "HOLD"

        if action == "BUY" and actual_return > 0:
            correct = True
        elif action == "SELL" and actual_return < 0:
            correct = True
        elif action == "HOLD" and abs(actual_return) < threshold:
            correct = True
        else:
            correct = False

        results.append(
            {
                "week": i + 1,
                "action": action,
                "predictedReturn": predicted_return,
                "actualReturn": actual_return,
                "correct": correct,
            }
        )

    accuracy = float(sum(1 for r in results if r["correct"]) / max(1, len(results)))
    return results, accuracy


def predict_future_path_rebased(
    model: Sequential,
    df: pd.DataFrame,
    scaler: MinMaxScaler,
    features: List[str],
    lookback: int,
    pred_days: int,
) -> np.ndarray:
    recent = df[features].tail(lookback).values
    recent_scaled = scaler.transform(recent)
    X_future = recent_scaled.reshape(1, lookback, len(features))

    future_scaled = model.predict(X_future, verbose=0)[0]  # (pred_days,)
    future_raw = inverse_close(scaler, future_scaled)

    current_price = float(df["Close"].iloc[-1])
    rebased = future_raw - future_raw[0] + current_price
    return rebased


def action_from_return(ret: float, threshold: float) -> tuple[Action, Confidence]:
    if ret >= threshold:
        return "BUY", ("High" if ret >= 2 * threshold else "Moderate")
    if ret <= -threshold:
        return "SELL", ("High" if ret <= -2 * threshold else "Moderate")
    return "HOLD", "Low Risk"


def risk_from_path(path: np.ndarray) -> Dict[str, Any]:
    vol = float(np.std(path) / np.mean(path))
    if vol > 0.05:
        return {
            "volatility": vol,
            "level": "HIGH",
            "message": "HIGH VOLATILITY - Consider smaller position sizes",
        }
    if vol > 0.02:
        return {
            "volatility": vol,
            "level": "MODERATE",
            "message": "MODERATE VOLATILITY - Normal risk",
        }
    return {
        "volatility": vol,
        "level": "LOW",
        "message": "LOW VOLATILITY - Relatively stable prediction",
    }


# --------------------------
# API
# --------------------------


@app.get("/api/predict")
def api_predict(
    ticker: str = Query("TSLA"),
    period: str = Query("5y"),
    lookback: int = Query(20, ge=5, le=200),
    pred_days: int = Query(10, ge=2, le=60),
    num_runs: int = Query(10, ge=1, le=30),
    threshold: float = Query(0.01, ge=0.0, le=0.2),
    epochs: int = Query(50, ge=1, le=500),
    batch_size: int = Query(32, ge=1, le=1024),
    bidirectional: bool = Query(True),
    dropout_rate: float = Query(0.2, ge=0.0, le=0.8),
    windows_to_return: int = Query(5, ge=1, le=20),
):
    features = [
        "Close",
        "MA5",
        "MA10",
        "Volatility",
        "Price_Change_1d",
        "Price_Change_3d",
        "Rolling_Slope_5",
        "RSI",
    ]

    df = download_data(ticker, period=period)
    if len(df) < (lookback + pred_days + 30):
        return {"error": f"Not enough data after feature engineering. Rows={len(df)}"}

    split = int(len(df) * 0.8)
    df_train, df_test = df.iloc[:split], df.iloc[split:]

    train_scaled, test_scaled, scaler = scale_features(df_train, df_test, features)
    X_train, y_train = create_lstm_sequences(train_scaled, lookback, pred_days)
    X_test, y_test = create_lstm_sequences(test_scaled, lookback, pred_days)

    if len(X_train) == 0 or len(X_test) == 0:
        return {
            "error": "Sequence generation produced empty train/test sets. Reduce lookback/pred_days or use longer period."
        }

    current_price = float(df["Close"].iloc[-1])

    mse_list: List[float] = []
    mape_list: List[float] = []
    acc_list: List[float] = []

    actions: List[str] = []
    confidences: List[str] = []

    future_returns: List[float] = []
    future_paths: List[np.ndarray] = []

    run_results: List[Dict[str, Any]] = []
    window_forecasts_payload: List[Dict[str, Any]] = []

    for r in range(num_runs):
        model = build_model(
            lookback,
            X_train.shape[2],
            pred_days,
            bidirectional=bidirectional,
            dropout_rate=dropout_rate,
        )
        model.fit(X_train, y_train, epochs=epochs, batch_size=batch_size, verbose=0)

        actual_windows, pred_windows, mse, mape = predict_windows(model, X_test, y_test, scaler)
        _, accuracy = simulate_buy_sell_hold(actual_windows, pred_windows, threshold=threshold)

        # Run-level signal based on the FIRST forecast window's predicted return
        run_pred_ret = float((pred_windows[0, -1] - pred_windows[0, 0]) / pred_windows[0, 0])
        run_action, run_conf = action_from_return(run_pred_ret, threshold)

        mse_list.append(mse)
        mape_list.append(mape)
        acc_list.append(accuracy)
        actions.append(run_action)
        confidences.append(run_conf)

        run_results.append(
            {
                "run": r + 1,
                "mse": mse,
                "mape": mape,
                "accuracy": accuracy,
                "signal": run_action,
                "predictedReturn": run_pred_ret,
            }
        )

        # Future path (rebased)
        future_path = predict_future_path_rebased(model, df, scaler, features, lookback, pred_days)
        future_paths.append(future_path)

        ret_h = float((future_path[-1] - current_price) / current_price)
        future_returns.append(ret_h)

        # Return a few window forecasts from the LAST run for chart display
        if r == num_runs - 1:
            windows_n = min(windows_to_return, len(actual_windows))
            window_forecasts_payload = [
                {
                    "window": i + 1,
                    "actual": [float(x) for x in actual_windows[i].tolist()],
                    "predicted": [float(x) for x in pred_windows[i].tolist()],
                }
                for i in range(windows_n)
            ]

    mse_avg, mse_std = float(np.mean(mse_list)), float(np.std(mse_list))
    mape_avg, mape_std = float(np.mean(mape_list)), float(np.std(mape_list))
    acc_avg, acc_std = float(np.mean(acc_list)), float(np.std(acc_list))

    # Mean future path (across runs)
    future_path_mean = np.mean(np.vstack(future_paths), axis=0)
    avg_future_return = float(np.mean(future_returns))

    action_counts = Counter(actions)
    confidence_counts = Counter(confidences)

    consensus_action = action_counts.most_common(1)[0][0]
    _, consensus_conf = action_from_return(avg_future_return, threshold)

    predicted_price = float(current_price * (1 + avg_future_return))

    return {
        "ticker": ticker.upper(),
        "currentPrice": current_price,
        "predictedPrice": predicted_price,
        "predictedReturn": avg_future_return,
        "action": consensus_action,
        "confidence": consensus_conf,
        "futurePrices": [float(x) for x in future_path_mean.tolist()],
        "metrics": {
            "mse": mse_avg,
            "mseStd": mse_std,
            "mape": mape_avg,
            "mapeStd": mape_std,
            "accuracy": acc_avg,
            "accuracyStd": acc_std,
        },
        "runResults": run_results,
        "windowForecasts": window_forecasts_payload,
        "actionCounts": [
            {"action": k, "count": v} for k, v in action_counts.most_common()
        ],
        "confidenceCounts": [
            {"confidence": k, "count": v} for k, v in confidence_counts.most_common()
        ],
        "riskAssessment": risk_from_path(future_path_mean),
    }
