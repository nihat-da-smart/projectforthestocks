import { cn } from "@/lib/utils";
import { Activity, Target, BarChart3 } from "lucide-react";

interface MetricsCardProps {
  metrics: {
    mse: number;
    mseStd: number;
    mape: number;
    mapeStd: number;
    accuracy: number;
    accuracyStd: number;
  };
}

export const MetricsCard = ({ metrics }: MetricsCardProps) => {
  const metricItems = [
    {
      label: "Average MSE",
      value: metrics.mse.toFixed(4),
      std: metrics.mseStd.toFixed(4),
      icon: Activity,
      color: "text-chart-4",
      bgColor: "bg-chart-4/10",
    },
    {
      label: "Average MAPE",
      value: `${(metrics.mape * 100).toFixed(2)}%`,
      std: `${(metrics.mapeStd * 100).toFixed(2)}%`,
      icon: BarChart3,
      color: "text-chart-5",
      bgColor: "bg-chart-5/10",
    },
    {
      label: "Trading Accuracy",
      value: `${(metrics.accuracy * 100).toFixed(2)}%`,
      std: `${(metrics.accuracyStd * 100).toFixed(2)}%`,
      icon: Target,
      color: "text-success",
      bgColor: "bg-success/10",
    },
  ];

  return (
    <div 
      className="glass-card rounded-2xl p-6 animate-slide-up"
      style={{ animationDelay: "0.2s" }}
    >
      <h3 className="text-lg font-semibold text-foreground mb-4">Model Performance</h3>
      <p className="text-sm text-muted-foreground mb-6">Averaged across 10 training runs</p>
      
      <div className="space-y-4">
        {metricItems.map((metric, index) => (
          <div 
            key={metric.label}
            className="flex items-center gap-4 p-3 rounded-xl bg-secondary/50 border border-border/30"
          >
            <div className={cn("p-2.5 rounded-lg", metric.bgColor)}>
              <metric.icon className={cn("w-5 h-5", metric.color)} />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">{metric.label}</p>
              <div className="flex items-baseline gap-2">
                <span className={cn("text-xl font-mono font-bold", metric.color)}>
                  {metric.value}
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  ± {metric.std}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
