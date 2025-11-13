
import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import TradingViewCharts from "@/components/trading/TradingViewCharts";
import { OrderBook } from "@/components/trading/OrderBook";
import { OrderForm } from "@/components/trading/OrderForm";
import { RecentTrades } from "@/components/trading/RecentTrades";
import { TradingDashboard } from "@/components/trading/TradingDashboard";
import { SwapWidget } from "@/components/trading/SwapWidget";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Trading = () => {
  const navigate = useNavigate();
  const [selectedPair, setSelectedPair] = useState("BTC/USDT");
  const [activeSection, setActiveSection] = useState("chart");

  // Define available trading symbols for TradingView
  const tradingViewSymbols = [
    "BINANCE:BTCUSDT",
    "BINANCE:ETHUSDT", 
    "BINANCE:ADAUSDT",
    "BINANCE:SOLUSDT",
    "BINANCE:DOTUSDT",
    "BINANCE:LINKUSDT",
    "BINANCE:MATICUSDT",
    "BINANCE:AVAXUSDT"
  ];

  const mobileSections = [
    { id: "chart", name: "Chart", component: <TradingViewCharts symbols={tradingViewSymbols} /> },
    { id: "order", name: "Order", component: <OrderForm selectedPair={selectedPair} /> },
    { id: "orderbook", name: "Book", component: <OrderBook selectedPair={selectedPair} /> },
    { id: "trades", name: "Trades", component: <RecentTrades selectedPair={selectedPair} /> },
    { id: "portfolio", name: "Portfolio", component: <TradingDashboard /> },
    { id: "swap", name: "Swap", component: <SwapWidget /> },
  ];

  const currentIndex = mobileSections.findIndex(section => section.id === activeSection);

  const handleSlide = (direction: 'left' | 'right') => {
    if (direction === 'left' && currentIndex > 0) {
      setActiveSection(mobileSections[currentIndex - 1].id);
    } else if (direction === 'right' && currentIndex < mobileSections.length - 1) {
      setActiveSection(mobileSections[currentIndex + 1].id);
    }
  };

  return (
    <div className="min-h-screen bg-black text-foreground font-['Poppins']">
      <Navigation />
      
      <div className="pt-20 px-4">
        <div className="container max-w-7xl mx-auto">
          {/* Trading Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h1 className="text-2xl md:text-4xl font-bold text-white mb-2">
              Advanced Trading Platform
            </h1>
            <p className="text-[#8E8E93] text-sm md:text-base">
              Professional trading tools with real-time data and advanced analytics
            </p>
          </motion.div>

          {/* Mobile View */}
          <div className="block md:hidden">
            {/* Mobile Tab Navigation with Carousel */}
            <div className="bg-[#1C1C1E] border border-[#2C2C2E] rounded-lg mb-4 p-2">
              <Carousel className="w-full">
                <CarouselContent className="-ml-2">
                  {mobileSections.map((section, index) => (
                    <CarouselItem key={section.id} className="pl-2 basis-auto">
                      <Button
                        variant={activeSection === section.id ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setActiveSection(section.id)}
                        className={`vdex-button text-xs whitespace-nowrap min-w-[80px] ${
                          activeSection === section.id 
                            ? "button-gradient text-white" 
                            : "text-[#8E8E93] hover:text-white hover:bg-[#2C2C2E]"
                        }`}
                      >
                        {section.name}
                      </Button>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="hidden sm:flex -left-8 bg-[#1C1C1E] border-[#2C2C2E] text-white hover:bg-[#2C2C2E]" />
                <CarouselNext className="hidden sm:flex -right-8 bg-[#1C1C1E] border-[#2C2C2E] text-white hover:bg-[#2C2C2E]" />
              </Carousel>
            </div>

            {/* Mobile Content with Swipe Navigation */}
            <div className="relative overflow-hidden">
              {/* Navigation Arrows */}
              <div className="absolute top-1/2 -translate-y-1/2 left-2 z-10">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleSlide('left')}
                  disabled={currentIndex === 0}
                  className="bg-[#1C1C1E]/90 backdrop-blur-lg border border-[#2C2C2E] disabled:opacity-30 h-8 w-8"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="absolute top-1/2 -translate-y-1/2 right-2 z-10">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleSlide('right')}
                  disabled={currentIndex === mobileSections.length - 1}
                  className="bg-[#1C1C1E]/90 backdrop-blur-lg border border-[#2C2C2E] disabled:opacity-30 h-8 w-8"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              {/* Swipeable Content Container */}
              <Carousel className="w-full">
                <CarouselContent>
                  {mobileSections.map((section, index) => (
                    <CarouselItem key={section.id}>
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: activeSection === section.id ? 1 : 0.3 }}
                        transition={{ duration: 0.3 }}
                        className="h-[70vh] p-1"
                      >
                        {section.component}
                      </motion.div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </div>

            {/* Section Indicator */}
            <div className="flex justify-center gap-2 mt-4">
              {mobileSections.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors cursor-pointer ${
                    index === currentIndex ? "bg-[#B1420A]" : "bg-[#2C2C2E]"
                  }`}
                  onClick={() => setActiveSection(mobileSections[index].id)}
                />
              ))}
            </div>
          </div>

          {/* Desktop View */}
          <div className="hidden md:block">
            {/* Trading Interface */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
              {/* Chart Section */}
              <div className="lg:col-span-3">
                <TradingViewCharts symbols={tradingViewSymbols} />
              </div>

              {/* Order Form */}
              <div>
                <OrderForm selectedPair={selectedPair} />
              </div>
            </div>

            {/* Market Data Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* Order Book */}
              <div>
                <OrderBook selectedPair={selectedPair} />
              </div>

              {/* Recent Trades */}
              <div>
                <RecentTrades selectedPair={selectedPair} />
              </div>

              {/* Portfolio & Swap */}
              <div className="space-y-6">
                <TradingDashboard />
                <SwapWidget />
              </div>
            </div>

            {/* AML Risk Check Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-[#1C1C1E] border border-[#2C2C2E] rounded-lg p-6">
                <h3 className="text-white font-semibold mb-4">AML Risk Check</h3>
                <p className="text-[#8E8E93] text-sm mb-4">
                  Use the dedicated AML Risk Check page for comprehensive wallet analysis and compliance verification before trading.
                </p>
                <Button 
                  onClick={() => navigate('/aml-risk-check')}
                  className="w-full bg-[#B1420A] hover:bg-[#B1420A]/80 text-white"
                >
                  Go to AML Risk Check
                </Button>
              </div>
              
              <div className="bg-[#1C1C1E] border border-[#2C2C2E] rounded-lg p-6">
                <h3 className="text-white font-semibold mb-4">Trading Compliance</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-[#8E8E93] text-sm">Low Risk: Safe to trade</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <span className="text-[#8E8E93] text-sm">Medium Risk: Review required</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-[#8E8E93] text-sm">High Risk: Trading restricted</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Trading Tools Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mb-8"
            >
              <Tabs defaultValue="spot" className="w-full">
                <TabsList className="bg-[#1C1C1E] border border-[#2C2C2E]">
                  <TabsTrigger 
                    value="spot" 
                    className="data-[state=active]:button-gradient data-[state=active]:text-white"
                  >
                    Spot Trading
                  </TabsTrigger>
                  <TabsTrigger 
                    value="futures" 
                    className="data-[state=active]:button-gradient data-[state=active]:text-white"
                  >
                    Futures
                  </TabsTrigger>
                  <TabsTrigger 
                    value="options" 
                    className="data-[state=active]:button-gradient data-[state=active]:text-white"
                  >
                    Options
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="spot" className="mt-6">
                  <div className="vdex-card p-6">
                    <h3 className="text-xl font-semibold text-white mb-4">Spot Trading</h3>
                    <p className="text-[#8E8E93]">
                      Trade cryptocurrencies instantly at current market prices with our advanced spot trading interface.
                    </p>
                  </div>
                </TabsContent>
                
                <TabsContent value="futures" className="mt-6">
                  <div className="vdex-card p-6">
                    <h3 className="text-xl font-semibold text-white mb-4">Futures Trading</h3>
                    <p className="text-[#8E8E93]">
                      Trade cryptocurrency futures with leverage up to 100x. Manage risk with advanced order types.
                    </p>
                  </div>
                </TabsContent>
                
                <TabsContent value="options" className="mt-6">
                  <div className="vdex-card p-6">
                    <h3 className="text-xl font-semibold text-white mb-4">Options Trading</h3>
                    <p className="text-[#8E8E93]">
                      Trade cryptocurrency options with flexible strategies for hedging and speculation.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </motion.div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Trading;
