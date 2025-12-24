import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface WindowForecastChartProps {
  windowForecasts: {
    window: number;
    actual: number[];
    predicted: number[];
  }[];
}

export const WindowForecastChart = ({ windowForecasts }: WindowForecastChartProps) => {
  const [selectedWindow, setSelectedWindow] = useState(0);
  
  const currentWindow = windowForecasts[selectedWindow];
  
  const data = currentWindow.actual.map((actual, index) => ({
    day: index + 1,
    actual,
    predicted: currentWindow.predicted[index],
  }));

  const handlePrev = () => {
    setSelectedWindow((prev) => (prev > 0 ? prev - 1 : windowForecasts.length - 1));
  };

  const handleNext = () => {
    setSelectedWindow((prev) => (prev < windowForecasts.length - 1 ? prev + 1 : 0));
  };

  return (
    <div 
      className="glass-card rounded-2xl p-6 animate-slide-up"
      style={{ animationDelay: "0.6s" }}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Multi-Window Validation</h3>
          <p className="text-sm text-muted-foreground">Actual vs Predicted comparison</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={handlePrev}
            className="p-2 rounded-lg bg-secondary hover:bg-accent transition-colors border border-border/50"
          >
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <span className="px-3 py-1.5 rounded-lg bg-secondary border border-border/50 text-sm font-mono">
            Window {currentWindow.window}/{windowForecasts.length}
          </span>
          <button 
            onClick={handleNext}
            className="p-2 rounded-lg bg-secondary hover:bg-accent transition-colors border border-border/50"
          >
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <XAxis 
              dataKey="day" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }}
              tickFormatter={(value) => `D${value}`}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }}
              tickFormatter={(value) => `$${value.toFixed(0)}`}
              width={55}
            />
            
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(220, 18%, 12%)",
                border: "1px solid hsl(220, 14%, 20%)",
                borderRadius: "12px",
                boxShadow: "0 10px 40px rgba(0,0,0,0.4)",
              }}
              labelStyle={{ color: "hsl(215, 20%, 55%)", marginBottom: 4 }}
              formatter={(value: number, name: string) => [
                <span className="font-mono font-bold">${value.toFixed(2)}</span>,
                name === "actual" ? "Actual" : "Predicted"
              ]}
              labelFormatter={(label) => `Day ${label}`}
            />
            
            <Legend 
              verticalAlign="top"
              height={36}
              formatter={(value) => (
                <span className="text-sm text-muted-foreground capitalize">{value}</span>
              )}
            />
            
            <Line
              type="monotone"
              dataKey="actual"
              stroke="hsl(215, 20%, 65%)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: "hsl(215, 20%, 65%)", r: 3 }}
            />
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="hsl(217, 91%, 60%)"
              strokeWidth={2}
              dot={{ 
                fill: "hsl(217, 91%, 60%)", 
                r: 4,
                stroke: "hsl(220, 18%, 10%)",
                strokeWidth: 2,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
