
import { useState } from "react";
import { TrendingUp, TrendingDown, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const TradingDashboard = () => {
  const [activeTab, setActiveTab] = useState("spot");

  const topTokens = [
    { symbol: "BTC", name: "Bitcoin", price: "$43,250.32", change: "+2.45%", positive: true },
    { symbol: "ETH", name: "Ethereum", price: "$2,450.21", change: "+1.85%", positive: true },
    { symbol: "BNB", name: "BNB", price: "$245.67", change: "-0.75%", positive: false },
    { symbol: "ADA", name: "Cardano", price: "$0.45", change: "+5.23%", positive: true },
  ];

  return (
    <Card className="vdex-card bg-[#1C1C1E] border-[#2C2C2E]">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white font-semibold">Trading Dashboard</CardTitle>
          <div className="flex gap-2">
            {["spot", "futures", "options"].map((tab) => (
              <Button
                key={tab}
                variant={activeTab === tab ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab(tab)}
                className={`vdex-button text-sm capitalize ${
                  activeTab === tab 
                    ? "button-gradient text-white" 
                    : "text-[#8E8E93] hover:text-white hover:bg-[#2C2C2E]"
                }`}
              >
                {tab}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Portfolio Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Portfolio Value", value: "$12,543.21", change: "+$543.21", positive: true },
            { label: "24h P&L", value: "+$234.56", change: "+1.87%", positive: true },
            { label: "Available Balance", value: "$8,432.10", change: "USDC", positive: null },
            { label: "Active Orders", value: "3", change: "2 Buy, 1 Sell", positive: null },
          ].map((item, index) => (
            <div key={index} className="vdex-card bg-[#2C2C2E]/50 p-4">
              <div className="text-[#8E8E93] text-sm mb-2">{item.label}</div>
              <div className="text-white font-semibold text-lg">{item.value}</div>
              <div className={`text-sm ${
                item.positive === true ? "text-[#34C759]" : 
                item.positive === false ? "text-[#FF3B30]" : 
                "text-[#8E8E93]"
              }`}>
                {item.change}
              </div>
            </div>
          ))}
        </div>

        {/* Top Tokens */}
        <div>
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#B1420A]" />
            Top Tokens
          </h3>
          <div className="space-y-3">
            {topTokens.map((token, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-[#2C2C2E]/30 hover:bg-[#2C2C2E]/60 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 icon-gradient rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">{token.symbol}</span>
                  </div>
                  <div>
                    <div className="text-white font-medium">{token.symbol}</div>
                    <div className="text-[#8E8E93] text-sm">{token.name}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-semibold">{token.price}</div>
                  <div className={`text-sm flex items-center gap-1 ${
                    token.positive ? "text-[#34C759]" : "text-[#FF3B30]"
                  }`}>
                    {token.positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {token.change}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <Button className="bg-[#34C759] hover:bg-[#34C759]/90 text-white vdex-button font-semibold">
            Quick Buy
          </Button>
          <Button className="bg-[#FF3B30] hover:bg-[#FF3B30]/90 text-white vdex-button font-semibold">
            Quick Sell
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
