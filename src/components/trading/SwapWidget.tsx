
import { useState } from "react";
import { ArrowUpDown, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const SwapWidget = () => {
  const [fromAmount, setFromAmount] = useState("");
  const [toAmount, setToAmount] = useState("");
  const [fromToken, setFromToken] = useState("ETH");
  const [toToken, setToToken] = useState("USDC");

  const handleSwapTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setFromAmount(toAmount);
    setToAmount(fromAmount);
  };

  return (
    <Card className="vdex-card bg-[#1C1C1E] border-[#2C2C2E]">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white font-semibold">Swap Tokens</CardTitle>
          <Button variant="ghost" size="icon" className="text-[#8E8E93] hover:text-white">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* From Token */}
        <div className="vdex-card bg-[#2C2C2E]/50 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#8E8E93] text-sm">From</span>
            <span className="text-[#8E8E93] text-sm">Balance: 2.45 {fromToken}</span>
          </div>
          <div className="flex items-center gap-3">
            <Input
              value={fromAmount}
              onChange={(e) => setFromAmount(e.target.value)}
              placeholder="0.0"
              className="border-none bg-transparent text-white text-2xl font-semibold p-0 h-auto"
            />
            <div className="flex items-center gap-2 bg-[#B1420A]/20 px-3 py-2 rounded-lg">
              <div className="w-6 h-6 icon-gradient rounded-full"></div>
              <span className="text-white font-medium">{fromToken}</span>
            </div>
          </div>
        </div>

        {/* Swap Button */}
        <div className="flex justify-center">
          <Button
            onClick={handleSwapTokens}
            variant="outline"
            size="icon"
            className="rounded-full border-[#2C2C2E] bg-[#1C1C1E] hover:bg-[#2C2C2E] text-[#B1420A]"
          >
            <ArrowUpDown className="w-4 h-4" />
          </Button>
        </div>

        {/* To Token */}
        <div className="vdex-card bg-[#2C2C2E]/50 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#8E8E93] text-sm">To</span>
            <span className="text-[#8E8E93] text-sm">Balance: 1,234.56 {toToken}</span>
          </div>
          <div className="flex items-center gap-3">
            <Input
              value={toAmount}
              onChange={(e) => setToAmount(e.target.value)}
              placeholder="0.0"
              className="border-none bg-transparent text-white text-2xl font-semibold p-0 h-auto"
            />
            <div className="flex items-center gap-2 bg-[#B1420A]/20 px-3 py-2 rounded-lg">
              <div className="w-6 h-6 icon-gradient rounded-full"></div>
              <span className="text-white font-medium">{toToken}</span>
            </div>
          </div>
        </div>

        {/* Swap Details */}
        <div className="vdex-card bg-[#2C2C2E]/30 p-3 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-[#8E8E93]">Rate</span>
            <span className="text-white">1 ETH = 2,450.32 USDC</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#8E8E93]">Network Fee</span>
            <span className="text-white">~$12.34</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#8E8E93]">Slippage</span>
            <span className="text-white">0.5%</span>
          </div>
        </div>

        {/* Swap Button */}
        <Button className="w-full button-gradient vdex-button font-semibold">
          Swap Tokens
        </Button>
      </CardContent>
    </Card>
  );
};
