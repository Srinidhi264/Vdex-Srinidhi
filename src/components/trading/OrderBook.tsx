
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

interface OrderBookProps {
  selectedPair: string;
}

export const OrderBook = ({ selectedPair }: OrderBookProps) => {
  // Mock order book data
  const sellOrders = [
    { price: 43680, amount: 0.125, total: 5.46 },
    { price: 43665, amount: 0.234, total: 10.22 },
    { price: 43650, amount: 0.456, total: 19.91 },
    { price: 43635, amount: 0.789, total: 34.45 },
    { price: 43620, amount: 0.345, total: 15.05 },
  ];

  const buyOrders = [
    { price: 43605, amount: 0.567, total: 24.73 },
    { price: 43590, amount: 0.890, total: 38.82 },
    { price: 43575, amount: 0.234, total: 10.20 },
    { price: 43560, amount: 0.456, total: 19.87 },
    { price: 43545, amount: 0.123, total: 5.36 },
  ];

  const currentPrice = 43615;

  return (
    <Card className="vdex-card bg-[#1C1C1E] border-[#2C2C2E] h-full">
      <CardHeader className="pb-4">
        <CardTitle className="text-white font-semibold flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#B1420A]" />
          Order Book
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Headers */}
        <div className="grid grid-cols-3 gap-2 text-xs text-[#8E8E93] font-medium">
          <span>Price (USDT)</span>
          <span>Amount (BTC)</span>
          <span>Total</span>
        </div>

        {/* Sell Orders */}
        <div className="space-y-1">
          {sellOrders.map((order, index) => (
            <div key={index} className="grid grid-cols-3 gap-2 text-xs hover:bg-[#2C2C2E]/30 p-1 rounded">
              <span className="text-[#FF3B30] font-mono">{order.price.toLocaleString()}</span>
              <span className="text-white font-mono">{order.amount.toFixed(3)}</span>
              <span className="text-[#8E8E93] font-mono">{order.total.toFixed(2)}</span>
            </div>
          ))}
        </div>

        {/* Current Price */}
        <div className="py-2 px-3 bg-[#B1420A]/20 rounded-lg border border-[#B1420A]/30">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#8E8E93]">Current Price</span>
            <div className="flex items-center gap-2">
              <span className="text-white font-bold">${currentPrice.toLocaleString()}</span>
              <TrendingUp className="w-3 h-3 text-[#34C759]" />
            </div>
          </div>
        </div>

        {/* Buy Orders */}
        <div className="space-y-1">
          {buyOrders.map((order, index) => (
            <div key={index} className="grid grid-cols-3 gap-2 text-xs hover:bg-[#2C2C2E]/30 p-1 rounded">
              <span className="text-[#34C759] font-mono">{order.price.toLocaleString()}</span>
              <span className="text-white font-mono">{order.amount.toFixed(3)}</span>
              <span className="text-[#8E8E93] font-mono">{order.total.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
