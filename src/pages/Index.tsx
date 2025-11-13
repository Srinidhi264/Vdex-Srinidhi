
import { motion } from "framer-motion";
import { ArrowRight, Wallet, ArrowUpDown, TrendingUp, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import { FeaturesSection } from "@/components/features/FeaturesSection";
import { PricingSection } from "@/components/pricing/PricingSection";
import LogoCarousel from "@/components/LogoCarousel";
import TestimonialsSection from "@/components/TestimonialsSection";
import Footer from "@/components/Footer";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { SwapWidget } from "@/components/trading/SwapWidget";
import { TradingDashboard } from "@/components/trading/TradingDashboard";
import { MobileAppDropdown } from "@/components/MobileAppDropdown";

const Index = () => {
  return (
    <div className="min-h-screen bg-black text-foreground font-['Poppins']">
      <Navigation />
      
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative container px-4 pt-40 pb-20"
      >
        <div 
          className="absolute inset-0 -z-10 bg-black"
        />
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="inline-block mb-4 px-4 py-1.5 rounded-full glass"
        >
          <span className="text-sm font-medium">
            <Wallet className="w-4 h-4 inline-block mr-2" />
            Advanced DEX Trading Platform
          </span>
        </motion.div>
        
        <div className="max-w-4xl relative z-10">
          <h1 className="text-5xl md:text-7xl font-normal mb-4 tracking-tight text-left">
            <span className="text-[#8E8E93]">
              <TextGenerateEffect words="Trade DeFi with" />
            </span>
            <br />
            <span className="text-white font-medium">
              <TextGenerateEffect words="V-DEX Intelligence" />
            </span>
          </h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-lg md:text-xl text-[#8E8E93] mb-8 max-w-2xl text-left"
          >
            Experience seamless DEX trading with AI-powered analytics, secure wallet management, and advanced AMM protocols.{" "}
            <span className="text-white">Start trading with intelligent insights.</span>
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 items-start"
          >
            <MobileAppDropdown />
            <Button size="lg" variant="link" className="text-white">
              Explore Markets <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </motion.div>
        </div>

        {/* Trading Interface Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="relative mx-auto max-w-6xl mt-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <TradingDashboard />
            </div>
            <div>
              <SwapWidget />
            </div>
          </div>
        </motion.div>
      </motion.section>

      {/* Logo Carousel */}
      <LogoCarousel />

      {/* Core Features Section */}
      <section className="container px-4 py-24">
        <div className="max-w-2xl mb-20">
          <h2 className="text-5xl md:text-6xl font-normal mb-6 tracking-tight text-left">
            V-DEX Core
            <br />
            <span className="text-gradient font-medium">Features</span>
          </h2>
          <p className="text-lg md:text-xl text-[#8E8E93] text-left">
            Advanced trading tools powered by blockchain technology and AI analytics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: <ArrowUpDown className="w-8 h-8" />,
              title: "Token Swapping",
              description: "Instant token swaps with best price routing across multiple DEX protocols"
            },
            {
              icon: <Wallet className="w-8 h-8" />,
              title: "Multi-Wallet Support", 
              description: "Hardware wallets, hot wallets, and AI-generated secure wallet creation"
            },
            {
              icon: <TrendingUp className="w-8 h-8" />,
              title: "Advanced Trading",
              description: "AMM protocols, limit orders, and professional trading tools"
            },
            {
              icon: <Shield className="w-8 h-8" />,
              title: "KYC & AML",
              description: "Regulatory compliance with integrated KYC and AML verification"
            }
          ].map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="vdex-card p-6 hover:bg-[#2C2C2E]/60 transition-colors"
            >
              <div className="text-[#B1420A] mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white">
                {feature.title}
              </h3>
              <p className="text-[#8E8E93] text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <div id="features" className="bg-black">
        <FeaturesSection />
      </div>

      {/* Pricing Section */}
      <div id="pricing" className="bg-black">
        <PricingSection />
      </div>

      {/* Testimonials Section */}
      <div className="bg-black">
        <TestimonialsSection />
      </div>

      {/* CTA Section */}
      <section className="container px-4 py-20 relative bg-black">
        <div 
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: 'url("/lovable-uploads/21f3edfb-62b5-4e35-9d03-7339d803b980.png")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="vdex-card p-8 md:p-12 text-center relative z-10"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to experience V-DEX?
          </h2>
          <p className="text-lg text-[#8E8E93] mb-8 max-w-2xl mx-auto">
            Join the future of decentralized trading with AI-powered insights and secure wallet management.
          </p>
          <MobileAppDropdown />
        </motion.div>
      </section>

      {/* Footer */}
      <div className="bg-black">
        <Footer />
      </div>
    </div>
  );
};

export default Index;
