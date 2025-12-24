import { cn } from "@/lib/utils";
import { Shield, AlertTriangle, CheckCircle2, Activity } from "lucide-react";

interface RiskCardProps {
  riskAssessment: {
    volatility: number;
    level: "HIGH" | "MODERATE" | "LOW";
    message: string;
  };
}

export const RiskCard = ({ riskAssessment }: RiskCardProps) => {
  const getRiskStyles = () => {
    switch (riskAssessment.level) {
      case "HIGH":
        return {
          icon: AlertTriangle,
          color: "text-destructive",
          bg: "bg-destructive/10",
          border: "border-destructive/30",
        };
      case "MODERATE":
        return {
          icon: Activity,
          color: "text-warning",
          bg: "bg-warning/10",
          border: "border-warning/30",
        };
      default:
        return {
          icon: CheckCircle2,
          color: "text-success",
          bg: "bg-success/10",
          border: "border-success/30",
        };
    }
  };

  const styles = getRiskStyles();
  const Icon = styles.icon;

  return (
    <div 
      className="glass-card rounded-2xl p-6 animate-slide-up"
      style={{ animationDelay: "0.5s" }}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-chart-5/10">
          <Shield className="w-5 h-5 text-chart-5" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">Risk Assessment</h3>
      </div>

      <div className={cn(
        "p-4 rounded-xl border",
        styles.bg,
        styles.border
      )}>
        <div className="flex items-start gap-3">
          <Icon className={cn("w-5 h-5 mt-0.5", styles.color)} />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={cn("font-semibold", styles.color)}>
                {riskAssessment.level} VOLATILITY
              </span>
              <span className="text-sm font-mono text-muted-foreground">
                ({(riskAssessment.volatility * 100).toFixed(2)}%)
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{riskAssessment.message}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-border/50">
        <p className="text-xs text-muted-foreground">
          ⚠️ DISCLAIMER: This is for educational purposes only. Always do your own research before making investment decisions.
        </p>
      </div>
    </div>
  );
};
