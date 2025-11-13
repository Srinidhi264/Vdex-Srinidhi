/**
 * BITCOIN DEMO COMPONENT - COMPLETELY ISOLATED FROM EVM CODE
 * This component demonstrates Bitcoin functionality without affecting existing UI
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { useBitcoinWallet } from '../../hooks/bitcoin/useBitcoinWallet';
import { useBitcoinNetworkManagement } from '../../hooks/bitcoin/useBitcoinNetworkManagement';
import { BitcoinWalletData } from '../../services/bitcoin/BitcoinWalletService';

export const BitcoinDemo: React.FC = () => {
  const [mnemonic, setMnemonic] = useState('');
  const [selectedNetworkId, setSelectedNetworkId] = useState('bitcoin-testnet');
  const [address, setAddress] = useState('');
  
  const {
    wallets,
    loading,
    error,
    generateBitcoinWallet,
    fetchBitcoinBalance,
    fetchBitcoinTransactions,
    getBitcoinNetworks,
    validateBitcoinAddress,
    refreshBitcoinWallet
  } = useBitcoinWallet();

  const {
    selectedNetwork,
    availableNetworks,
    handleNetworkSwitch,
    refreshBalanceForNetwork,
    getBalanceForNetwork
  } = useBitcoinNetworkManagement();

  const bitcoinNetworks = getBitcoinNetworks();

  const handleGenerateWallet = async () => {
    if (!mnemonic.trim()) {
      alert('Please enter a mnemonic phrase');
      return;
    }

    try {
      await generateBitcoinWallet(mnemonic, selectedNetworkId);
      alert('Bitcoin wallet generated successfully!');
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const handleFetchBalance = async () => {
    if (!address.trim()) {
      alert('Please enter a Bitcoin address');
      return;
    }

    if (!validateBitcoinAddress(address)) {
      alert('Invalid Bitcoin address');
      return;
    }

    try {
      const balance = await fetchBitcoinBalance(address, selectedNetworkId);
      alert(`Balance: ${balance.balance} BTC\nUnconfirmed: ${balance.unconfirmed_balance} BTC`);
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const handleFetchTransactions = async () => {
    if (!address.trim()) {
      alert('Please enter a Bitcoin address');
      return;
    }

    try {
      const transactions = await fetchBitcoinTransactions(address, selectedNetworkId, 10);
      console.log('Bitcoin transactions:', transactions);
      alert(`Found ${transactions.length} transactions. Check console for details.`);
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="text-orange-500">₿</span>
            Bitcoin Integration Demo
            <Badge variant="outline" className="ml-auto">ISOLATED</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground">
            This component demonstrates Bitcoin functionality without affecting existing EVM code.
          </div>
          
          {error && (
            <div className="p-3 bg-red-100 border border-red-300 rounded-md text-red-700">
              Error: {error}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Wallet Generation */}
        <Card>
          <CardHeader>
            <CardTitle>Generate Bitcoin Wallet</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="mnemonic">Mnemonic Phrase</Label>
              <Input
                id="mnemonic"
                value={mnemonic}
                onChange={(e) => setMnemonic(e.target.value)}
                placeholder="Enter 12 or 24 word mnemonic phrase"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="network">Network</Label>
              <Select value={selectedNetworkId} onValueChange={setSelectedNetworkId}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select Bitcoin network" />
                </SelectTrigger>
                <SelectContent>
                  {bitcoinNetworks.map((network) => (
                    <SelectItem key={network.id} value={network.id}>
                      {network.name} ({network.symbol})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={handleGenerateWallet} 
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Generating...' : 'Generate Bitcoin Wallet'}
            </Button>
          </CardContent>
        </Card>

        {/* Balance & Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Fetch Bitcoin Data</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="address">Bitcoin Address</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter Bitcoin address"
                className="mt-1"
              />
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={handleFetchBalance} 
                disabled={loading}
                variant="outline"
                className="flex-1"
              >
                Get Balance
              </Button>
              <Button 
                onClick={handleFetchTransactions} 
                disabled={loading}
                variant="outline"
                className="flex-1"
              >
                Get Transactions
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Generated Wallets */}
      {wallets.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Bitcoin Wallets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {wallets.map((wallet: BitcoinWalletData) => (
                <div key={wallet.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{wallet.name}</h3>
                    <Badge variant="secondary">{wallet.network.symbol}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground mb-2">
                    Address: <code className="bg-gray-100 px-1 rounded">{wallet.address}</code>
                  </div>
                  <div className="text-sm mb-2">
                    Balance: <span className="font-medium">{wallet.balance.balance} {wallet.network.symbol}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Created: {new Date(wallet.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Network Management */}
      <Card>
        <CardHeader>
          <CardTitle>Bitcoin Network Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label>Available Bitcoin Networks</Label>
              <div className="mt-2 space-y-2">
                {availableNetworks.map((network) => (
                  <div key={network.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <span className="font-medium">{network.name}</span>
                      <span className="text-sm text-muted-foreground ml-2">({network.symbol})</span>
                    </div>
                    <Badge variant={network.testnet ? "secondary" : "default"}>
                      {network.testnet ? "Testnet" : "Mainnet"}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
