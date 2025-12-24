import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { cn } from "@/lib/utils";

interface PredictionChartProps {
  futurePrices: number[];
  currentPrice: number;
  action: "BUY" | "SELL" | "HOLD";
}

export const PredictionChart = ({ futurePrices, currentPrice, action }: PredictionChartProps) => {
  const data = futurePrices.map((price, index) => ({
    day: index + 1,
    price: price,
    label: `Day ${index + 1}`,
  }));

  const getColors = () => {
    switch (action) {
      case "BUY":
        return {
          stroke: "hsl(160, 84%, 39%)",
          fill: "url(#successGradient)",
        };
      case "SELL":
        return {
          stroke: "hsl(0, 72%, 51%)",
          fill: "url(#destructiveGradient)",
        };
      default:
        return {
          stroke: "hsl(45, 93%, 47%)",
          fill: "url(#warningGradient)",
        };
    }
  };

  const colors = getColors();
  const minPrice = Math.min(...futurePrices, currentPrice) * 0.98;
  const maxPrice = Math.max(...futurePrices, currentPrice) * 1.02;

  return (
    <div 
      className="glass-card rounded-2xl p-6 animate-slide-up"
      style={{ animationDelay: "0.3s" }}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">10-Day Price Forecast</h3>
          <p className="text-sm text-muted-foreground">Rebased prediction path</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary border border-border/50">
          <div 
            className="w-3 h-3 rounded-full animate-pulse"
            style={{ backgroundColor: colors.stroke }}
          />
          <span className="text-sm font-mono text-muted-foreground">LSTM Model</span>
        </div>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="successGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="destructiveGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="warningGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(45, 93%, 47%)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="hsl(45, 93%, 47%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            
            <XAxis 
              dataKey="day" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }}
              tickFormatter={(value) => `D${value}`}
            />
            <YAxis 
              domain={[minPrice, maxPrice]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }}
              tickFormatter={(value) => `$${value.toFixed(0)}`}
              width={55}
            />
            
            <ReferenceLine 
              y={currentPrice} 
              stroke="hsl(215, 20%, 35%)" 
              strokeDasharray="5 5"
              label={{ 
                value: `Current: $${currentPrice.toFixed(2)}`, 
                position: "right",
                fill: "hsl(215, 20%, 55%)",
                fontSize: 11,
              }}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(220, 18%, 12%)",
                border: "1px solid hsl(220, 14%, 20%)",
                borderRadius: "12px",
                boxShadow: "0 10px 40px rgba(0,0,0,0.4)",
              }}
              labelStyle={{ color: "hsl(215, 20%, 55%)", marginBottom: 4 }}
              formatter={(value: number) => [
                <span className="font-mono font-bold text-foreground">${value.toFixed(2)}</span>,
                "Price"
              ]}
              labelFormatter={(label) => `Day ${label}`}
            />
            
            <Area
              type="monotone"
              dataKey="price"
              stroke={colors.stroke}
              strokeWidth={3}
              fill={colors.fill}
              dot={{
                fill: colors.stroke,
                strokeWidth: 2,
                r: 4,
                stroke: "hsl(220, 18%, 10%)",
              }}
              activeDot={{
                r: 6,
                stroke: colors.stroke,
                strokeWidth: 2,
                fill: "hsl(220, 18%, 10%)",
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
