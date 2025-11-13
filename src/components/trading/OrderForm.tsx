
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, TrendingDown } from "lucide-react";

interface OrderFormProps {
  selectedPair: string;
}

export const OrderForm = ({ selectedPair }: OrderFormProps) => {
  const [orderType, setOrderType] = useState("market");
  const [buyAmount, setBuyAmount] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [sellAmount, setSellAmount] = useState("");
  const [sellPrice, setSellPrice] = useState("");

  const handleBuyOrder = () => {
    console.log("Buy order:", { amount: buyAmount, price: buyPrice, type: orderType });
  };

  const handleSellOrder = () => {
    console.log("Sell order:", { amount: sellAmount, price: sellPrice, type: orderType });
  };

  return (
    <Card className="vdex-card bg-[#1C1C1E] border-[#2C2C2E] h-full">
      <CardHeader className="pb-4">
        <CardTitle className="text-white font-semibold">Place Order</CardTitle>
        
        {/* Order Type Selector */}
        <div className="flex gap-2 mt-2">
          <Button
            variant={orderType === "market" ? "default" : "ghost"}
            size="sm"
            onClick={() => setOrderType("market")}
            className={`vdex-button text-xs ${
              orderType === "market" 
                ? "button-gradient text-white" 
                : "text-[#8E8E93] hover:text-white hover:bg-[#2C2C2E]"
            }`}
          >
            Market
          </Button>
          <Button
            variant={orderType === "limit" ? "default" : "ghost"}
            size="sm"
            onClick={() => setOrderType("limit")}
            className={`vdex-button text-xs ${
              orderType === "limit" 
                ? "button-gradient text-white" 
                : "text-[#8E8E93] hover:text-white hover:bg-[#2C2C2E]"
            }`}
          >
            Limit
          </Button>
          <Button
            variant={orderType === "stop" ? "default" : "ghost"}
            size="sm"
            onClick={() => setOrderType("stop")}
            className={`vdex-button text-xs ${
              orderType === "stop" 
                ? "button-gradient text-white" 
                : "text-[#8E8E93] hover:text-white hover:bg-[#2C2C2E]"
            }`}
          >
            Stop
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <Tabs defaultValue="buy" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-[#2C2C2E]/50">
            <TabsTrigger 
              value="buy" 
              className="data-[state=active]:bg-[#34C759] data-[state=active]:text-white"
            >
              <TrendingUp className="w-4 h-4 mr-1" />
              Buy
            </TabsTrigger>
            <TabsTrigger 
              value="sell" 
              className="data-[state=active]:bg-[#FF3B30] data-[state=active]:text-white"
            >
              <TrendingDown className="w-4 h-4 mr-1" />
              Sell
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="buy" className="space-y-4 mt-4">
            {orderType === "limit" && (
              <div>
                <label className="block text-[#8E8E93] text-sm mb-2">Price (USDT)</label>
                <Input
                  value={buyPrice}
                  onChange={(e) => setBuyPrice(e.target.value)}
                  placeholder="0.00"
                  className="bg-[#2C2C2E]/50 border-[#2C2C2E] text-white"
                />
              </div>
            )}
            
            <div>
              <label className="block text-[#8E8E93] text-sm mb-2">Amount (BTC)</label>
              <Input
                value={buyAmount}
                onChange={(e) => setBuyAmount(e.target.value)}
                placeholder="0.00"
                className="bg-[#2C2C2E]/50 border-[#2C2C2E] text-white"
              />
            </div>
            
            <div className="grid grid-cols-4 gap-2">
              {["25%", "50%", "75%", "100%"].map((percent) => (
                <Button
                  key={percent}
                  variant="outline"
                  size="sm"
                  className="vdex-button text-xs border-[#2C2C2E] hover:bg-[#2C2C2E]"
                >
                  {percent}
                </Button>
              ))}
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#8E8E93]">
                <span>Available:</span>
                <span>8,432.10 USDT</span>
              </div>
              <div className="flex justify-between text-[#8E8E93]">
                <span>Total:</span>
                <span>0.00 USDT</span>
              </div>
            </div>
            
            <Button 
              onClick={handleBuyOrder}
              className="w-full bg-[#34C759] hover:bg-[#34C759]/90 text-white vdex-button font-semibold"
            >
              Buy BTC
            </Button>
          </TabsContent>
          
          <TabsContent value="sell" className="space-y-4 mt-4">
            {orderType === "limit" && (
              <div>
                <label className="block text-[#8E8E93] text-sm mb-2">Price (USDT)</label>
                <Input
                  value={sellPrice}
                  onChange={(e) => setSellPrice(e.target.value)}
                  placeholder="0.00"
                  className="bg-[#2C2C2E]/50 border-[#2C2C2E] text-white"
                />
              </div>
            )}
            
            <div>
              <label className="block text-[#8E8E93] text-sm mb-2">Amount (BTC)</label>
              <Input
                value={sellAmount}
                onChange={(e) => setSellAmount(e.target.value)}
                placeholder="0.00"
                className="bg-[#2C2C2E]/50 border-[#2C2C2E] text-white"
              />
            </div>
            
            <div className="grid grid-cols-4 gap-2">
              {["25%", "50%", "75%", "100%"].map((percent) => (
                <Button
                  key={percent}
                  variant="outline"
                  size="sm"
                  className="vdex-button text-xs border-[#2C2C2E] hover:bg-[#2C2C2E]"
                >
                  {percent}
                </Button>
              ))}
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#8E8E93]">
                <span>Available:</span>
                <span>2.45 BTC</span>
              </div>
              <div className="flex justify-between text-[#8E8E93]">
                <span>Total:</span>
                <span>0.00 USDT</span>
              </div>
            </div>
            
            <Button 
              onClick={handleSellOrder}
              className="w-full bg-[#FF3B30] hover:bg-[#FF3B30]/90 text-white vdex-button font-semibold"
            >
              Sell BTC
            </Button>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
