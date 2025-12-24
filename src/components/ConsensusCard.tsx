import { cn } from "@/lib/utils";
import { PieChart, Users } from "lucide-react";

interface ConsensusCardProps {
  actionCounts: { action: string; count: number }[];
  confidenceCounts: { confidence: string; count: number }[];
  finalAction: string;
}

export const ConsensusCard = ({ actionCounts, confidenceCounts, finalAction }: ConsensusCardProps) => {
  const getActionColor = (action: string) => {
    switch (action) {
      case "BUY": return "bg-success text-success-foreground";
      case "SELL": return "bg-destructive text-destructive-foreground";
      default: return "bg-warning text-warning-foreground";
    }
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case "High": return "text-success";
      case "Moderate": return "text-chart-4";
      default: return "text-muted-foreground";
    }
  };

  return (
    <div 
      className="glass-card rounded-2xl p-6 animate-slide-up"
      style={{ animationDelay: "0.4s" }}
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-chart-4/10">
          <PieChart className="w-5 h-5 text-chart-4" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">Consensus Analysis</h3>
          <p className="text-sm text-muted-foreground">10 model runs aggregated</p>
        </div>
      </div>

      <div className="mb-6">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Signal Distribution</p>
        <div className="space-y-2">
          {actionCounts.map((item) => (
            <div key={item.action} className="flex items-center gap-3">
              <span className={cn(
                "px-3 py-1 rounded-full text-sm font-mono font-semibold",
                getActionColor(item.action)
              )}>
                {item.action}
              </span>
              <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                <div 
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    item.action === "BUY" ? "bg-success" : 
                    item.action === "SELL" ? "bg-destructive" : "bg-warning"
                  )}
                  style={{ width: `${(item.count / 10) * 100}%` }}
                />
              </div>
              <span className="text-sm font-mono text-muted-foreground w-12 text-right">
                {item.count}/10
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Confidence Breakdown</p>
        <div className="flex flex-wrap gap-2">
          {confidenceCounts.map((item) => (
            <div 
              key={item.confidence}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary border border-border/30"
            >
              <span className={cn("text-sm font-medium", getConfidenceColor(item.confidence))}>
                {item.confidence}
              </span>
              <span className="text-sm font-mono text-muted-foreground">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Final Consensus</span>
          </div>
          <span className={cn(
            "px-4 py-2 rounded-lg text-lg font-mono font-bold",
            getActionColor(finalAction)
          )}>
            {finalAction}
          </span>
        </div>
      </div>
    </div>
  );
};
