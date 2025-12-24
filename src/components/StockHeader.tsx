import { TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface StockHeaderProps {
  ticker: string;
  currentPrice: number;
  predictedReturn: number;
  onRefresh: () => void;
  isLoading?: boolean;
}

export const StockHeader = ({ 
  ticker, 
  currentPrice, 
  predictedReturn, 
  onRefresh,
  isLoading 
}: StockHeaderProps) => {
  const isPositive = predictedReturn >= 0;

  return (
    <header className="mb-8 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-chart-4 to-chart-5 flex items-center justify-center text-2xl font-bold text-primary-foreground">
              {ticker.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold text-foreground font-mono">{ticker}</h1>
                <span className="text-sm text-muted-foreground">Tesla Inc.</span>
              </div>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-2xl font-mono font-bold text-foreground">
                  ${currentPrice.toFixed(2)}
                </span>
                <span className={cn(
                  "flex items-center gap-1 px-2 py-0.5 rounded-full text-sm font-mono font-semibold",
                  isPositive 
                    ? "bg-success/20 text-success" 
                    : "bg-destructive/20 text-destructive"
                )}>
                  {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                  {isPositive ? "+" : ""}{(predictedReturn * 100).toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={onRefresh}
          disabled={isLoading}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-xl",
            "bg-secondary hover:bg-accent transition-all duration-200",
            "border border-border/50 text-foreground",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
          <span className="text-sm font-medium">Refresh Prediction</span>
        </button>
      </div>

      <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          LSTM Model Active
        </span>
        <span className="text-border">•</span>
        <span>Bi-directional • 10 Ensemble Runs • 5Y Training Data</span>
      </div>
    </header>
  );
};
