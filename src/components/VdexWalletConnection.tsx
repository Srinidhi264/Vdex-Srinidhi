import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Wallet, ChevronDown, CheckCircle, AlertCircle } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Mock wallet data - in real implementation, this would come from wallet-connection-package
const SUPPORTED_WALLETS = [
  {
    id: 'metamask',
    name: 'MetaMask',
    icon: '🦊',
    type: 'injected',
    description: 'Connect using MetaMask'
  },
  {
    id: 'walletconnect',
    name: 'WalletConnect',
    icon: '🔗',
    type: 'walletconnect',
    description: 'Connect using WalletConnect'
  },
  {
    id: 'coinbase',
    name: 'Coinbase Wallet',
    icon: '🪙',
    type: 'coinbase',
    description: 'Connect using Coinbase Wallet'
  },
  {
    id: 'binance',
    name: 'Binance Wallet',
    icon: '🅱️',
    type: 'binance',
    description: 'Connect using Binance Wallet'
  }
];

interface WalletState {
  isConnected: boolean;
  address?: string;
  walletType?: string;
  isConnecting: boolean;
}

export const VdexWalletConnection: React.FC = () => {
  const [walletState, setWalletState] = useState<WalletState>({
    isConnected: false,
    isConnecting: false
  });
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null);

  const handleWalletConnect = async (walletId: string) => {
    setWalletState(prev => ({ ...prev, isConnecting: true }));
    
    // Simulate wallet connection - in real implementation, this would use wallet-connection-package
    setTimeout(() => {
      const mockAddress = '0x' + Math.random().toString(16).substr(2, 40);
      setWalletState({
        isConnected: true,
        address: mockAddress,
        walletType: walletId,
        isConnecting: false
      });
      setSelectedWallet(walletId);
    }, 1500);
  };

  const handleDisconnect = () => {
    setWalletState({
      isConnected: false,
      isConnecting: false
    });
    setSelectedWallet(null);
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getWalletIcon = (walletId: string) => {
    const wallet = SUPPORTED_WALLETS.find(w => w.id === walletId);
    return wallet?.icon || '🔗';
  };

  if (walletState.isConnecting) {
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

  if (walletState.isConnected && walletState.address) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="bg-gradient-to-r from-[#1C1C1E] to-[#2C2C2E] hover:from-[#2C2C2E] hover:to-[#1C1C1E] text-white rounded-2xl px-4 py-2 font-semibold transition-all duration-300 shadow-lg hover:shadow-xl border border-[rgba(230,107,45,0.3)]">
            <span className="mr-2">{getWalletIcon(selectedWallet || '')}</span>
            {formatAddress(walletState.address)}
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent 
          className="w-56 bg-[rgba(25,25,25,0.95)] backdrop-blur-lg border border-[rgba(230,107,45,0.2)] shadow-xl"
          align="end"
        >
          <div className="flex items-center justify-start gap-2 p-2">
            <div className="flex flex-col space-y-1 leading-none">
              <p className="font-medium text-white flex items-center">
                <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                Wallet Connected
              </p>
              <p className="text-sm text-[#B3B3B3]">
                {SUPPORTED_WALLETS.find(w => w.id === selectedWallet)?.name}
              </p>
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
          <DropdownMenuSeparator className="bg-[rgba(230,107,45,0.2)]" />
          <DropdownMenuItem 
            className="text-[#B3B3B3] hover:text-white hover:bg-[#FF3B30] hover:text-white cursor-pointer"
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
        className="w-64 bg-[rgba(25,25,25,0.95)] backdrop-blur-lg border border-[rgba(230,107,45,0.2)] shadow-xl"
        align="end"
      >
        <div className="p-3">
          <h3 className="text-white font-semibold text-lg mb-2">Connect Wallet</h3>
          <p className="text-[#B3B3B3] text-sm mb-3">
            Choose your preferred wallet to connect to V-DEX
          </p>
        </div>
        <DropdownMenuSeparator className="bg-[rgba(230,107,45,0.2)]" />
        {SUPPORTED_WALLETS.map((wallet) => (
          <DropdownMenuItem 
            key={wallet.id}
            className="text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)] cursor-pointer p-3"
            onClick={() => handleWalletConnect(wallet.id)}
          >
            <div className="flex items-center w-full">
              <span className="text-2xl mr-3">{wallet.icon}</span>
              <div className="flex-1">
                <p className="font-medium text-white">{wallet.name}</p>
                <p className="text-xs text-[#8E8E93]">{wallet.description}</p>
              </div>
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
