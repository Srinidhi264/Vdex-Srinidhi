import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Wallet, ChevronDown, CheckCircle, AlertCircle, Copy, ExternalLink } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/components/ui/use-toast';

// This would be imported from the actual wallet-connection-package
// import { useConnectWallet, useWalletConnectors, useAccount, useConnectionState } from 'wallet-connection-package';

// Mock implementation of wallet-connection-package hooks
const useConnectWallet = () => {
  return async (walletConnector: any) => {
    console.log('Connecting to wallet:', walletConnector.name);
    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    return Promise.resolve();
  };
};

const useWalletConnectors = () => {
  return [
    {
      id: 'metamask',
      name: 'MetaMask',
      icon: '🦊',
      type: 'injected',
      description: 'Connect using MetaMask',
      isInjected: true,
      analyticsWalletType: 'injected',
      wagmi: { id: 'metaMask', type: 'injected' }
    },
    {
      id: 'walletconnect',
      name: 'WalletConnect',
      icon: '🔗',
      type: 'walletconnect',
      description: 'Connect using WalletConnect',
      isInjected: false,
      analyticsWalletType: 'walletconnect',
      wagmi: { id: 'walletConnect', type: 'walletconnect' }
    },
    {
      id: 'coinbase',
      name: 'Coinbase Wallet',
      icon: '🪙',
      type: 'coinbase',
      description: 'Connect using Coinbase Wallet',
      isInjected: false,
      analyticsWalletType: 'coinbase',
      wagmi: { id: 'coinbaseWallet', type: 'coinbase' }
    },
    {
      id: 'binance',
      name: 'Binance Wallet',
      icon: '🅱️',
      type: 'binance',
      description: 'Connect using Binance Wallet',
      isInjected: false,
      analyticsWalletType: 'binance',
      wagmi: { id: 'binanceWallet', type: 'binance' }
    }
  ];
};

const useAccount = () => {
  const [account, setAccount] = useState({
    isConnected: false,
    address: undefined,
    walletType: undefined
  });

  // Simulate account state changes
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.95) { // 5% chance to change state
        setAccount(prev => ({
          ...prev,
          isConnected: !prev.isConnected,
          address: prev.isConnected ? undefined : '0x' + Math.random().toString(16).substr(2, 40),
          walletType: prev.isConnected ? undefined : 'metamask'
        }));
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return account;
};

const useConnectionState = () => {
  return { status: 'idle' };
};

