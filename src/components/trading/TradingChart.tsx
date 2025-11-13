
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, BarChart3 } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

interface TradingChartProps {
  selectedPair: string;
}

export const TradingChart = ({ selectedPair }: TradingChartProps) => {
  const [timeframe, setTimeframe] = useState("1D");
  const [chartType, setChartType] = useState("line");

  // Mock chart data
  const chartData = [
    { time: "00:00", price: 43250, volume: 1234 },
    { time: "04:00", price: 43180, volume: 1456 },
    { time: "08:00", price: 43420, volume: 1123 },
    { time: "12:00", price: 43580, volume: 1789 },
    { time: "16:00", price: 43340, volume: 1345 },
    { time: "20:00", price: 43490, volume: 1567 },
    { time: "24:00", price: 43650, volume: 1432 },
  ];

  const chartConfig = {
    price: {
      label: "Price",
      color: "#B1420A",
    },
    volume: {
      label: "Volume",
      color: "#D2691E",
    },
  };

  const timeframes = ["1M", "5M", "15M", "1H", "4H", "1D", "1W"];

  return (
    <Card className="vdex-card bg-[#1C1C1E] border-[#2C2C2E] h-full">
      <CardHeader className="pb-2 md:pb-4">
        <div className="flex items-center justify-between flex-wrap gap-2 md:gap-4">
          <div className="flex items-center gap-2 md:gap-4">
            <CardTitle className="text-white font-semibold text-sm md:text-base">{selectedPair}</CardTitle>
            <div className="flex items-center gap-1 md:gap-2">
              <span className="text-lg md:text-2xl font-bold text-white">$43,650.32</span>
              <div className="flex items-center gap-1 text-[#34C759]">
                <TrendingUp className="w-3 h-3 md:w-4 md:h-4" />
                <span className="text-xs md:text-sm">+2.45%</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-1 md:gap-2">
            {/* Chart Type Selector - Hidden on very small screens */}
            <div className="hidden sm:flex gap-1">
              <Button
                variant={chartType === "line" ? "default" : "ghost"}
                size="sm"
                onClick={() => setChartType("line")}
                className={`text-xs ${chartType === "line" ? "button-gradient" : "text-[#8E8E93] hover:text-white"}`}
              >
                Line
              </Button>
              <Button
                variant={chartType === "area" ? "default" : "ghost"}
                size="sm"
                onClick={() => setChartType("area")}
                className={`text-xs ${chartType === "area" ? "button-gradient" : "text-[#8E8E93] hover:text-white"}`}
              >
                Area
              </Button>
            </div>
            
            {/* Timeframe Selector */}
            <div className="flex gap-0.5 md:gap-1 overflow-x-auto">
              {timeframes.map((tf) => (
                <Button
                  key={tf}
                  variant={timeframe === tf ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setTimeframe(tf)}
                  className={`vdex-button text-xs px-2 md:px-3 ${
                    timeframe === tf 
                      ? "button-gradient text-white" 
                      : "text-[#8E8E93] hover:text-white hover:bg-[#2C2C2E]"
                  }`}
                >
                  {tf}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0 h-64 md:h-96">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === "line" ? (
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2C2C2E" />
                <XAxis 
                  dataKey="time" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8E8E93", fontSize: 10 }}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8E8E93", fontSize: 10 }}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#B1420A"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            ) : (
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2C2C2E" />
                <XAxis 
                  dataKey="time" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8E8E93", fontSize: 10 }}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8E8E93", fontSize: 10 }}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <defs>
                  <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B1420A" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#B1420A" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke="#B1420A"
                  strokeWidth={2}
                  fill="url(#priceGradient)"
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};
