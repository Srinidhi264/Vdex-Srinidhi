import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRealtimeWalletData } from '@/hooks/useRealtimeWalletData';
import { RefreshCw, Copy, Eye, EyeOff, Wifi, WifiOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Test wallet addresses for different networks
const TEST_WALLETS = {
  ethereum: {
    address: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
    name: 'Ethereum Main Wallet',
    displayName: 'ETH Main',
    network: 'ethereum',
    description: 'High-value Ethereum wallet with multiple transactions'
  },
  polygon: {
    address: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
    name: 'Polygon DeFi Wallet',
    displayName: 'MATIC DeFi',
    network: 'polygon',
    description: 'Active DeFi wallet on Polygon network'
  },
  bitcoin: {
    address: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
    name: 'Bitcoin Genesis Wallet',
    displayName: 'BTC Genesis',
    network: 'bitcoin-mainnet',
    description: 'Original Bitcoin wallet from genesis block'
  },
  arbitrum: {
    address: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
    name: 'Arbitrum Trading Wallet',
    displayName: 'ARB Trading',
    network: 'arbitrum',
    description: 'High-frequency trading wallet on Arbitrum'
  },
  optimism: {
    address: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
    name: 'Optimism NFT Wallet',
    displayName: 'OP NFT',
    network: 'optimism',
    description: 'NFT collection wallet on Optimism'
  },
  base: {
    address: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
    name: 'Base Protocol Wallet',
    displayName: 'BASE Protocol',
    network: 'base',
    description: 'Protocol treasury wallet on Base network'
  }
};

export const RealtimeDataTest = () => {
  const { toast } = useToast();
  const [selectedWallet, setSelectedWallet] = useState<string>('ethereum');
  const [showFullAddress, setShowFullAddress] = useState(false);
  
  const {
    realtimeData,
    isConnected,
    isFetching,
    error,
    startMonitoring,
    stopMonitoring,
    refreshData
  } = useRealtimeWalletData();

  const handleStartMonitoring = () => {
    const wallet = TEST_WALLETS[selectedWallet as keyof typeof TEST_WALLETS];
    startMonitoring(wallet.address, wallet.network);
  };

  const handleCopyAddress = () => {
    if (realtimeData?.address) {
      navigator.clipboard.writeText(realtimeData.address);
      toast({
        title: "Address Copied",
        description: "Wallet address copied to clipboard",
      });
    }
  };

  const formatAddress = (address: string) => {
    if (showFullAddress) {
      return address;
    }
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="space-y-6">
      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Wifi className="w-5 h-5" />
            Real-Time Data Test
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Test Wallet Selection */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold">Test Wallets</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(TEST_WALLETS).map(([key, wallet]) => (
                <div
                  key={key}
                  onClick={() => setSelectedWallet(key)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedWallet === key
                      ? 'border-[#E66B2D] bg-[rgba(230,107,45,0.1)]'
                      : 'border-[rgba(230,107,45,0.2)] hover:border-[rgba(230,107,45,0.4)]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h5 className={`font-semibold ${
                        selectedWallet === key ? 'text-white' : 'text-[#B3B3B3]'
                      }`}>
                        {wallet.displayName}
                      </h5>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          selectedWallet === key 
                            ? 'border-[#E66B2D] text-[#E66B2D]' 
                            : 'border-[rgba(230,107,45,0.3)] text-[#B3B3B3]'
                        }`}
                      >
                        {wallet.network}
                      </Badge>
                    </div>
                    <p className={`text-sm ${
                      selectedWallet === key ? 'text-white' : 'text-[#B3B3B3]'
                    }`}>
                      {wallet.name}
                    </p>
                    <p className="text-xs text-[#666]">
                      {wallet.description}
                    </p>
                    <p className="text-xs font-mono text-[#666]">
                      {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Wallet Info */}
          <div className="bg-[rgba(25,25,25,0.3)] rounded-lg p-4 border border-[rgba(230,107,45,0.2)]">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="text-white font-semibold">
                  {TEST_WALLETS[selectedWallet as keyof typeof TEST_WALLETS].displayName}
                </h5>
                <p className="text-[#B3B3B3] text-sm">
                  {TEST_WALLETS[selectedWallet as keyof typeof TEST_WALLETS].name}
                </p>
                <p className="text-[#666] text-xs">
                  {TEST_WALLETS[selectedWallet as keyof typeof TEST_WALLETS].description}
                </p>
              </div>
              <Badge variant="outline" className="border-[#E66B2D] text-[#E66B2D]">
                {TEST_WALLETS[selectedWallet as keyof typeof TEST_WALLETS].network}
              </Badge>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleStartMonitoring}
              disabled={isFetching}
              className="bg-[#E66B2D] hover:bg-[#E66B2D]/80 text-white"
            >
              <Wifi className="w-4 h-4 mr-2" />
              Start Monitoring
            </Button>
            <Button
              onClick={stopMonitoring}
              variant="outline"
              className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
            >
              <WifiOff className="w-4 h-4 mr-2" />
              Stop Monitoring
            </Button>
            <Button
              onClick={refreshData}
              disabled={isFetching}
              variant="outline"
              className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          {/* Connection Status */}
          <div className="flex items-center gap-2">
            <Badge 
              variant={isConnected ? "default" : "secondary"}
              className={isConnected ? "bg-green-500" : "bg-red-500"}
            >
              {isConnected ? "Connected" : "Disconnected"}
            </Badge>
            {isFetching && (
              <Badge variant="outline" className="border-yellow-500 text-yellow-500">
                Fetching...
              </Badge>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded p-3">
              <p className="text-red-400 text-sm">Error: {error}</p>
            </div>
          )}

          {/* Real-Time Data Display */}
          {realtimeData && (
            <Card className="bg-[rgba(25,25,25,0.3)] border-[rgba(230,107,45,0.2)]">
              <CardHeader>
                <CardTitle className="text-white text-lg">Live Wallet Data</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Wallet Name */}
                <div className="flex justify-between items-center">
                  <span className="text-[#B3B3B3]">Wallet Name:</span>
                  <span className="text-white font-semibold">
                    {TEST_WALLETS[selectedWallet as keyof typeof TEST_WALLETS].name}
                  </span>
                </div>

                {/* Address */}
                <div className="flex justify-between items-center">
                  <span className="text-[#B3B3B3]">Address:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-white font-mono text-sm">
                      {formatAddress(realtimeData.address)}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowFullAddress(!showFullAddress)}
                      className="h-6 w-6 p-0 text-[#B3B3B3] hover:text-white"
                    >
                      {showFullAddress ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleCopyAddress}
                      className="h-6 w-6 p-0 text-[#B3B3B3] hover:text-white"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* Balance */}
                <div className="flex justify-between">
                  <span className="text-[#B3B3B3]">Balance:</span>
                  <span className="text-white font-semibold">
                    {realtimeData.balance} {realtimeData.symbol}
                  </span>
                </div>

                {/* Transaction Count */}
                {realtimeData.transactionCount !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-[#B3B3B3]">Transactions:</span>
                    <span className="text-white">{realtimeData.transactionCount}</span>
                  </div>
                )}

                {/* Wallet Age */}
                {realtimeData.walletAge && (
                  <div className="flex justify-between">
                    <span className="text-[#B3B3B3]">Wallet Age:</span>
                    <span className="text-white">
                      {typeof realtimeData.walletAge === 'string' 
                        ? realtimeData.walletAge
                        : realtimeData.walletAge.isNewWallet 
                          ? 'New Wallet' 
                          : `${realtimeData.walletAge.daysSinceFirstTransaction || 0} days old`
                      }
                    </span>
                  </div>
                )}

                {/* Network */}
                <div className="flex justify-between">
                  <span className="text-[#B3B3B3]">Network:</span>
                  <span className="text-white">{realtimeData.network}</span>
                </div>

                {/* Last Updated */}
                <div className="flex justify-between">
                  <span className="text-[#B3B3B3]">Last Updated:</span>
                  <span className="text-white text-xs">
                    {realtimeData.lastUpdated.toLocaleTimeString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Test Private Key */}
          <div className="bg-[rgba(25,25,25,0.3)] rounded p-4 border border-[rgba(230,107,45,0.2)]">
            <h4 className="text-white font-semibold mb-2">Test Private Key:</h4>
            <div className="space-y-2">
              <p className="text-[#B3B3B3] text-sm">
                Use this valid test private key for wallet import testing:
              </p>
              <div className="bg-[rgba(0,0,0,0.3)] rounded p-3 border border-[rgba(230,107,45,0.1)]">
                <div className="flex items-center justify-between">
                  <code className="text-[#E66B2D] text-sm font-mono break-all">
                    0xe62b685028221515fd687f10ff09afe14f190f92496219fc69ad108531ed6f7c
                  </code>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      navigator.clipboard.writeText('0xe62b685028221515fd687f10ff09afe14f190f92496219fc69ad108531ed6f7c');
                      toast({
                        title: "Private Key Copied",
                        description: "Test private key copied to clipboard",
                      });
                    }}
                    className="h-6 w-6 p-0 text-[#B3B3B3] hover:text-white ml-2"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <p className="text-[#666] text-xs">
                This is a valid 64-character private key for testing purposes.
              </p>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-[rgba(25,25,25,0.3)] rounded p-4">
            <h4 className="text-white font-semibold mb-2">Test Instructions:</h4>
            <ol className="text-[#B3B3B3] text-sm space-y-1 list-decimal list-inside">
              <li>Select a test wallet from the options above</li>
              <li>Click "Start Monitoring" to begin real-time data fetching</li>
              <li>Watch the connection status change to "Connected"</li>
              <li>View the live wallet data including balance, transactions, etc.</li>
              <li>Test the address toggle and copy functionality</li>
              <li>Click "Refresh" to manually update the data</li>
              <li>Click "Stop Monitoring" to disconnect</li>
              <li>Use the test private key above for wallet import testing</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
