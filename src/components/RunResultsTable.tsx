import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle2, XCircle, Clock } from "lucide-react";

interface RunResultsTableProps {
  runResults: {
    run: number;
    mse: number;
    mape: number;
    accuracy: number;
    signal: "BUY" | "SELL" | "HOLD";
    predictedReturn: number;
  }[];
}

export const RunResultsTable = ({ runResults }: RunResultsTableProps) => {
  const getSignalBadge = (signal: string) => {
    switch (signal) {
      case "BUY":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono bg-success/20 text-success border border-success/30">
            <CheckCircle2 className="w-3 h-3" />
            BUY
          </span>
        );
      case "SELL":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono bg-destructive/20 text-destructive border border-destructive/30">
            <XCircle className="w-3 h-3" />
            SELL
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono bg-warning/20 text-warning border border-warning/30">
            <Clock className="w-3 h-3" />
            HOLD
          </span>
        );
    }
  };

  return (
    <div 
      className="glass-card rounded-2xl p-6 animate-slide-up"
      style={{ animationDelay: "0.7s" }}
    >
      <h3 className="text-lg font-semibold text-foreground mb-2">Training Run Details</h3>
      <p className="text-sm text-muted-foreground mb-6">Individual run metrics and signals</p>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="text-muted-foreground font-medium">Run</TableHead>
              <TableHead className="text-muted-foreground font-medium">MSE</TableHead>
              <TableHead className="text-muted-foreground font-medium">MAPE</TableHead>
              <TableHead className="text-muted-foreground font-medium">Accuracy</TableHead>
              <TableHead className="text-muted-foreground font-medium">Return</TableHead>
              <TableHead className="text-muted-foreground font-medium">Signal</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {runResults.map((result) => (
              <TableRow 
                key={result.run} 
                className="border-border/30 hover:bg-secondary/30 transition-colors"
              >
                <TableCell className="font-mono text-foreground">#{result.run}</TableCell>
                <TableCell className="font-mono text-muted-foreground">{result.mse.toFixed(2)}</TableCell>
                <TableCell className="font-mono text-muted-foreground">{(result.mape * 100).toFixed(2)}%</TableCell>
                <TableCell className="font-mono text-muted-foreground">{(result.accuracy * 100).toFixed(1)}%</TableCell>
                <TableCell className={cn(
                  "font-mono",
                  result.predictedReturn >= 0 ? "text-success" : "text-destructive"
                )}>
                  {result.predictedReturn >= 0 ? "+" : ""}{(result.predictedReturn * 100).toFixed(2)}%
                </TableCell>
                <TableCell>{getSignalBadge(result.signal)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
