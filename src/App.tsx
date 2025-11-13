
import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { WagmiProvider } from 'wagmi';
import { wagmiConfig } from '@/config/wagmi';
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Trading from "./pages/Trading";
import Profile from "./pages/Profile";
import WalletDashboard from "./pages/WalletDashboard";
import WalletGeneration from "./pages/WalletGeneration";
import WalletImport from "./pages/WalletImport";
import Wallets from "./pages/Wallets";
import WalletSettings from "./pages/WalletSettings";
import KYCPage from "./pages/KYCPage";
import KYCAdmin from "./pages/KYCAdmin";
import AMLAdmin from "./pages/AMLAdmin";
import AMLRiskCheck from "./pages/AMLRiskCheck";
import { PagePlaceholder } from "@/components/PagePlaceholder";
import { BitcoinDemo } from "@/components/bitcoin/BitcoinDemo";

const queryClient = new QueryClient();

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={wagmiConfig}>
        <TooltipProvider>
          <AuthProvider>
            <div className="min-h-screen bg-[#0D0D0D]">
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <Navbar onSidebarToggle={() => setSidebarOpen(!sidebarOpen)} sidebarOpen={sidebarOpen} />
                <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
                <main className="pt-16">
            <Routes>
                  {/* Public Routes */}
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
                  <Route path="/about" element={<PagePlaceholder title="About V-DEX" description="Learn more about our decentralized exchange platform." />} />
                  <Route path="/contact" element={<PagePlaceholder title="Contact Us" description="Get in touch with our support team." />} />
                  <Route path="/faq" element={<PagePlaceholder title="Frequently Asked Questions" description="Find answers to common questions." />} />
                  <Route path="/privacy-policy" element={<PagePlaceholder title="Privacy Policy" description="Read our privacy policy and data protection practices." />} />
                  <Route path="/terms-of-service" element={<PagePlaceholder title="Terms of Service" description="Review our terms and conditions." />} />

                  {/* Core Trading & Finance - Protected Routes */}
                  <Route path="/trading" element={<ProtectedRoute><Trading /></ProtectedRoute>} />
                  <Route path="/swap" element={<ProtectedRoute><PagePlaceholder title="Swap Tokens" description="Exchange cryptocurrencies instantly." /></ProtectedRoute>} />
                  <Route path="/buy" element={<ProtectedRoute><PagePlaceholder title="Buy Crypto" description="Purchase cryptocurrencies with fiat or crypto." /></ProtectedRoute>} />
                  <Route path="/sell" element={<ProtectedRoute><PagePlaceholder title="Sell Crypto" description="Convert your crypto to fiat or other tokens." /></ProtectedRoute>} />
                  <Route path="/portfolio" element={<ProtectedRoute><PagePlaceholder title="Portfolio Overview" description="Track your investments and performance." /></ProtectedRoute>} />
                  <Route path="/defi" element={<ProtectedRoute><PagePlaceholder title="DeFi Hub" description="Access decentralized finance protocols." /></ProtectedRoute>} />

                  {/* Wallet Management - Protected Routes */}
                  <Route path="/wallet-dashboard" element={<ProtectedRoute><WalletDashboard /></ProtectedRoute>} />
                  <Route path="/wallets" element={<ProtectedRoute><Wallets /></ProtectedRoute>} />
                  <Route path="/wallet-generation" element={<ProtectedRoute><WalletGeneration /></ProtectedRoute>} />
                  <Route path="/wallet-import" element={<ProtectedRoute><WalletImport /></ProtectedRoute>} />
                  <Route path="/wallet-settings" element={<ProtectedRoute><WalletSettings /></ProtectedRoute>} />
                  <Route path="/wallet-details/:id" element={<ProtectedRoute><PagePlaceholder title="Wallet Details" description="View detailed information about a specific wallet." /></ProtectedRoute>} />
                  <Route path="/aml-risk-check" element={<ProtectedRoute><AMLRiskCheck /></ProtectedRoute>} />

                  {/* Financial Operations - Protected Routes */}
                  <Route path="/send" element={<ProtectedRoute><PagePlaceholder title="Send Crypto" description="Transfer cryptocurrency to other addresses." /></ProtectedRoute>} />
                  <Route path="/receive" element={<ProtectedRoute><PagePlaceholder title="Receive Crypto" description="Generate addresses to receive cryptocurrency." /></ProtectedRoute>} />
                  <Route path="/transactions" element={<ProtectedRoute><PagePlaceholder title="Transaction History" description="View your complete transaction history." /></ProtectedRoute>} />
                  <Route path="/limit" element={<ProtectedRoute><PagePlaceholder title="Limit Orders" description="Set up conditional trading orders." /></ProtectedRoute>} />

                  {/* User Management - Protected Routes */}
                  <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                  <Route path="/profile-settings" element={<ProtectedRoute><PagePlaceholder title="Profile Settings" description="Customize your profile information." /></ProtectedRoute>} />
                  <Route path="/settings" element={<ProtectedRoute><PagePlaceholder title="Account Settings" description="Manage your account preferences." /></ProtectedRoute>} />
                  <Route path="/activity" element={<ProtectedRoute><PagePlaceholder title="Account Activity" description="Review your recent account activity." /></ProtectedRoute>} />
                  <Route path="/notifications" element={<ProtectedRoute><PagePlaceholder title="Notifications" description="Manage your notification preferences." /></ProtectedRoute>} />
                  <Route path="/security" element={<ProtectedRoute><PagePlaceholder title="Security Settings" description="Configure two-factor authentication and security features." /></ProtectedRoute>} />

                  {/* KYC & Compliance - Protected Routes */}
                  <Route path="/kyc" element={<ProtectedRoute><KYCPage /></ProtectedRoute>} />
                  <Route path="/kyc-aml" element={<ProtectedRoute><PagePlaceholder title="KYC & AML Compliance" description="Anti-money laundering and compliance checks." /></ProtectedRoute>} />
                  <Route path="/kyc/aadhaar" element={<ProtectedRoute><PagePlaceholder title="Aadhaar KYC" description="Complete KYC using your Aadhaar card." /></ProtectedRoute>} />

                  {/* Support & Legal - Mixed Routes */}
                  <Route path="/live-chat" element={<ProtectedRoute><PagePlaceholder title="Live Chat Support" description="Chat with our support team in real-time." /></ProtectedRoute>} />
                  <Route path="/explore" element={<ProtectedRoute><PagePlaceholder title="Explore DeFi" description="Discover new DeFi protocols and opportunities." /></ProtectedRoute>} />
                  <Route path="/social" element={<ProtectedRoute><PagePlaceholder title="Social Trading" description="Follow and copy successful traders." /></ProtectedRoute>} />

                  {/* Advanced Features - Protected Routes */}
                  <Route path="/ai-analytics" element={<ProtectedRoute><PagePlaceholder title="AI Analytics" description="Advanced market analysis powered by artificial intelligence." /></ProtectedRoute>} />
                  <Route path="/multi-network-portfolio" element={<ProtectedRoute><PagePlaceholder title="Multi-Network Portfolio" description="Manage assets across multiple blockchain networks." /></ProtectedRoute>} />
                  <Route path="/testnet-wallet" element={<ProtectedRoute><PagePlaceholder title="Testnet Wallet" description="Test trading with testnet cryptocurrencies." /></ProtectedRoute>} />
                  
                  {/* Bitcoin Integration Demo - Protected Route */}
                  <Route path="/bitcoin-demo" element={<ProtectedRoute><BitcoinDemo /></ProtectedRoute>} />

                  {/* Admin & Debug - Protected Routes */}
                  <Route path="/admin" element={<ProtectedRoute><PagePlaceholder title="Admin Panel" description="Administrative tools and system management." /></ProtectedRoute>} />
                  <Route path="/admin/users" element={<ProtectedRoute><PagePlaceholder title="User Management" description="Manage platform users and permissions." /></ProtectedRoute>} />
                  <Route path="/admin/kyc" element={<ProtectedRoute><KYCAdmin /></ProtectedRoute>} />
                  <Route path="/admin/aml" element={<ProtectedRoute><AMLAdmin /></ProtectedRoute>} />
                  <Route path="/debug" element={<ProtectedRoute><PagePlaceholder title="Debug Console" description="Developer tools and debugging utilities." /></ProtectedRoute>} />
                  <Route path="/diagnostics" element={<ProtectedRoute><PagePlaceholder title="System Diagnostics" description="Monitor system health and performance." /></ProtectedRoute>} />
                  <Route path="/chart-test" element={<ProtectedRoute><PagePlaceholder title="Chart Testing" description="Test trading chart components and functionality." /></ProtectedRoute>} />
                  <Route path="/nav-test" element={<ProtectedRoute><PagePlaceholder title="Navigation Testing" description="Test navigation components and routing." /></ProtectedRoute>} />

                  {/* Catch-all for undefined routes */}
                  <Route path="*" element={<PagePlaceholder title="Page Not Found" description="The page you're looking for doesn't exist." />} />
            </Routes>
              </main>
            </BrowserRouter>
          </div>
        </AuthProvider>
      </TooltipProvider>
    </WagmiProvider>
  </QueryClientProvider>
  </ErrorBoundary>
  );
};

export default App;
