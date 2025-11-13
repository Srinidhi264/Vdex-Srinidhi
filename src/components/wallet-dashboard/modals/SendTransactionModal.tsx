import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Send, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  Copy 
} from 'lucide-react';
import { useSendTransaction } from '@/hooks/wallet-dashboard/useSendTransaction';
import { useBitcoinSendTransaction } from '@/hooks/wallet-dashboard/useBitcoinSendTransaction';
import { SUPPORTED_NETWORKS } from '@/wallet-generation';
import { BITCOIN_NETWORKS, isBitcoinNetwork } from '@/services/bitcoin/BitcoinNetworks';

interface SendTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallet: any;
  selectedNetwork: string;
  networkBalances: any;
  onCopyToClipboard: (text: string) => void;
  onRefreshBalances: () => Promise<void>;
}

const SendTransactionModal: React.FC<SendTransactionModalProps> = ({
  isOpen,
  onClose,
  wallet,
  selectedNetwork,
  networkBalances,
  onCopyToClipboard,
  onRefreshBalances
}) => {
  const [showAdvancedGas, setShowAdvancedGas] = useState(false);
  const [addressValidation, setAddressValidation] = useState<{isValid: boolean, message: string}>({isValid: true, message: ''});
  
  // Determine the correct network ID based on CURRENTLY SELECTED NETWORK (not wallet's original network)
  const networkId = selectedNetwork;
  
  const {
    sendData,
    setSendData,
    sendProgress,
    sendTransaction,
    resetSendData,
    getSuggestedGasPrice
  } = useSendTransaction();

  // Bitcoin send transaction hook for validation
  const bitcoinSendHook = useBitcoinSendTransaction();

  // Set the correct network when modal opens
  useEffect(() => {
    if (isOpen && selectedNetwork) {
      setSendData(prev => ({
        ...prev,
        network: selectedNetwork
      }));
    }
  }, [isOpen, selectedNetwork, setSendData]);

  // EXACT SAME FUNCTION AS ORIGINAL + Bitcoin support
  const getNetworkSymbol = (networkId: string) => {
    // Check Bitcoin networks first
    if (isBitcoinNetwork(networkId)) {
      const bitcoinNetwork = BITCOIN_NETWORKS.find(n => n.id === networkId);
      return bitcoinNetwork ? bitcoinNetwork.symbol : 'BTC';
    }
    
    // Check EVM networks
    const network = SUPPORTED_NETWORKS.find(n => n.id === networkId);
    return network ? network.symbol : 'ETH';
  };

  // EXACT SAME FUNCTION AS ORIGINAL
  const formatCrypto = (amount: number | string, symbol: string) => {
    // Convert to number and format properly
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    
    // Handle very small amounts and formatting
    if (numAmount === 0) return `0.0 ${symbol}`;
    if (numAmount < 0.0001) return `<0.0001 ${symbol}`;
    
    return `${numAmount.toLocaleString(undefined, { 
      maximumFractionDigits: 4,
      minimumFractionDigits: 0
    })} ${symbol}`;
  };

  const handleSendTransaction = async () => {
    await sendTransaction(wallet);
  };

  const handleClose = () => {
    resetSendData();
    onClose();
  };

  return (
    // EXACT SAME JSX AS ORIGINAL (lines 1903-2167)
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-[#0D0D0D] border border-[rgba(230,107,45,0.2)] text-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="w-5 h-5 text-[#E66B2D]" />
            Send Transaction
          </DialogTitle>
        </DialogHeader>
        
        {!sendProgress.isSending ? (
          // Normal send form
          <div className="space-y-4">
            <div>
              <Label htmlFor="to-address" className="text-white">To Address</Label>
              <Input
                id="to-address"
                value={sendData.to}
                onChange={(e) => {
                  const address = e.target.value;
                  setSendData(prev => ({ ...prev, to: address }));
                  
                  // Real-time address validation based on CURRENTLY SELECTED NETWORK
                  if (address.trim() && isBitcoinNetwork(selectedNetwork)) {
                    console.log('🔍 Bitcoin address validation debug:', {
                      address,
                      selectedNetwork,
                      networkId,
                      walletNetwork: wallet?.network,
                      walletAddress: wallet?.wallet_address,
                      isBitcoinNetwork: isBitcoinNetwork(selectedNetwork)
                    });
                    const isValid = bitcoinSendHook.validateBitcoinAddress(address, selectedNetwork);
                    console.log('🔍 Validation result:', isValid);
                    setAddressValidation({
                      isValid,
                      message: isValid ? '' : 'Invalid Bitcoin address'
                    });
                  } else {
                    console.log('🔍 Not a Bitcoin network or empty address:', {
                      address,
                      selectedNetwork,
                      networkId,
                      walletNetwork: wallet?.network,
                      isBitcoinNetwork: isBitcoinNetwork(selectedNetwork)
                    });
                    setAddressValidation({isValid: true, message: ''});
                  }
                }}
                placeholder={isBitcoinNetwork(selectedNetwork) ? "tb1q..." : "0x..."}
                className={`mt-2 bg-[rgba(25,25,25,0.5)] border text-white ${
                  sendData.to && isBitcoinNetwork(selectedNetwork) 
                    ? addressValidation.isValid
                      ? 'border-green-500' 
                      : 'border-red-500'
                    : 'border-[rgba(230,107,45,0.2)]'
                }`}
              />
              <div className="text-xs mt-1">
                {isBitcoinNetwork(selectedNetwork) ? (
                  <span className={addressValidation.isValid ? 'text-[#B3B3B3]' : 'text-red-400'}>
                    {addressValidation.message || `Enter a Bitcoin ${selectedNetwork === 'bitcoin-mainnet' ? 'mainnet' : 'testnet'} address`}
                  </span>
                ) : (
                  <span className="text-[#B3B3B3]">Enter an Ethereum-compatible address (0x...)</span>
                )}
              </div>
            </div>
            
            <div>
              <Label htmlFor="amount" className="text-white">Amount ({getNetworkSymbol(selectedNetwork)})</Label>
              <Input
                id="amount"
                type="number"
                step="0.00000001"
                value={sendData.amount}
                onChange={(e) => {
                  const amount = e.target.value;
                  setSendData(prev => ({ ...prev, amount }));
                }}
                placeholder="0.0"
                className={`mt-2 bg-[rgba(25,25,25,0.5)] border text-white ${
                  sendData.amount && wallet ? (() => {
                    const cacheKey = `${wallet.id}-${selectedNetwork}`;
                    const networkBalance = networkBalances[cacheKey];
                    if (networkBalance && !networkBalance.isLoading) {
                      const availableBalance = networkBalance.balance || 0;
                      const enteredAmount = parseFloat(sendData.amount);
                      return enteredAmount > availableBalance ? 'border-red-500' : 'border-green-500';
                    }
                    return 'border-[rgba(230,107,45,0.2)]';
                  })() : 'border-[rgba(230,107,45,0.2)]'
                }`}
              />
              <div className="text-xs mt-1">
                <div className="text-[#B3B3B3]">
                  Available: {wallet ? (() => {
                    const cacheKey = `${wallet.id}-${selectedNetwork}`;
                    const networkBalance = networkBalances[cacheKey];
                    if (networkBalance && !networkBalance.isLoading) {
                      return formatCrypto(networkBalance.balance || 0, getNetworkSymbol(selectedNetwork));
                    } else {
                      return 'Loading...';
                    }
                  })() : '0.0'}
                </div>
                {sendData.amount && wallet && (() => {
                  const cacheKey = `${wallet.id}-${selectedNetwork}`;
                  const networkBalance = networkBalances[cacheKey];
                  if (networkBalance && !networkBalance.isLoading) {
                    const availableBalance = networkBalance.balance || 0;
                    const enteredAmount = parseFloat(sendData.amount);
                    if (enteredAmount > availableBalance) {
                      return <div className="text-red-400 mt-1">Insufficient funds</div>;
                    }
                  }
                  return null;
                })()}
              </div>
            </div>
            
            {/* Network is auto-detected from selected wallet - no manual selection needed like MetaMask */}
            <div className="bg-[rgba(25,25,25,0.3)] p-3 rounded-lg border border-[rgba(230,107,45,0.2)]">
              <div className="flex items-center justify-between">
                <span className="text-[#B3B3B3] text-sm">Network:</span>
                <span className="text-white font-medium capitalize">
                  {selectedNetwork} ({getNetworkSymbol(selectedNetwork)})
                </span>
              </div>
            </div>
              
            {/* Gas Settings - Only show for EVM networks */}
            {!isBitcoinNetwork(selectedNetwork) && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-white">Gas Settings</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAdvancedGas(!showAdvancedGas)}
                    className="text-[#B3B3B3] hover:text-white text-xs"
                  >
                    {showAdvancedGas ? 'Hide Advanced' : 'Show Advanced'}
                  </Button>
                </div>
              
              {/* Gas Speed Selection */}
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant={sendData.gasSpeed === 'slow' ? 'default' : 'outline'}
                  onClick={() => setSendData(prev => ({ 
                    ...prev, 
                    gasSpeed: 'slow',
                    gasPrice: getSuggestedGasPrice('slow', sendData.network),
                    token: 'native'
                  }))}
                  className={`${sendData.gasSpeed === 'slow' ? 'bg-[#E66B2D] text-white' : 'border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white'}`}
                >
                  Slow
                </Button>
                <Button
                  type="button"
                  variant={sendData.gasSpeed === 'medium' ? 'default' : 'outline'}
                  onClick={() => setSendData(prev => ({ 
                    ...prev, 
                    gasSpeed: 'medium',
                    gasPrice: getSuggestedGasPrice('medium', sendData.network),
                    token: 'native'
                  }))}
                  className={`${sendData.gasSpeed === 'medium' ? 'bg-[#E66B2D] text-white' : 'border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white'}`}
                >
                  Medium
                </Button>
                <Button
                  type="button"
                  variant={sendData.gasSpeed === 'fast' ? 'default' : 'outline'}
                  onClick={() => setSendData(prev => ({ 
                    ...prev, 
                    gasSpeed: 'fast',
                    gasPrice: getSuggestedGasPrice('fast', sendData.network),
                    token: 'native'
                  }))}
                  className={`${sendData.gasSpeed === 'fast' ? 'bg-[#E66B2D] text-white' : 'border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white'}`}
                >
                  Fast
                </Button>
              </div>
              
              {/* Advanced Gas Settings - Collapsible */}
              {showAdvancedGas && (
                <>
                  {/* Gas Price and Limit */}
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[rgba(230,107,45,0.1)]">
                    <div>
                      <Label htmlFor="gas-price" className="text-white text-sm">Gas Price (Gwei)</Label>
                      <Input
                        id="gas-price"
                        value={sendData.gasPrice}
                        onChange={(e) => setSendData(prev => ({ ...prev, gasPrice: e.target.value }))}
                        placeholder="Auto"
                        className="mt-1 bg-[rgba(25,25,25,0.5)] border border-[rgba(230,107,45,0.2)] text-white text-sm"
                      />
                    </div>
                    <div>
                      <Label htmlFor="gas-limit" className="text-white text-sm">Gas Limit</Label>
                      <Input
                        id="gas-limit"
                        value={sendData.gasLimit}
                        onChange={(e) => setSendData(prev => ({ ...prev, gasLimit: e.target.value }))}
                        placeholder="21000"
                        className="mt-1 bg-[rgba(25,25,25,0.5)] border border-[rgba(230,107,45,0.2)] text-white text-sm"
                      />
                    </div>
                  </div>
                </>
              )}
              
              {/* Estimated Fee Display - Always Visible */}
              <div className="p-3 bg-[rgba(25,25,25,0.3)] rounded-lg border border-[rgba(230,107,45,0.2)]">
                <div className="flex justify-between text-sm">
                  <span className="text-[#B3B3B3]">Estimated Fee:</span>
                  <span className="text-white">
                    {sendData.amount && sendData.gasPrice && sendData.gasLimit 
                      ? `${((parseFloat(sendData.gasPrice) * parseInt(sendData.gasLimit)) / 1e9).toFixed(6)} ${getNetworkSymbol(sendData.network)}`
                      : 'Calculating...'
                    }
                  </span>
                </div>
                <div className="text-xs text-[#B3B3B3] mt-1">
                  Based on {sendData.gasSpeed} gas speed
                </div>
              </div>
            </div>
            )}
            
            {/* Bitcoin Fee Settings - Only show for Bitcoin networks */}
            {isBitcoinNetwork(selectedNetwork) && (
              <div className="space-y-3">
                <Label className="text-white">Transaction Fee</Label>
                
                {/* Fee Rate Selection */}
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    type="button"
                    variant={sendData.gasSpeed === 'slow' ? 'default' : 'outline'}
                    onClick={() => setSendData(prev => ({ 
                      ...prev, 
                      gasSpeed: 'slow',
                      gasPrice: '20', // This will be used as feeRate for Bitcoin
                      token: 'native'
                    }))}
                    className={`${sendData.gasSpeed === 'slow' ? 'bg-[#E66B2D] text-white' : 'border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white'}`}
                  >
                    Slow (~20 sat/vB)
                  </Button>
                  <Button
                    type="button"
                    variant={sendData.gasSpeed === 'medium' ? 'default' : 'outline'}
                    onClick={() => setSendData(prev => ({ 
                      ...prev, 
                      gasSpeed: 'medium',
                      gasPrice: '50', // This will be used as feeRate for Bitcoin
                      token: 'native'
                    }))}
                    className={`${sendData.gasSpeed === 'medium' ? 'bg-[#E66B2D] text-white' : 'border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white'}`}
                  >
                    Medium (~50 sat/vB)
                  </Button>
                  <Button
                    type="button"
                    variant={sendData.gasSpeed === 'fast' ? 'default' : 'outline'}
                    onClick={() => setSendData(prev => ({ 
                      ...prev, 
                      gasSpeed: 'fast',
                      gasPrice: '100', // This will be used as feeRate for Bitcoin
                      token: 'native'
                    }))}
                    className={`${sendData.gasSpeed === 'fast' ? 'bg-[#E66B2D] text-white' : 'border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white'}`}
                  >
                    Fast (~100 sat/vB)
                  </Button>
                </div>

                {/* Custom Fee Rate Input */}
                <div className="pt-2 border-t border-[rgba(230,107,45,0.1)]">
                  <Label htmlFor="bitcoin-fee-rate" className="text-white text-sm">Custom Fee Rate (sat/vB)</Label>
                  <Input
                    id="bitcoin-fee-rate"
                    value={sendData.gasPrice}
                    onChange={(e) => setSendData(prev => ({ ...prev, gasPrice: e.target.value }))}
                    placeholder="50"
                    className="mt-1 bg-[rgba(25,25,25,0.5)] border border-[rgba(230,107,45,0.2)] text-white text-sm"
                  />
                </div>
                
                <div className="p-3 bg-[rgba(25,25,25,0.3)] rounded-lg border border-[rgba(230,107,45,0.2)]">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#B3B3B3]">Estimated Fee:</span>
                    <span className="text-white">
                      {sendData.amount && sendData.gasPrice 
                        ? `~${(parseFloat(sendData.gasPrice) * 0.00025).toFixed(8)} BTC`
                        : 'Calculating...'
                      }
                    </span>
                  </div>
                  <div className="text-xs text-[#B3B3B3] mt-1">
                    Fee rate: {sendData.gasPrice || '10'} sat/vB • Estimated size: ~250 vB
                  </div>
                </div>
              </div>
            )}
            
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={handleClose}
                className="flex-1 border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSendTransaction}
                disabled={
                  !sendData.to || 
                  !sendData.amount || 
                  parseFloat(sendData.amount) <= 0 ||
                  (isBitcoinNetwork(selectedNetwork) && !addressValidation.isValid) ||
                  (wallet && sendData.amount && (() => {
                    const cacheKey = `${wallet.id}-${selectedNetwork}`;
                    const networkBalance = networkBalances[cacheKey];
                    if (networkBalance && !networkBalance.isLoading) {
                      const availableBalance = networkBalance.balance || 0;
                      const enteredAmount = parseFloat(sendData.amount);
                      return enteredAmount > availableBalance;
                    }
                    return false;
                  })())
                }
                className="flex-1 bg-[#E66B2D] hover:bg-[#FF7F3E] text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send Transaction
              </Button>
            </div>
          </div>
        ) : (
          // Transaction progress view - UNIFIED UI FOR ALL NETWORKS
          <div className="space-y-6 text-center">
            <div className="p-6 bg-[rgba(25,25,25,0.3)] rounded-lg border border-[rgba(230,107,45,0.2)]">
              {/* Status Icon - UNIFIED FOR ALL NETWORKS */}
              <div className="mb-4">
                {(() => {
                  // Map Bitcoin progress to standard EVM status for consistent UI
                  const currentStatus = isBitcoinNetwork(selectedNetwork) 
                    ? (() => {
                        const bitcoinStep = bitcoinSendHook.sendProgress.step;
                        switch (bitcoinStep) {
                          case 'validating':
                          case 'fetching_utxos':
                          case 'creating_tx':
                          case 'signing':
                            return 'pending';
                          case 'broadcasting':
                            return 'submitted';
                          case 'confirmed':
                            return 'confirmed';
                          case 'error':
                            return 'failed';
                          default:
                            return 'pending';
                        }
                      })()
                    : sendProgress.status;

                  switch (currentStatus) {
                    case 'pending':
                      return (
                        <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto">
                          <RefreshCw className="w-8 h-8 text-blue-400 animate-spin" />
                        </div>
                      );
                    case 'submitted':
                      return (
                        <div className="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto">
                          <Send className="w-8 h-8 text-yellow-400" />
                        </div>
                      );
                    case 'confirmed':
                      return (
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                          <CheckCircle className="w-8 h-8 text-green-400" />
                        </div>
                      );
                    case 'failed':
                      return (
                        <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto">
                          <XCircle className="w-8 h-8 text-red-400" />
                        </div>
                      );
                    default:
                      return (
                        <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto">
                          <RefreshCw className="w-8 h-8 text-blue-400 animate-spin" />
                        </div>
                      );
                  }
                })()}
              </div>
              
              {/* Status Message - UNIFIED FOR ALL NETWORKS */}
              <h3 className="text-xl font-semibold text-white mb-2">
                {(() => {
                  const currentStatus = isBitcoinNetwork(selectedNetwork) 
                    ? (() => {
                        const bitcoinStep = bitcoinSendHook.sendProgress.step;
                        switch (bitcoinStep) {
                          case 'validating':
                          case 'fetching_utxos':
                          case 'creating_tx':
                          case 'signing':
                            return 'Preparing Transaction...';
                          case 'broadcasting':
                            return 'Transaction Submitted!';
                          case 'confirmed':
                            return 'Transaction Confirmed!';
                          case 'error':
                            return 'Transaction Failed';
                          default:
                            return 'Preparing Transaction...';
                        }
                      })()
                    : (() => {
                        switch (sendProgress.status) {
                          case 'pending':
                            return 'Preparing Transaction...';
                          case 'submitted':
                            return 'Transaction Submitted!';
                          case 'confirmed':
                            return 'Transaction Confirmed!';
                          case 'failed':
                            return 'Transaction Failed';
                          default:
                            return 'Preparing Transaction...';
                        }
                      })();
                  
                  return currentStatus;
                })()}
              </h3>
              
              {/* Status Message - UNIFIED FOR ALL NETWORKS */}
              <p className="text-[#B3B3B3] mb-4">
                {isBitcoinNetwork(selectedNetwork) 
                  ? bitcoinSendHook.sendProgress.message 
                  : sendProgress.message
                }
              </p>

              {/* Transaction Details - UNIFIED FOR ALL NETWORKS */}
              {(() => {
                const currentStatus = isBitcoinNetwork(selectedNetwork) 
                  ? (bitcoinSendHook.sendProgress.step === 'confirmed' ? 'confirmed' : 'pending')
                  : sendProgress.status;

                if (currentStatus === 'confirmed') {
                  return (
                    <div className="bg-[rgba(25,25,25,0.5)] p-3 rounded-lg border border-[rgba(230,107,45,0.2)] mb-4">
                      <div className="text-sm space-y-2">
                        <div className="flex justify-between">
                          <span className="text-[#B3B3B3]">Amount Sent:</span>
                          <span className="text-white">
                            {sendData.amount} {getNetworkSymbol(selectedNetwork)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#B3B3B3]">Recipient:</span>
                          <span className="text-white font-mono text-xs">
                            {sendData.to.slice(0, 10)}...{sendData.to.slice(-10)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#B3B3B3]">
                            {isBitcoinNetwork(selectedNetwork) ? 'Fee Rate:' : 'Gas Price:'}
                          </span>
                          <span className="text-white">
                            {isBitcoinNetwork(selectedNetwork) 
                              ? `${sendData.gasPrice} sat/vB`
                              : `${sendData.gasPrice} Gwei`
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              })()}
              
              {/* Transaction Hash - UNIFIED FOR ALL NETWORKS */}
              {(() => {
                const txHash = isBitcoinNetwork(selectedNetwork) 
                  ? bitcoinSendHook.sendProgress.txHash 
                  : sendProgress.hash;
                
                if (txHash) {
                  return (
                    <div className="bg-[rgba(25,25,25,0.5)] p-3 rounded-lg border border-[rgba(230,107,45,0.2)]">
                      <p className="text-[#B3B3B3] text-sm mb-1">Transaction Hash:</p>
                      <p className="text-white font-mono text-sm break-all">
                        {txHash}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onCopyToClipboard(txHash)}
                        className="mt-2 text-[#E66B2D] hover:text-white hover:bg-[rgba(230,107,45,0.1)]"
                      >
                        <Copy className="w-4 h-4 mr-1" />
                        Copy Hash
                      </Button>
                    </div>
                  );
                }
                return null;
              })()}
              
              {/* Action Buttons - UNIFIED FOR ALL NETWORKS */}
              <div className="flex gap-3 mt-6">
                {(() => {
                  const isFailed = isBitcoinNetwork(selectedNetwork) 
                    ? bitcoinSendHook.sendProgress.step === 'error'
                    : sendProgress.status === 'failed';
                  
                  if (isFailed) {
                    return (
                      <Button
                        variant="outline"
                        onClick={() => {
                          resetSendData();
                        }}
                        className="flex-1 border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
                      >
                        Try Again
                      </Button>
                    );
                  }
                  return null;
                })()}
                <Button
                  variant="outline"
                  onClick={handleClose}
                  className="flex-1 border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default SendTransactionModal;







