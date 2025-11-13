import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { X, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { 
  TrendingUp, 
  ArrowUpDown, 
  Wallet, 
  CreditCard,
  DollarSign,
  User,
  Shield,
  HelpCircle,
  FileText,
  Settings,
  BarChart3,
  Home,
  PlusCircle,
  History,
  Users,
  Bell,
  Lock,
  BookOpen,
  PhoneCall,
  AlertTriangle,
  Database,
  Globe,
  Zap,
  ShoppingCart,
  Send,
  Download,
  Activity,
  MessageCircle,
  Compass,
  Brain,
  Network,
  FlaskConical,
  UserCheck,
  Bug,
  LineChart,
  Navigation,
  Eye,
  Plus,
  Download as Import,
  Banknote,
  TrendingDown,
  Layers
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SidebarLink {
  title: string;
  path: string;
  icon: React.ReactNode;
  protected?: boolean;
}

interface SidebarCategory {
  title: string;
  links: SidebarLink[];
}

const sidebarCategories: SidebarCategory[] = [
  {
    title: "Core Trading & Finance",
    links: [
      { title: "Home", path: "/", icon: <Home className="w-5 h-5" /> },
      { title: "Trading", path: "/trading", icon: <TrendingUp className="w-5 h-5" />, protected: true },
      { title: "Swap", path: "/swap", icon: <ArrowUpDown className="w-5 h-5" />, protected: true },
      { title: "Buy", path: "/buy", icon: <ShoppingCart className="w-5 h-5" />, protected: true },
      { title: "Sell", path: "/sell", icon: <TrendingDown className="w-5 h-5" />, protected: true },
      { title: "Portfolio", path: "/portfolio", icon: <BarChart3 className="w-5 h-5" />, protected: true },
      { title: "DeFi", path: "/defi", icon: <Layers className="w-5 h-5" />, protected: true },
    ]
  },
  {
    title: "Wallet Management",
    links: [
      { title: "Wallet Dashboard", path: "/wallet-dashboard", icon: <Wallet className="w-5 h-5" />, protected: true },
      { title: "Wallets", path: "/wallets", icon: <CreditCard className="w-5 h-5" />, protected: true },
      { title: "Wallet Generation", path: "/wallet-generation", icon: <Plus className="w-5 h-5" />, protected: true },
      { title: "Wallet Import", path: "/wallet-import", icon: <Import className="w-5 h-5" />, protected: true },
      { title: "Wallet Settings", path: "/wallet-settings", icon: <Settings className="w-5 h-5" />, protected: true },
      { title: "AML Risk Check", path: "/aml-risk-check", icon: <Shield className="w-5 h-5" />, protected: true },
    ]
  },
  {
    title: "Financial Operations",
    links: [
      { title: "Send", path: "/send", icon: <Send className="w-5 h-5" />, protected: true },
      { title: "Receive", path: "/receive", icon: <Download className="w-5 h-5" />, protected: true },
      { title: "Transactions", path: "/transactions", icon: <History className="w-5 h-5" />, protected: true },
      { title: "Limit Orders", path: "/limit", icon: <Banknote className="w-5 h-5" />, protected: true },
    ]
  },
  {
    title: "User Management",
    links: [
      { title: "Profile", path: "/profile", icon: <User className="w-5 h-5" />, protected: true },
      { title: "Profile Settings", path: "/profile-settings", icon: <UserCheck className="w-5 h-5" />, protected: true },
      { title: "Settings", path: "/settings", icon: <Settings className="w-5 h-5" />, protected: true },
      { title: "Activity", path: "/activity", icon: <Activity className="w-5 h-5" />, protected: true },
      { title: "Notifications", path: "/notifications", icon: <Bell className="w-5 h-5" />, protected: true },
      { title: "Security", path: "/security", icon: <Lock className="w-5 h-5" />, protected: true },
    ]
  },
  {
    title: "KYC & Compliance",
    links: [
      { title: "KYC Verification", path: "/kyc", icon: <Shield className="w-5 h-5" />, protected: true },
      { title: "KYC & AML", path: "/kyc-aml", icon: <AlertTriangle className="w-5 h-5" />, protected: true },
      { title: "Aadhaar KYC", path: "/kyc/aadhaar", icon: <UserCheck className="w-5 h-5" />, protected: true },
    ]
  },
  {
    title: "Support & Legal",
    links: [
      { title: "About", path: "/about", icon: <HelpCircle className="w-5 h-5" /> },
      { title: "Contact", path: "/contact", icon: <PhoneCall className="w-5 h-5" /> },
      { title: "FAQ", path: "/faq", icon: <BookOpen className="w-5 h-5" /> },
      { title: "Live Chat", path: "/live-chat", icon: <MessageCircle className="w-5 h-5" />, protected: true },
      { title: "Explore", path: "/explore", icon: <Compass className="w-5 h-5" />, protected: true },
      { title: "Social", path: "/social", icon: <Users className="w-5 h-5" />, protected: true },
      { title: "Privacy Policy", path: "/privacy-policy", icon: <FileText className="w-5 h-5" /> },
      { title: "Terms of Service", path: "/terms-of-service", icon: <FileText className="w-5 h-5" /> },
    ]
  },
  {
    title: "Advanced Features",
    links: [
      { title: "AI Analytics", path: "/ai-analytics", icon: <Brain className="w-5 h-5" />, protected: true },
      { title: "Multi-Network Portfolio", path: "/multi-network-portfolio", icon: <Network className="w-5 h-5" />, protected: true },
      { title: "Testnet Wallet", path: "/testnet-wallet", icon: <FlaskConical className="w-5 h-5" />, protected: true },
    ]
  },
  {
    title: "Admin & Debug",
    links: [
      { title: "Admin", path: "/admin", icon: <Shield className="w-5 h-5" />, protected: true },
      { title: "Admin Users", path: "/admin/users", icon: <Users className="w-5 h-5" />, protected: true },
      { title: "Debug", path: "/debug", icon: <Bug className="w-5 h-5" />, protected: true },
      { title: "Diagnostics", path: "/diagnostics", icon: <Activity className="w-5 h-5" />, protected: true },
      { title: "Chart Test", path: "/chart-test", icon: <LineChart className="w-5 h-5" />, protected: true },
      { title: "Nav Test", path: "/nav-test", icon: <Navigation className="w-5 h-5" />, protected: true },
    ]
  }
];

export const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isAMLOpen, setIsAMLOpen] = useState(false);

  const isLinkActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const shouldShowLink = (link: SidebarLink) => {
    return !link.protected || user;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ 
              type: "spring", 
              stiffness: 300, 
              damping: 30,
              duration: 0.3 
            }}
            className="fixed left-0 top-0 h-full bg-[rgba(25,25,25,0.85)] backdrop-blur-lg border-r border-[rgba(230,107,45,0.2)] z-50 overflow-y-auto"
            style={{ width: '280px' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-[rgba(230,107,45,0.2)]">
              <h2 className="text-xl font-bold text-white">V-DEX Navigation</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)]"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Navigation */}
            <div className="p-4 space-y-6">
              {sidebarCategories.map((category) => {
                const visibleLinks = category.links.filter(shouldShowLink);
                
                if (visibleLinks.length === 0) return null;

                return (
                  <div key={category.title} className="space-y-2">
                    <h3 className="text-sm font-semibold text-[#E66B2D] uppercase tracking-wider px-2">
                      {category.title}
                    </h3>
                    <div className="space-y-1">
                      {visibleLinks.map((link) => (
                        <Link
                          key={link.path}
                          to={link.path}
                          onClick={onClose}
                          className={`
                            flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 group
                            ${isLinkActive(link.path)
                              ? 'bg-[rgba(230,107,45,0.2)] text-[#E66B2D] border-l-4 border-[#E66B2D]'
                              : 'text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)]'
                            }
                          `}
                        >
                          <span className={`transition-colors duration-200 ${
                            isLinkActive(link.path) ? 'text-[#E66B2D]' : 'group-hover:text-[#E66B2D]'
                          }`}>
                            {link.icon}
                          </span>
                          <span className="font-medium">{link.title}</span>
                          {link.protected && !user && (
                            <Lock className="w-4 h-4 ml-auto text-[#666]" />
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* AML Risk Check Section */}
            <div className="p-4 border-t border-[rgba(230,107,45,0.2)]">
              <Button
                variant="ghost"
                onClick={() => setIsAMLOpen(!isAMLOpen)}
                className="w-full flex items-center justify-between p-3 text-left hover:bg-[rgba(230,107,45,0.1)]"
              >
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-[#E66B2D]" />
                  <span className="font-medium text-white">AML Risk Check</span>
                </div>
                {isAMLOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#B3B3B3]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#B3B3B3]" />
                )}
              </Button>
              
              <AnimatePresence>
                {isAMLOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3 space-y-3">
                      <div className="text-xs text-[#B3B3B3] mb-2">
                        Access comprehensive AML risk assessment tools
                      </div>
                      <Button 
                        onClick={() => navigate('/aml-risk-check')}
                        className="w-full bg-[#B1420A] hover:bg-[#B1420A]/80 text-white text-sm py-2"
                      >
                        Open AML Risk Check
                      </Button>
                      <div className="text-xs text-[#666] mt-2">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span>Low Risk: Safe</span>
                        </div>
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                          <span>Medium Risk: Review</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          <span>High Risk: Restricted</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-[rgba(230,107,45,0.2)]">
              <div className="text-center">
                <p className="text-sm text-[#B3B3B3]">
                  V-DEX © 2024
                </p>
                <p className="text-xs text-[#666] mt-1">
                  Decentralized Exchange Platform
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
