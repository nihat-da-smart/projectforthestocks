import { useState, useEffect } from "react";
import type { PredictionResult } from "@/data/mockPredictionData";
import { StockHeader } from "@/components/StockHeader";
import { SignalCard } from "@/components/SignalCard";
import { MetricsCard } from "@/components/MetricsCard";
import { PredictionChart } from "@/components/PredictionChart";
import { ConsensusCard } from "@/components/ConsensusCard";
import { RiskCard } from "@/components/RiskCard";
import { WindowForecastChart } from "@/components/WindowForecastChart";
import { RunResultsTable } from "@/components/RunResultsTable";
import { Brain, Layers, Database, Zap } from "lucide-react";

const Index = () => {
  const [data, setData] = useState<PredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Vite proxy (vite.config.ts) forwards /api to the FastAPI backend.
      const res = await fetch(`/api/predict?ticker=TSLA&num_runs=10`);
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const json = (await res.json()) as PredictionResult;
      setData(json);
    } catch (err) {
      console.error(err);
      setData(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (!data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-chart-4 to-chart-5 flex items-center justify-center animate-pulse">
            <Brain className="w-8 h-8 text-primary-foreground" />
          </div>
          <p className="text-muted-foreground">Loading LSTM Model...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-br from-chart-4/5 via-transparent to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-tr from-chart-5/5 via-transparent to-transparent rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-7xl">
        <StockHeader
          ticker={data.ticker}
          currentPrice={data.currentPrice}
          predictedReturn={data.predictedReturn}
          onRefresh={loadData}
          isLoading={isLoading}
        />

        {/* Model Info Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-fade-in" style={{ animationDelay: "0.05s" }}>
          {[
            { icon: Brain, label: "Architecture", value: "Bi-LSTM" },
            { icon: Layers, label: "Lookback", value: "20 Days" },
            { icon: Database, label: "Features", value: "8 Indicators" },
            { icon: Zap, label: "Forecast", value: "10 Days" },
          ].map((item, index) => (
            <div 
              key={item.label}
              className="flex items-center gap-3 p-4 rounded-xl bg-secondary/50 border border-border/30"
            >
              <item.icon className="w-5 h-5 text-chart-4" />
              <div>
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="text-sm font-mono font-semibold text-foreground">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <SignalCard
            action={data.action}
            confidence={data.confidence}
            predictedReturn={data.predictedReturn}
            currentPrice={data.currentPrice}
            predictedPrice={data.predictedPrice}
          />
          <MetricsCard metrics={data.metrics} />
          <div className="space-y-6">
            <ConsensusCard
              actionCounts={data.actionCounts}
              confidenceCounts={data.confidenceCounts}
              finalAction={data.action}
            />
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <PredictionChart
            futurePrices={data.futurePrices}
            currentPrice={data.currentPrice}
            action={data.action}
          />
          <WindowForecastChart windowForecasts={data.windowForecasts} />
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <RunResultsTable runResults={data.runResults} />
          </div>
          <RiskCard riskAssessment={data.riskAssessment} />
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-border/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              <span>LSTM Stock Prediction Dashboard</span>
            </div>
            <p className="text-center md:text-right text-xs">
              Built with TensorFlow/Keras • yfinance • React • Educational purposes only
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Index;
