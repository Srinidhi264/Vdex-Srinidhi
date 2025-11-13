
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, TrendingUp, TrendingDown } from "lucide-react";

interface RecentTradesProps {
  selectedPair: string;
}

export const RecentTrades = ({ selectedPair }: RecentTradesProps) => {
  // Mock recent trades data
  const recentTrades = [
    { id: 1, price: 43650, amount: 0.125, time: "14:35:21", type: "buy" },
    { id: 2, price: 43645, amount: 0.234, time: "14:35:18", type: "sell" },
    { id: 3, price: 43655, amount: 0.456, time: "14:35:15", type: "buy" },
    { id: 4, price: 43640, amount: 0.789, time: "14:35:12", type: "sell" },
    { id: 5, price: 43660, amount: 0.345, time: "14:35:09", type: "buy" },
    { id: 6, price: 43635, amount: 0.567, time: "14:35:06", type: "sell" },
    { id: 7, price: 43665, amount: 0.890, time: "14:35:03", type: "buy" },
    { id: 8, price: 43630, amount: 0.234, time: "14:35:00", type: "sell" },
  ];

  return (
    <Card className="vdex-card bg-[#1C1C1E] border-[#2C2C2E] h-full">
      <CardHeader className="pb-4">
        <CardTitle className="text-white font-semibold flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#B1420A]" />
          Recent Trades
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Headers */}
        <div className="grid grid-cols-3 gap-2 text-xs text-[#8E8E93] font-medium">
          <span>Price (USDT)</span>
          <span>Amount (BTC)</span>
          <span>Time</span>
        </div>

        {/* Trades List */}
        <div className="space-y-1 max-h-80 overflow-y-auto">
          {recentTrades.map((trade) => (
            <div 
              key={trade.id} 
              className="grid grid-cols-3 gap-2 text-xs hover:bg-[#2C2C2E]/30 p-2 rounded transition-colors"
            >
              <div className="flex items-center gap-1">
                {trade.type === "buy" ? (
                  <TrendingUp className="w-3 h-3 text-[#34C759]" />
                ) : (
                  <TrendingDown className="w-3 h-3 text-[#FF3B30]" />
                )}
                <span 
                  className={`font-mono ${
                    trade.type === "buy" ? "text-[#34C759]" : "text-[#FF3B30]"
                  }`}
                >
                  {trade.price.toLocaleString()}
                </span>
              </div>
              <span className="text-white font-mono">{trade.amount.toFixed(3)}</span>
              <span className="text-[#8E8E93] font-mono">{trade.time}</span>
            </div>
          ))}
        </div>

        {/* Trade Summary */}
        <div className="vdex-card bg-[#2C2C2E]/30 p-3 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-[#8E8E93]">24h Volume:</span>
            <span className="text-white font-semibold">1,234.56 BTC</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#8E8E93]">24h High:</span>
            <span className="text-[#34C759] font-semibold">$43,850</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#8E8E93]">24h Low:</span>
            <span className="text-[#FF3B30] font-semibold">$43,120</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
