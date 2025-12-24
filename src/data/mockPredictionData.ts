// Simulated data representing LSTM model output
export interface PredictionResult {
  ticker: string;
  currentPrice: number;
  predictedPrice: number;
  predictedReturn: number;
  action: "BUY" | "SELL" | "HOLD";
  confidence: "High" | "Moderate" | "Low Risk";
  futurePrices: number[];
  metrics: {
    mse: number;
    mseStd: number;
    mape: number;
    mapeStd: number;
    accuracy: number;
    accuracyStd: number;
  };
  runResults: {
    run: number;
    mse: number;
    mape: number;
    accuracy: number;
    signal: "BUY" | "SELL" | "HOLD";
    predictedReturn: number;
  }[];
  windowForecasts: {
    window: number;
    actual: number[];
    predicted: number[];
  }[];
  actionCounts: { action: string; count: number }[];
  confidenceCounts: { confidence: string; count: number }[];
  riskAssessment: {
    volatility: number;
    level: "HIGH" | "MODERATE" | "LOW";
    message: string;
  };
}

export const generateMockData = (ticker: string = "TSLA"): PredictionResult => {
  const currentPrice = 248.50;
  const isPositive = Math.random() > 0.4;
  const returnMagnitude = 0.02 + Math.random() * 0.05;
  const predictedReturn = isPositive ? returnMagnitude : -returnMagnitude;
  const predictedPrice = currentPrice * (1 + predictedReturn);
  
  // Generate future price path
  const futurePrices: number[] = [];
  let price = currentPrice;
  const dailyReturn = predictedReturn / 10;
  const volatility = 0.015;
  
  for (let i = 0; i < 10; i++) {
    const noise = (Math.random() - 0.5) * volatility * currentPrice;
    price = price * (1 + dailyReturn) + noise;
    futurePrices.push(Number(price.toFixed(2)));
  }

  // Determine action and confidence
  let action: "BUY" | "SELL" | "HOLD";
  let confidence: "High" | "Moderate" | "Low Risk";
  
  if (predictedReturn >= 0.02) {
    action = "BUY";
    confidence = predictedReturn >= 0.04 ? "High" : "Moderate";
  } else if (predictedReturn <= -0.02) {
    action = "SELL";
    confidence = predictedReturn <= -0.04 ? "High" : "Moderate";
  } else {
    action = "HOLD";
    confidence = "Low Risk";
  }

  // Generate run results
  const runResults = Array.from({ length: 10 }, (_, i) => ({
    run: i + 1,
    mse: 120 + Math.random() * 80,
    mape: 0.02 + Math.random() * 0.03,
    accuracy: 0.55 + Math.random() * 0.25,
    signal: ["BUY", "SELL", "HOLD"][Math.floor(Math.random() * 3)] as "BUY" | "SELL" | "HOLD",
    predictedReturn: predictedReturn + (Math.random() - 0.5) * 0.02,
  }));

  // Override most signals to match main action for consistency
  runResults.forEach((r, i) => {
    if (i < 7) r.signal = action;
  });

  // Generate window forecasts
  const windowForecasts = Array.from({ length: 5 }, (_, windowIndex) => {
    const basePrice = 240 + Math.random() * 20;
    const actual: number[] = [];
    const predicted: number[] = [];
    
    for (let day = 0; day < 10; day++) {
      const actualPrice = basePrice + (Math.random() - 0.3) * 15 + day * 0.5;
      const predPrice = actualPrice + (Math.random() - 0.5) * 8;
      actual.push(Number(actualPrice.toFixed(2)));
      predicted.push(Number(predPrice.toFixed(2)));
    }
    
    return { window: windowIndex + 1, actual, predicted };
  });

  // Count actions
  const actionCounts = [
    { action: "BUY", count: runResults.filter(r => r.signal === "BUY").length },
    { action: "SELL", count: runResults.filter(r => r.signal === "SELL").length },
    { action: "HOLD", count: runResults.filter(r => r.signal === "HOLD").length },
  ].filter(a => a.count > 0).sort((a, b) => b.count - a.count);

  // Calculate metrics
  const avgMse = runResults.reduce((a, b) => a + b.mse, 0) / 10;
  const avgMape = runResults.reduce((a, b) => a + b.mape, 0) / 10;
  const avgAccuracy = runResults.reduce((a, b) => a + b.accuracy, 0) / 10;

  const mseStd = Math.sqrt(runResults.reduce((a, b) => a + Math.pow(b.mse - avgMse, 2), 0) / 10);
  const mapeStd = Math.sqrt(runResults.reduce((a, b) => a + Math.pow(b.mape - avgMape, 2), 0) / 10);
  const accuracyStd = Math.sqrt(runResults.reduce((a, b) => a + Math.pow(b.accuracy - avgAccuracy, 2), 0) / 10);

  // Risk assessment
  const priceVolatility = 0.02 + Math.random() * 0.04;
  let riskLevel: "HIGH" | "MODERATE" | "LOW";
  let riskMessage: string;
  
  if (priceVolatility > 0.05) {
    riskLevel = "HIGH";
    riskMessage = "HIGH VOLATILITY - Consider smaller position sizes";
  } else if (priceVolatility > 0.02) {
    riskLevel = "MODERATE";
    riskMessage = "MODERATE VOLATILITY - Normal risk";
  } else {
    riskLevel = "LOW";
    riskMessage = "LOW VOLATILITY - Relatively stable prediction";
  }

  return {
    ticker,
    currentPrice,
    predictedPrice: Number(predictedPrice.toFixed(2)),
    predictedReturn,
    action,
    confidence,
    futurePrices,
    metrics: {
      mse: Number(avgMse.toFixed(4)),
      mseStd: Number(mseStd.toFixed(4)),
      mape: Number(avgMape.toFixed(4)),
      mapeStd: Number(mapeStd.toFixed(4)),
      accuracy: Number(avgAccuracy.toFixed(4)),
      accuracyStd: Number(accuracyStd.toFixed(4)),
    },
    runResults,
    windowForecasts,
    actionCounts,
    confidenceCounts: [
      { confidence: "High", count: 6 },
      { confidence: "Moderate", count: 3 },
      { confidence: "Low Risk", count: 1 },
    ],
    riskAssessment: {
      volatility: priceVolatility,
      level: riskLevel,
      message: riskMessage,
    },
  };
};
