import { TrendingUp, TrendingDown, Minus, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface SignalCardProps {
  action: "BUY" | "SELL" | "HOLD";
  confidence: string;
  predictedReturn: number;
  currentPrice: number;
  predictedPrice: number;
}

export const SignalCard = ({ 
  action, 
  confidence, 
  predictedReturn, 
  currentPrice, 
  predictedPrice 
}: SignalCardProps) => {
  const getSignalStyles = () => {
    switch (action) {
      case "BUY":
        return {
          bg: "bg-success/10",
          border: "border-success/30",
          glow: "glow-success",
          text: "text-success",
          icon: TrendingUp,
          gradient: "from-emerald-500/20 to-emerald-600/5",
        };
      case "SELL":
        return {
          bg: "bg-destructive/10",
          border: "border-destructive/30",
          glow: "glow-destructive",
          text: "text-destructive",
          icon: TrendingDown,
          gradient: "from-red-500/20 to-red-600/5",
        };
      default:
        return {
          bg: "bg-warning/10",
          border: "border-warning/30",
          glow: "glow-warning",
          text: "text-warning",
          icon: Minus,
          gradient: "from-amber-500/20 to-amber-600/5",
        };
    }
  };

  const styles = getSignalStyles();
  const Icon = styles.icon;

  return (
    <div 
      className={cn(
        "relative overflow-hidden rounded-2xl border p-6",
        styles.bg,
        styles.border,
        styles.glow,
        "animate-slide-up"
      )}
      style={{ animationDelay: "0.1s" }}
    >
      <div className={cn("absolute inset-0 bg-gradient-to-br", styles.gradient)} />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={cn(
              "flex items-center justify-center w-14 h-14 rounded-xl",
              styles.bg,
              "border",
              styles.border
            )}>
              <Icon className={cn("w-7 h-7", styles.text)} />
            </div>
            <div>
              <h3 className={cn("text-3xl font-bold font-mono", styles.text)}>
                {action}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{confidence} Confidence</span>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-sm text-muted-foreground mb-1">Expected Return</p>
            <p className={cn("text-2xl font-bold font-mono", styles.text)}>
              {predictedReturn >= 0 ? "+" : ""}{(predictedReturn * 100).toFixed(2)}%
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-border/50">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Current Price</p>
            <p className="text-xl font-mono font-semibold text-foreground">
              ${currentPrice.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">10-Day Target</p>
            <p className={cn("text-xl font-mono font-semibold", styles.text)}>
              ${predictedPrice.toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
