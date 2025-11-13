import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Wallet, ChevronDown, CheckCircle, AlertCircle, Copy, ExternalLink, RefreshCw, Settings, Palette, Sun, Moon, DollarSign, Globe, BarChart3, Shield, Bell } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import { connectors } from '@/config/wagmi';
import QRCode from 'qrcode';
import { toast } from '@/hooks/use-toast';

// Import wallet icons
import MetaMaskIcon from '@/wallet_icons/metamask-icon.svg';
import WalletConnectIcon from '@/wallet_icons/walletconnect-icon.svg';
import CoinbaseIcon from '@/wallet_icons/coinbase-icon.svg';
import BinanceIcon from '@/wallet_icons/binance-icon-D48m0040.png';

export const VdexRealWalletConnection: React.FC = () => {
  const hookResult = useWalletConnection();
  
  console.log('🔍 DEBUG: Component received from hook:', {
    disconnect: typeof hookResult.disconnect,
    connect: typeof hookResult.connect,
    isConnected: hookResult.isConnected
  });

  const {
    isConnected,
    isConnecting,
    address,
    balance,
    chain,
    chains,
    isSwitching,
    error,
    connect,
    disconnect,
    switchNetwork,
    copyAddress,
    formatAddress,
    formatBalance
  } = hookResult;



  const [selectedConnector, setSelectedConnector] = useState<any>(null);
  const [connectingWalletIndex, setConnectingWalletIndex] = useState<number | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showBinanceModal, setShowBinanceModal] = useState(false);
  const [binanceQRCode, setBinanceQRCode] = useState<string>('');
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [theme, setTheme] = useState<'auto' | 'light' | 'dark'>('auto');
  const [currency, setCurrency] = useState('USD');
  const [language, setLanguage] = useState('en');
  const [testnetMode, setTestnetMode] = useState(false);
  const [allowAnalytics, setAllowAnalytics] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [securityLevel, setSecurityLevel] = useState<'low' | 'medium' | 'high'>('medium');

  // Handle wallet connection
  const handleWalletConnect = async (connector: any, walletIndex: number) => {
    try {
      // Set which specific wallet is connecting
      setConnectingWalletIndex(walletIndex);
      
      // Special handling for WalletConnect - Use 450+ wallets modal
      if (connectors.indexOf(connector) === 1) { // WalletConnect is at index 1
        // Validate WalletConnect configuration
        const projectId = import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID || 'b9f5ce2b4e7dd4af2804140a550708c3';
        if (!projectId || projectId === 'YOUR_WALLET_CONNECT_PROJECT_ID') {
          throw new Error('WalletConnect Project ID not configured. Please restart your development server after setting VITE_WALLET_CONNECT_PROJECT_ID in .env.local');
        }
        
        // Use the existing WalletConnect connector - it will show QR modal with wallet options
        setSelectedConnector(connector);
        await connect(connector);
      } else {
        // Handle other wallets normally
        setSelectedConnector(connector);
        await connect(connector);
      }
      
    } catch (error) {
      console.error('Connection error:', error);
      
      // Reset selected connector on error
      setSelectedConnector(null);
      
      // Show user-friendly error message
      if (error instanceof Error) {
        if (error.message.includes('User rejected')) {
          // User rejected - no need to show error toast
          return;
        } else if (error.message.includes('No provider')) {
          toast({
            title: "Wallet Not Found",
            description: "Please install the wallet extension first",
            variant: "destructive"
          });
        } else if (error.message.includes('WalletConnect') || error.message.includes('Connection interrupted')) {
          toast({
            title: "Connection Failed",
            description: "WalletConnect connection was interrupted. Please try again.",
            variant: "destructive"
          });
        } else {
          toast({
            title: "Connection Failed",
            description: error.message || "Failed to connect wallet",
            variant: "destructive"
          });
        }
      }
    } finally {
      // Always reset the connecting wallet index
      setConnectingWalletIndex(null);
    }
  };

  // Handle wallet disconnection
  const handleDisconnect = async () => {
    console.log('🔍 DEBUG: Component handleDisconnect called');
    console.log('🔍 DEBUG: Component disconnect function:', disconnect);
    console.log('🔍 DEBUG: Component typeof disconnect:', typeof disconnect);
    
    try {
      console.log('🔍 DEBUG: Component starting disconnection');
      
      // Immediately reset selected connector for instant UI response
      setSelectedConnector(null);
      console.log('🔍 DEBUG: Component selectedConnector reset');
      
      // Call the hook's disconnect function which handles everything
      if (disconnect) {
        console.log('🔍 DEBUG: Component calling hook disconnect');
        await disconnect();
        console.log('🔍 DEBUG: Component hook disconnect completed');
      } else {
        console.warn('🔍 DEBUG: Component disconnect function not available yet');
        // Still show disconnection toast even if wagmi disconnect fails
        toast({
          title: "Wallet Disconnected",
          description: "Your wallet has been disconnected",
          variant: "default",
        });
      }
      
      console.log('🔍 DEBUG: Component disconnection complete');
      
    } catch (error) {
      console.error('🔍 DEBUG: Component disconnection error:', error);
      // Don't show error toast - just log it for debugging
    }
  };

  // Handle network switching
  const handleNetworkSwitch = async (chainId: number) => {
    try {
      await switchNetwork(chainId);
    } catch (error) {
      console.error('Network switch error:', error);
    }
  };

  // Generate Binance Wallet QR code
  const generateBinanceQRCode = async () => {
    try {
      // Generate a unique connection URI for Binance Wallet
      const connectionData = {
        protocol: 'binance-wallet',
        version: '1.0',
        timestamp: Date.now(),
        app: 'V-DEX',
        network: 'BSC'
      };
      
      const qrData = JSON.stringify(connectionData);
      const qrCodeDataURL = await QRCode.toDataURL(qrData, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      
      setBinanceQRCode(qrCodeDataURL);
    } catch (error) {
      console.error('Failed to generate QR code:', error);
    }
  };

  // Generate QR code when modal opens
  useEffect(() => {
    if (showBinanceModal) {
      generateBinanceQRCode();
    }
  }, [showBinanceModal]);

  // Load saved settings from localStorage on component mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('vdex-wallet-settings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        setTheme(settings.theme || 'auto');
        setCurrency(settings.currency || 'USD');
        setLanguage(settings.language || 'en');
        setTestnetMode(settings.testnetMode || false);
        setAllowAnalytics(settings.allowAnalytics || true);
        setNotifications(settings.notifications || true);
        setSecurityLevel(settings.securityLevel || 'medium');
      } catch (error) {
        console.error('Failed to load saved settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    const saveSettings = async () => {
      setIsSavingSettings(true);
      try {
        const settings = {
          theme,
          currency,
          language,
          testnetMode,
          allowAnalytics,
          notifications,
          securityLevel
        };
        localStorage.setItem('vdex-wallet-settings', JSON.stringify(settings));
        
        // Simulate a small delay to show the saving state
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error('Failed to save settings:', error);
        toast({
          title: "Settings Error",
          description: "Failed to save settings to local storage",
          variant: "destructive",
        });
      } finally {
        setIsSavingSettings(false);
      }
    };
    
    saveSettings();
  }, [theme, currency, language, testnetMode, allowAnalytics, notifications, securityLevel]);

  // Apply theme changes to document
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else if (theme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      // Auto theme - check system preference
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else {
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      }
    }
  }, [theme]);

  // Handle settings changes with toast notifications
  const handleThemeChange = (newTheme: 'auto' | 'light' | 'dark') => {
    setTheme(newTheme);
    toast({
      title: "Theme Updated",
      description: `Theme changed to ${newTheme === 'auto' ? 'Auto' : newTheme}`,
      variant: "default",
    });
  };

  const handleCurrencyChange = (newCurrency: string) => {
    setCurrency(newCurrency);
    toast({
      title: "Currency Updated",
      description: `Currency changed to ${newCurrency}`,
      variant: "default",
    });
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    toast({
      title: "Language Updated",
      description: `Language changed to ${newLanguage === 'en' ? 'English' : newLanguage === 'es' ? 'Español' : newLanguage === 'fr' ? 'Français' : newLanguage === 'de' ? 'Deutsch' : newLanguage === 'zh' ? '中文' : newLanguage === 'ja' ? '日本語' : newLanguage}`,
      variant: "default",
    });
  };

  const handleTestnetModeChange = (newTestnetMode: boolean) => {
    setTestnetMode(newTestnetMode);
    toast({
      title: "Testnet Mode Updated",
      description: `Testnet mode ${newTestnetMode ? 'enabled' : 'disabled'}`,
      variant: "default",
    });
  };

  const handleAnalyticsChange = (newAnalytics: boolean) => {
    setAllowAnalytics(newAnalytics);
    toast({
      title: "Analytics Updated",
      description: `Analytics ${newAnalytics ? 'enabled' : 'disabled'}`,
      variant: "default",
    });
  };

  const handleNotificationsChange = (newNotifications: boolean) => {
    setNotifications(newNotifications);
    toast({
      title: "Notifications Updated",
      description: `Notifications ${newNotifications ? 'enabled' : 'disabled'}`,
      variant: "default",
    });
  };

  const handleSecurityLevelChange = (newSecurityLevel: 'low' | 'medium' | 'high') => {
    setSecurityLevel(newSecurityLevel);
    toast({
      title: "Security Level Updated",
      description: `Security level changed to ${newSecurityLevel.charAt(0).toUpperCase() + newSecurityLevel.slice(1)}`,
      variant: "default",
    });
  };



  // Connected state
  if (isConnected && address) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="bg-gradient-to-r from-[#1C1C1E] to-[#2C2C2E] hover:from-[#2C2C2E] hover:to-[#1C1C1E] text-white rounded-2xl px-4 py-2 font-semibold transition-all duration-300 shadow-lg hover:shadow-xl border border-[rgba(230,107,45,0.3)]">
                         <div className="mr-2 w-5 h-5 flex items-center justify-center">
               {(() => {
                 // If we have a selected connector, use it
                 if (selectedConnector) {
                   const connectorIndex = connectors.indexOf(selectedConnector);
                   switch (connectorIndex) {
                     case 0: // MetaMask
                       return <img src={MetaMaskIcon} alt="MetaMask" className="w-5 h-5" />;
                     case 1: // WalletConnect
                       return <img src={WalletConnectIcon} alt="WalletConnect" className="w-5 h-5" />;
                     case 2: // Coinbase Wallet
                       return <img src={CoinbaseIcon} alt="Coinbase Wallet" className="w-5 h-5" />;
                     case 3: // Binance Wallet
                       return <img src={BinanceIcon} alt="Binance Wallet" className="w-5 h-5" />;
                     default:
                       return <Wallet className="w-5 h-5 text-white" />;
                   }
                 }
                 
                 // Fallback: Show MetaMask as default since it's most common
                 return <img src={MetaMaskIcon} alt="MetaMask" className="w-5 h-5" />;
               })()}
             </div>
            {formatAddress(address)}
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
                 <DropdownMenuContent 
           className="w-80 bg-[rgba(25,25,25,0.95)] backdrop-blur-lg border border-[rgba(230,107,45,0.2)] shadow-xl"
           align="end"
         >
                                               {/* Wallet Header */}
            <div className="p-4 border-b border-[rgba(230,107,45,0.2)]">
              <div className="flex items-center justify-between">
                {/* Left: Wallet Icon and Address */}
                <div className="flex items-center gap-3">
                                     <div className="w-10 h-10 bg-gradient-to-r from-[#E66B2D] to-[#FF7F3E] rounded-full flex items-center justify-center shadow-lg">
                     <Wallet className="w-6 h-6 text-white" />
                   </div>
                  <div className="flex flex-col">
                    <p className="text-white font-semibold text-sm">{formatAddress(address)}</p>
                    <p className="text-[#B3B3B3] text-xs">${balance ? formatBalance(balance) : '0.00'}</p>
                  </div>
                </div>
                {/* Right: Settings and Disconnect */}
                <div className="flex items-center gap-1">
                  <DropdownMenu open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
                    <DropdownMenuTrigger asChild>
                      <button className="text-[#8E8E93] hover:text-white transition-colors p-2 rounded-lg hover:bg-[rgba(230,107,45,0.1)]">
                        <Settings className="w-4 h-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent 
                      className="w-80 bg-[rgba(25,25,25,0.95)] backdrop-blur-lg border border-[rgba(230,107,45,0.2)] shadow-xl"
                      align="end"
                    >
                      {/* Settings Header */}
                      <div className="flex items-center justify-between p-4 border-b border-[rgba(230,107,45,0.2)]">
                        <h3 className="text-white font-semibold text-lg">Settings</h3>
                        <button 
                          onClick={() => setIsSettingsOpen(false)}
                          className="text-[#8E8E93] hover:text-white transition-colors"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                      {/* Settings Content */}
                      <div className="p-4 space-y-4">
                        {/* Theme Selection */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Palette className="w-4 h-4 text-[#E66B2D]" />
                            <span className="text-white text-sm">Theme</span>
                          </div>
                          <div className="flex bg-[rgba(230,107,45,0.1)] rounded-lg p-1">
                            {(['auto', 'light', 'dark'] as const).map((themeOption) => (
                                                             <button
                                 key={themeOption}
                                 onClick={() => handleThemeChange(themeOption)}
                                 className={`px-3 py-1 rounded-md text-xs transition-all ${
                                   theme === themeOption
                                     ? 'bg-[#E66B2D] text-white'
                                     : 'text-[#B3B3B3] hover:text-white'
                                 }`}
                               >
                                 {themeOption === 'auto' ? 'Auto' : themeOption === 'light' ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
                               </button>
                            ))}
                          </div>
                        </div>

                                                 {/* Currency Selection */}
                         <div className="flex items-center justify-between">
                           <div className="flex items-center gap-2">
                             <DollarSign className="w-4 h-4 text-[#E66B2D]" />
                             <span className="text-white text-sm">Local currency</span>
                           </div>
                           <DropdownMenu>
                             <DropdownMenuTrigger asChild>
                               <button className="flex items-center gap-2 text-white text-sm hover:text-[#E66B2D] transition-colors">
                                 <span>{currency}</span>
                                 <svg className="w-4 h-4 text-[#8E8E93]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                 </svg>
                               </button>
                             </DropdownMenuTrigger>
                             <DropdownMenuContent className="w-32 bg-[rgba(25,25,25,0.95)] border border-[rgba(230,107,45,0.2)]">
                               {['USD', 'EUR', 'GBP', 'JPY', 'CNY', 'INR'].map((curr) => (
                                 <DropdownMenuItem
                                   key={curr}
                                   onClick={() => handleCurrencyChange(curr)}
                                   className={`text-sm cursor-pointer ${
                                     currency === curr ? 'text-[#E66B2D] bg-[rgba(230,107,45,0.1)]' : 'text-white hover:bg-[rgba(230,107,45,0.1)]'
                                   }`}
                                 >
                                   {curr}
                                 </DropdownMenuItem>
                               ))}
                             </DropdownMenuContent>
                           </DropdownMenu>
                         </div>

                                                 {/* Language Selection */}
                         <div className="flex items-center justify-between">
                           <div className="flex items-center gap-2">
                             <Globe className="w-4 h-4 text-[#E66B2D]" />
                             <span className="text-white text-sm">Language</span>
                           </div>
                           <DropdownMenu>
                             <DropdownMenuTrigger asChild>
                               <button className="flex items-center gap-2 text-white text-sm hover:text-[#E66B2D] transition-colors">
                                 <span>{language === 'en' ? 'English' : language === 'es' ? 'Español' : language === 'fr' ? 'Français' : language === 'de' ? 'Deutsch' : language === 'zh' ? '中文' : language === 'ja' ? '日本語' : language}</span>
                                 <svg className="w-4 h-4 text-[#8E8E93]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                 </svg>
                               </button>
                             </DropdownMenuTrigger>
                             <DropdownMenuContent className="w-32 bg-[rgba(25,25,25,0.95)] border border-[rgba(230,107,45,0.2)]">
                               {[
                                 { code: 'en', name: 'English' },
                                 { code: 'es', name: 'Español' },
                                 { code: 'fr', name: 'Français' },
                                 { code: 'de', name: 'Deutsch' },
                                 { code: 'zh', name: '中文' },
                                 { code: 'ja', name: '日本語' }
                               ].map((lang) => (
                                 <DropdownMenuItem
                                   key={lang.code}
                                   onClick={() => handleLanguageChange(lang.code)}
                                   className={`text-sm cursor-pointer ${
                                     language === lang.code ? 'text-[#E66B2D] bg-[rgba(230,107,45,0.1)]' : 'text-white hover:bg-[rgba(230,107,45,0.1)]'
                                   }`}
                                 >
                                   {lang.name}
                                 </DropdownMenuItem>
                               ))}
                             </DropdownMenuContent>
                           </DropdownMenu>
                         </div>

                                                 {/* Portfolio Balance */}
                         <div className="flex items-center justify-between">
                           <div className="flex items-center gap-2">
                             <BarChart3 className="w-4 h-4 text-[#E66B2D]" />
                             <span className="text-white text-sm">Portfolio balance</span>
                           </div>
                           <button 
                                                           onClick={() => {
                                // Navigate to portfolio page or open portfolio modal
                                if (window.location.pathname === '/portfolio') {
                                  // If already on portfolio page, refresh it
                                  window.location.reload();
                                } else {
                                  // Navigate to portfolio page
                                  window.location.href = '/portfolio';
                                }
                              }}
                             className="text-[#8E8E93] hover:text-[#E66B2D] transition-colors cursor-pointer"
                           >
                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                             </svg>
                           </button>
                         </div>

                        {/* Testnet Mode */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4 text-[#E66B2D]" />
                            <span className="text-white text-sm">Testnet mode</span>
                          </div>
                                                     <button
                             onClick={() => handleTestnetModeChange(!testnetMode)}
                             className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                               testnetMode ? 'bg-[#E66B2D]' : 'bg-[#8E8E93]'
                             }`}
                           >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                testnetMode ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>

                        {/* Analytics Toggle */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <BarChart3 className="w-4 h-4 text-[#E66B2D]" />
                              <span className="text-white text-sm">Allow analytics</span>
                            </div>
                                                         <button
                               onClick={() => handleAnalyticsChange(!allowAnalytics)}
                               className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                 allowAnalytics ? 'bg-[#E66B2D]' : 'bg-[#8E8E93]'
                               }`}
                             >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  allowAnalytics ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </div>
                          <p className="text-xs text-[#B3B3B3] ml-6">
                            We use anonymized data to enhance your experience with V-DEX products.
                          </p>
                        </div>

                        {/* Notifications Toggle */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Bell className="w-4 h-4 text-[#E66B2D]" />
                            <span className="text-white text-sm">Notifications</span>
                          </div>
                                                     <button
                             onClick={() => handleNotificationsChange(!notifications)}
                             className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                               notifications ? 'bg-[#E66B2D]' : 'bg-[#8E8E93]'
                             }`}
                           >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                notifications ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>

                        {/* Security Level */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4 text-[#E66B2D]" />
                            <span className="text-white text-sm">Security level</span>
                          </div>
                          <div className="flex bg-[rgba(230,107,45,0.1)] rounded-lg p-1">
                            {(['low', 'medium', 'high'] as const).map((level) => (
                                                             <button
                                 key={level}
                                 onClick={() => handleSecurityLevelChange(level)}
                                 className={`px-2 py-1 rounded text-xs transition-all ${
                                   securityLevel === level
                                     ? 'bg-[#E66B2D] text-white'
                                     : 'text-[#B3B3B3] hover:text-white'
                                 }`}
                               >
                                 {level.charAt(0).toUpperCase() + level.slice(1)}
                               </button>
                            ))}
                          </div>
                        </div>
                      </div>

                                             {/* Settings Footer */}
                       <div className="p-4 border-t border-[rgba(230,107,45,0.2)] bg-[rgba(230,107,45,0.02)]">
                         <div className="flex items-center justify-between mb-2">
                           <div className="flex items-center gap-2">
                             <p className="text-xs text-[#B3B3B3]">
                               {isSavingSettings ? 'Saving settings...' : 'Settings are saved automatically'}
                             </p>
                             {isSavingSettings && (
                               <div className="w-3 h-3 border border-[#E66B2D] border-t-transparent rounded-full animate-spin"></div>
                             )}
                           </div>
                           <button
                             onClick={() => {
                               // Reset all settings to defaults
                               setTheme('auto');
                               setCurrency('USD');
                               setLanguage('en');
                               setTestnetMode(false);
                               setAllowAnalytics(true);
                               setNotifications(true);
                               setSecurityLevel('medium');
                               
                               toast({
                                 title: "Settings Reset",
                                 description: "All settings have been reset to defaults",
                                 variant: "default",
                               });
                             }}
                             className="text-xs text-[#E66B2D] hover:text-[#FF7F3E] underline transition-colors"
                           >
                             Reset to Defaults
                           </button>
                         </div>
                         <div className="text-center">
                           <p className="text-xs text-[#8E8E93]">
                             Last updated: {new Date().toLocaleDateString()}
                           </p>
                         </div>
                       </div>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <button 
                    onClick={handleDisconnect}
                    className="text-[#FF3B30] hover:text-white transition-colors p-2 rounded-lg hover:bg-[rgba(255,59,48,0.1)]"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Balance Display */}
            <div className="p-4 text-center">
              <div className="mb-2">
                <span className="text-white text-3xl font-bold">$</span>
                <span className="text-white text-3xl font-bold">{balance ? formatBalance(balance) : '0'}</span>
                <span className="text-[#8E8E93] text-3xl font-bold">.00</span>
              </div>
              <p className="text-white text-lg font-semibold mb-1">Welcome!</p>
              <p className="text-[#B3B3B3] text-sm">Add funds to start trading</p>
            </div>

            {/* Action Cards */}
            <div className="px-4 pb-4 space-y-3">
              {/* Buy Crypto Card */}
              <div className="bg-[rgba(230,107,45,0.05)] hover:bg-[rgba(230,107,45,0.1)] rounded-xl p-4 cursor-pointer transition-all duration-200 border border-[rgba(230,107,45,0.2)] hover:border-[rgba(230,107,45,0.4)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-[#E66B2D] to-[#FF7F3E] rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-semibold">Buy crypto</p>
                    <p className="text-[#B3B3B3] text-sm">Purchase with a debit card or bank account</p>
                  </div>
                </div>
              </div>

              {/* Transfer from Wallet Card */}
              <div className="bg-[rgba(230,107,45,0.05)] hover:bg-[rgba(230,107,45,0.1)] rounded-xl p-4 cursor-pointer transition-all duration-200 border border-[rgba(230,107,45,0.2)] hover:border-[rgba(230,107,45,0.4)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-[#E66B2D] to-[#FF7F3E] rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-semibold">Transfer from wallet</p>
                    <p className="text-[#B3B3B3] text-sm">Move funds from another wallet</p>
                  </div>
                </div>
              </div>
            </div>

          <DropdownMenuSeparator className="bg-[rgba(230,107,45,0.2)]" />

          {/* Quick Actions */}
          <DropdownMenuItem 
            className="text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)] cursor-pointer"
            onClick={() => {/* Navigate to wallet dashboard */}}
          >
            <Wallet className="mr-2 h-4 w-4" />
            Wallet Dashboard
          </DropdownMenuItem>
          
          <DropdownMenuItem 
            className="text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)] cursor-pointer"
            onClick={() => {/* Navigate to portfolio */}}
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            View Portfolio
          </DropdownMenuItem>

          {/* Network Switcher */}
          {chains.length > 1 && (
            <>
              <DropdownMenuSeparator className="bg-[rgba(230,107,45,0.2)]" />
              <div className="p-2">
                <p className="text-xs text-[#8E8E93] mb-2">Switch Network</p>
                <div className="grid grid-cols-2 gap-2">
                  {chains.map((networkChain) => (
                    <Button
                      key={networkChain.id}
                      variant="ghost"
                      size="sm"
                      onClick={() => handleNetworkSwitch(networkChain.id)}
                      disabled={isSwitching || networkChain.id === chain?.id}
                      className={`text-xs h-8 ${
                        networkChain.id === chain?.id
                          ? 'bg-[rgba(230,107,45,0.2)] text-[#E66B2D]'
                          : 'text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)]'
                      }`}
                    >
                      {isSwitching && networkChain.id === chain?.id ? (
                        <RefreshCw className="h-3 w-3 animate-spin mr-1" />
                      ) : null}
                      {networkChain.name}
                    </Button>
                  ))}
                </div>
              </div>
            </>
          )}

          <DropdownMenuSeparator className="bg-[rgba(230,107,45,0.2)]" />
          
                     {/* Disconnect */}
           <DropdownMenuItem 
             className="text-[#FF3B30] hover:text-white hover:bg-[#FF3B30] cursor-pointer"
             onClick={handleDisconnect}
           >
             <AlertCircle className="mr-2 h-4 w-4" />
             Disconnect Wallet
           </DropdownMenuItem>
           
                       {/* Force Disconnect (Emergency) */}
            <DropdownMenuItem 
              className="text-[#FF3B30] hover:text-white hover:bg-[#FF3B30] cursor-pointer"
              onClick={() => {
                // Force complete state reset
                setSelectedConnector(null);
                // Force disconnect without waiting
                disconnect().catch(error => {
                  console.error('Force disconnect error:', error);
                });
                // Force page refresh if needed
                setTimeout(() => {
                  if (isConnected) {
                    window.location.reload();
                  }
                }, 1000);
              }}
            >
              <AlertCircle className="mr-2 h-4 w-4" />
              Force Disconnect
            </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Disconnected state - Wallet Selection Modal
  return (
    <>
      {/* Binance Wallet Connection Modal */}
      {showBinanceModal && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-in fade-in duration-200"
          onClick={() => setShowBinanceModal(false)}
        >
          <div 
            className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800">Connect With Binance</h3>
              <button 
                onClick={() => setShowBinanceModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* QR Code */}
            <div className="text-center mb-6">
              <div className="inline-block p-4 bg-gray-100 rounded-xl">
                <div className="w-48 h-48 bg-white p-4 rounded-lg relative">
                  {binanceQRCode ? (
                    <img 
                      src={binanceQRCode} 
                      alt="Binance Wallet QR Code" 
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 rounded flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-16 h-16 mx-auto mb-2 bg-yellow-400 rounded-lg flex items-center justify-center">
                          <span className="text-2xl">🅱️</span>
                        </div>
                        <p className="text-xs text-gray-500">Generating QR Code...</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-sm font-semibold text-gray-600">1</span>
                <span className="text-gray-700">Open Binance app</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-sm font-semibold text-gray-600">2</span>
                <span className="text-gray-700">Tap <svg className="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" /></svg> on Home Screen</span>
              </div>
            </div>

            {/* Separator */}
            <div className="border-t border-gray-200 mb-6"></div>

            {/* App Download */}
            <div className="text-center mb-4">
              <p className="text-gray-500 text-sm">Don't have the Binance app yet?</p>
            </div>

            {/* Download Buttons */}
            <div className="flex gap-3">
              <button className="flex-1 flex items-center justify-center gap-2 py-3 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-2.04 2.5-3.5 2.5-1.46 0-2.67-1.26-3.5-2.5-.83-1.24-1.5-2.5-1.5-3.5 0-1.46.67-2.26 1.5-3.5.83-1.24 2.04-2.5 3.5-2.5 1.46 0 2.67 1.26 3.5 2.5.83 1.24 1.5 2.5 1.5 3.5 0 1.46-.67 2.26-1.5 3.5z"/>
                </svg>
                <span className="text-sm font-medium">Download for iOS</span>
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-3 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                </svg>
                <span className="text-sm font-medium">Download for Android</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="bg-gradient-to-r from-[#E66B2D] to-[#FF7F3E] hover:from-[#FF7F3E] hover:to-[#E66B2D] text-white rounded-2xl px-6 py-2 font-semibold transition-all duration-300 shadow-lg hover:shadow-xl">
            <Wallet className="mr-2 h-4 w-4" />
            Connect Wallet
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
      <DropdownMenuContent 
        className="w-96 bg-[rgba(25,25,25,0.95)] backdrop-blur-lg border border-[rgba(230,107,45,0.2)] shadow-xl rounded-t-3xl rounded-b-none"
        align="end"
      >
        {/* Professional Header */}
                 <div className="flex items-center justify-between p-4 border-b border-[rgba(230,107,45,0.2)]">
           <h3 className="text-white font-semibold text-lg">Connect a wallet</h3>
           <button className="text-[#8E8E93] hover:text-white transition-colors">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
             </svg>
           </button>
         </div>

        {/* Main Content */}
        <div className="p-4">
                                           {/* V-DEX Wallet Section */}
            <div
                             onClick={() => {
                 // Navigate to the wallet dashboard page
                 window.location.href = '/wallet-dashboard';
               }}
              className="w-full bg-gradient-to-r from-[rgba(230,107,45,0.1)] to-[rgba(255,127,62,0.1)] hover:from-[rgba(230,107,45,0.15)] hover:to-[rgba(255,127,62,0.15)] rounded-xl p-4 mb-4 border border-[rgba(230,107,45,0.2)] hover:border-[rgba(230,107,45,0.4)] transition-all duration-200 cursor-pointer group"
            >
             <div className="flex items-center justify-between">
               <div className="flex items-center">
                 <div className="w-10 h-10 bg-gradient-to-r from-[#E66B2D] to-[#FF7F3E] rounded-full flex items-center justify-center mr-3 group-hover:scale-110 transition-transform duration-200">
                   <span className="text-white text-xl">🚀</span>
                 </div>
                 <div>
                   <h4 className="text-white font-semibold">V-DEX Wallet</h4>
                   <p className="text-xs text-[#B3B3B3]">Open your in-app wallet</p>
                 </div>
               </div>
               <div className="text-[#8E8E93] group-hover:text-[#E66B2D] transition-colors duration-200">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                 </svg>
               </div>
             </div>
           </div>

                     {/* Other Wallets Section */}
           <div>
             <h4 className="text-white font-medium mb-3">Connect External Wallet</h4>
             <p className="text-xs text-[#B3B3B3] mb-3">Choose from popular wallet options</p>
                         {connectors.map((connector, index) => {
               // Get connector info based on index since these are functions
               const connectorInfo = {
                 0: { 
                   name: 'MetaMask', 
                   type: 'Browser Extension', 
                   isInstalled: true, 
                   isRecent: true,
                   logo: <img src={MetaMaskIcon} alt="MetaMask" className="w-6 h-6" />
                 },
                 1: { 
                   name: 'WalletConnect', 
                   type: 'Connection Protocol', 
                   isInstalled: false, 
                   isRecent: false,
                   logo: <img src={WalletConnectIcon} alt="WalletConnect" className="w-6 h-6" />
                 },
                 2: { 
                   name: 'Coinbase Wallet', 
                   type: 'Browser Extension', 
                   isInstalled: false, 
                   isRecent: false,
                   logo: <img src={CoinbaseIcon} alt="Coinbase Wallet" className="w-6 h-6" />
                 },
                 3: { 
                   name: 'Binance Wallet', 
                   type: 'Browser Extension', 
                   isInstalled: false, 
                   isRecent: false,
                   logo: <img src={BinanceIcon} alt="Binance Wallet" className="w-6 h-6" />
                 }
               }[index] || { 
                 name: 'Unknown Wallet', 
                 type: 'Unknown Type', 
                 isInstalled: false, 
                 isRecent: false,
                 logo: <Wallet className="w-6 h-6 text-[#B3B3B3]" />
               };

                             return (
                                  <button
                    key={`connector-${index}`}
                    className="w-full bg-[rgba(230,107,45,0.05)] hover:bg-[rgba(230,107,45,0.1)] rounded-xl p-3 text-left transition-colors mb-2 border border-transparent hover:border-[rgba(230,107,45,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => {
                      // Special handling for Binance Wallet - show modal instead of direct connection
                      if (connectorInfo.name === 'Binance Wallet') {
                        setShowBinanceModal(true);
                      } else {
                        handleWalletConnect(connector, index);
                      }
                    }}
                    disabled={connectingWalletIndex !== null}
                  >
                                     <div className="flex items-center justify-between">
                                      <div className="flex items-center">
                                         <div className="w-10 h-10 bg-[rgba(230,107,45,0.1)] rounded-full flex items-center justify-center mr-3">
                       {connectingWalletIndex === index ? (
                         <div className="w-5 h-5 border-2 border-[#E66B2D] border-t-transparent rounded-full animate-spin"></div>
                       ) : (
                         connectorInfo.logo
                       )}
                     </div>
                     <div>
                       <p className="font-medium text-white">
                         {connectingWalletIndex === index ? 'Connecting...' : connectorInfo.name}
                       </p>
                       <p className="text-xs text-[#B3B3B3]">
                         {connectingWalletIndex === index ? 'Please approve in your wallet' : connectorInfo.type}
                       </p>
                      {/* Add specific descriptions for each wallet */}
                      {connectorInfo.name === 'MetaMask' && (
                        <p className="text-xs text-[#8E8E93] mt-1">Most popular Ethereum wallet</p>
                      )}
                      {connectorInfo.name === 'WalletConnect' && (
                        <p className="text-xs text-[#8E8E93] mt-1">Connect any wallet via QR code</p>
                      )}
                      {connectorInfo.name === 'Coinbase Wallet' && (
                        <p className="text-xs text-[#8E8E93] mt-1">Secure crypto wallet by Coinbase</p>
                      )}
                      {connectorInfo.name === 'Binance Wallet' && (
                        <p className="text-xs text-[#8E8E93] mt-1">Multi-chain wallet by Binance</p>
                      )}
                    </div>
                  </div>
                                         <div className="flex items-center space-x-2">
                       {connectorInfo.name === 'MetaMask' && (
                         <span className="text-xs bg-[rgba(230,107,45,0.2)] text-[#E66B2D] px-2 py-1 rounded-full">
                           Popular
                         </span>
                       )}
                       {connectorInfo.name === 'WalletConnect' && (
                         <span className="text-xs bg-[rgba(230,107,45,0.1)] text-[#8E8E93] px-2 py-1 rounded-full">
                           Universal
                         </span>
                       )}
                       {connectorInfo.name === 'Coinbase Wallet' && (
                         <span className="text-xs bg-[rgba(230,107,45,0.1)] text-[#8E8E93] px-2 py-1 rounded-full">
                           Secure
                         </span>
                       )}
                       {connectorInfo.name === 'Binance Wallet' && (
                         <span className="text-xs bg-[rgba(230,107,45,0.1)] text-[#8E8E93] px-2 py-1 rounded-full">
                           Multi-chain
                         </span>
                       )}
                     </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        
                 {/* Professional Footer */}
         <div className="p-4 border-t border-[rgba(230,107,45,0.2)] bg-[rgba(230,107,45,0.02)]">
           <div className="space-y-2">
             <p className="text-xs text-[#8E8E93] text-center">
               By connecting a wallet, you agree to our Terms of Service and Privacy Policy
             </p>
             <div className="text-xs text-[#8E8E93] text-center p-2 bg-[rgba(230,107,45,0.05)] rounded-lg">
               <p className="font-medium mb-1">💡 WalletConnect Tip:</p>
               <p>WalletConnect is a protocol, not a wallet. It allows you to connect any wallet (mobile or desktop) via QR code scanning.</p>
             </div>
             
             
           </div>
         </div>
      </DropdownMenuContent>
    </DropdownMenu>
    </>
  );
};