export const VdexWalletConnectionAdvanced: React.FC = () => {
  const connectWallet = useConnectWallet();
  const connectors = useWalletConnectors();
  const account = useAccount();
  const connectionState = useConnectionState();
  
  const [isConnecting, setIsConnecting] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null);

  const handleWalletConnect = async (connector: any) => {
    setIsConnecting(true);
    setSelectedWallet(connector.id);
    
    try {
      await connectWallet(connector);
      toast({
        title: "Wallet Connected!",
        description: `Successfully connected to ${connector.name}`,
        variant: "default",
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: `Failed to connect to ${connector.name}`,
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    // In real implementation, this would call the disconnect function
    toast({
      title: "Wallet Disconnected",
      description: "Your wallet has been disconnected",
      variant: "default",
    });
  };

  const copyAddress = async () => {
    if (account.address) {
      try {
        await navigator.clipboard.writeText(account.address);
        toast({
          title: "Address Copied!",
          description: "Wallet address copied to clipboard",
          variant: "default",
        });
      } catch (error) {
        toast({
          title: "Copy Failed",
          description: "Failed to copy address",
          variant: "destructive",
        });
      }
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getWalletIcon = (walletType: string) => {
    const wallet = connectors.find(w => w.id === walletType);
    return wallet?.icon || '🔗';
  };

  const getWalletName = (walletType: string) => {
    const wallet = connectors.find(w => w.id === walletType);
    return wallet?.name || 'Unknown Wallet';
  };

  if (isConnecting) {
    return (
      <Button
        disabled
        className="bg-gradient-to-r from-[#E66B2D] to-[#FF7F3E] text-white rounded-2xl px-6 py-2 font-semibold transition-all duration-300 shadow-lg opacity-70 cursor-not-allowed"
      >
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
        Connecting...
      </Button>
    );
  }

  if (account.isConnected && account.address) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="bg-gradient-to-r from-[#1C1C1E] to-[#2C2C2E] hover:from-[#2C2C2E] hover:to-[#1C1C1E] text-white rounded-2xl px-4 py-2 font-semibold transition-all duration-300 shadow-lg hover:shadow-xl border border-[rgba(230,107,45,0.3)]">
            <span className="mr-2">{getWalletIcon(account.walletType || '')}</span>
            {formatAddress(account.address)}
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent 
          className="w-64 bg-[rgba(25,25,25,0.95)] backdrop-blur-lg border border-[rgba(230,107,45,0.2)] shadow-xl"
          align="end"
        >
          <div className="p-3">
            <div className="flex items-center justify-start gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <div>
                <p className="font-medium text-white">Wallet Connected</p>
                <p className="text-sm text-[#B3B3B3]">{getWalletName(account.walletType || '')}</p>
              </div>
            </div>
            <div className="bg-[rgba(230,107,45,0.1)] rounded-lg p-2 mb-2">
              <p className="text-xs text-[#8E8E93] mb-1">Address</p>
              <div className="flex items-center justify-between">
                <p className="text-white text-sm font-mono">{formatAddress(account.address)}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={copyAddress}
                  className="h-6 w-6 p-0 text-[#8E8E93] hover:text-white"
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
          <DropdownMenuSeparator className="bg-[rgba(230,107,45,0.2)]" />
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
          <DropdownMenuSeparator className="bg-[rgba(230,107,45,0.2)]" />
          <DropdownMenuItem 
            className="text-[#FF3B30] hover:text-white hover:bg-[#FF3B30] cursor-pointer"
            onClick={handleDisconnect}
          >
            <AlertCircle className="mr-2 h-4 w-4" />
            Disconnect Wallet
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="bg-gradient-to-r from-[#E66B2D] to-[#FF7F3E] hover:from-[#FF7F3E] hover:to-[#E66B2D] text-white rounded-2xl px-6 py-2 font-semibold transition-all duration-300 shadow-lg hover:shadow-xl">
          <Wallet className="mr-2 h-4 w-4" />
          Connect Wallet
          <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        className="w-72 bg-[rgba(25,25,25,0.95)] backdrop-blur-lg border border-[rgba(230,107,45,0.2)] shadow-xl"
        align="end"
      >
        <div className="p-3">
          <h3 className="text-white font-semibold text-lg mb-2">Connect Wallet</h3>
          <p className="text-[#B3B3B3] text-sm mb-3">
            Choose your preferred wallet to connect to V-DEX
          </p>
        </div>
        <DropdownMenuSeparator className="bg-[rgba(230,107,45,0.2)]" />
        {connectors.map((connector) => (
          <DropdownMenuItem 
            key={connector.id}
            className="text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)] cursor-pointer p-3"
            onClick={() => handleWalletConnect(connector)}
          >
            <div className="flex items-center w-full">
              <span className="text-2xl mr-3">{connector.icon}</span>
              <div className="flex-1">
                <p className="font-medium text-white">{connector.name}</p>
                <p className="text-xs text-[#8E8E93]">{connector.description}</p>
              </div>
              {connector.isInjected && (
                <span className="text-xs bg-[rgba(230,107,45,0.2)] text-[#E66B2D] px-2 py-1 rounded-full">
                  Installed
                </span>
              )}
            </div>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className="bg-[rgba(230,107,45,0.2)]" />
        <div className="p-3">
          <p className="text-xs text-[#8E8E93] text-center">
            By connecting a wallet, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
