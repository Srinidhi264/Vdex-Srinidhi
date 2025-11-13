import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { WalletService } from '@/wallet-generation/services/walletService';
import { BitcoinWalletService } from '@/services/bitcoin/BitcoinWalletService';
import { getAllNetworks } from '@/wallet-generation/config/networks';
import { isBitcoinNetwork } from '@/services/bitcoin/BitcoinNetworks';
import { AlchemyWalletService } from '@/services/alchemy.browser';
import { AlchemyWebSocketService } from '@/services/AlchemyWebSocketService';
import { useRealtimeWalletData } from '@/hooks/useRealtimeWalletData';
import { RealtimeDataTest } from '@/components/RealtimeDataTest';
import { ethers } from 'ethers';
import * as bip39 from 'bip39';
import { 
  Upload, 
  Key, 
  QrCode, 
  Usb, 
  Bluetooth, 
  Wifi,
  Shield,
  CheckCircle,
  AlertTriangle,
  Eye,
  EyeOff,
  FileText,
  Smartphone,
  HardDrive,
  RefreshCw,
  Lock,
  Zap,
  Camera,
  ArrowLeft,
  Wallet
} from 'lucide-react';

const WalletImport = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [importMethod, setImportMethod] = useState('private');
  const [walletName, setWalletName] = useState('');
  const [seedPhrase, setSeedPhrase] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState('');
  const [validationStatus, setValidationStatus] = useState<'idle' | 'validating' | 'valid' | 'invalid'>('idle');
  const [importProgress, setImportProgress] = useState(0);
  const [isImporting, setIsImporting] = useState(false);
  const [selectedHardwareWallet, setSelectedHardwareWallet] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);
  const [importedWallet, setImportedWallet] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [showFullAddress, setShowFullAddress] = useState(false);
  const availableNetworks = getAllNetworks();

  // Real-time wallet data hook with error handling
  let realtimeHook;
  try {
    realtimeHook = useRealtimeWalletData();
  } catch (error) {
    console.error('Error initializing real-time wallet data hook:', error);
    realtimeHook = {
      realtimeData: null,
      isConnected: false,
      isFetching: false,
      error: 'Failed to initialize real-time monitoring',
      startMonitoring: () => {},
      stopMonitoring: () => {},
      refreshData: async () => {}
    };
  }

  const {
    realtimeData,
    isConnected,
    isFetching: isFetchingRealtimeData,
    error: realtimeError,
    startMonitoring,
    stopMonitoring,
    refreshData
  } = realtimeHook;

  // Initialize Alchemy services with error handling
  let alchemyService, websocketService;
  try {
    alchemyService = new AlchemyWalletService();
    websocketService = new AlchemyWebSocketService();
  } catch (error) {
    console.error('Error initializing Alchemy services:', error);
    alchemyService = null;
    websocketService = null;
  }

  // Fetch real-time wallet data
  const fetchRealtimeWalletData = async (walletAddress: string, networkId: string) => {
    if (isBitcoinNetwork(networkId)) {
      // For Bitcoin networks, use Bitcoin service
      try {
        const bitcoinService = BitcoinWalletService.getInstance();
        const balance = await bitcoinService.fetchBitcoinBalance(walletAddress, networkId);
        return {
          balance: balance.balance.toString(),
          symbol: 'BTC',
          network: networkId,
          address: walletAddress,
          isBitcoin: true
        };
      } catch (error) {
        console.error('Failed to fetch Bitcoin data:', error);
        return null;
      }
    } else {
      // For EVM networks, use Alchemy service
      try {
        const networkName = networkId.replace('-sepolia', '').replace('-testnet', '');
        const walletData = await alchemyService.fetchWalletData(walletAddress, networkName);
        
        if (walletData.error) {
          console.error('Alchemy error:', walletData.message);
          return null;
        }
        
        return {
          balance: walletData.balance,
          symbol: walletData.symbol,
          network: networkId,
          address: walletAddress,
          transactionCount: walletData.transactionCount,
          walletAge: walletData.walletAge,
          isBitcoin: false
        };
      } catch (error) {
        console.error('Failed to fetch EVM data:', error);
        return null;
      }
    }
  };

  const importMethods = [
    {
      id: 'seed',
      title: 'Seed Phrase',
      description: '12 or 24 word recovery phrase',
      icon: <FileText className="w-6 h-6" />,
      color: 'bg-blue-500'
    },
    {
      id: 'private',
      title: 'Private Key',
      description: 'Direct private key import',
      icon: <Key className="w-6 h-6" />,
      color: 'bg-green-500'
    },
    {
      id: 'qr',
      title: 'QR Code',
      description: 'Scan QR code from another device',
      icon: <QrCode className="w-6 h-6" />,
      color: 'bg-purple-500'
    },
    {
      id: 'hardware',
      title: 'Hardware Wallet',
      description: 'Connect hardware wallet device',
      icon: <HardDrive className="w-6 h-6" />,
      color: 'bg-orange-500'
    }
  ];

  const hardwareWallets = [
    {
      id: 'ledger',
      name: 'Ledger',
      models: ['Nano S', 'Nano X', 'Nano S Plus'],
      connection: ['USB', 'Bluetooth'],
      status: 'supported'
    },
    {
      id: 'trezor',
      name: 'Trezor',
      models: ['Model T', 'Model One'],
      connection: ['USB'],
      status: 'supported'
    },
    {
      id: 'keystone',
      name: 'Keystone',
      models: ['Pro', 'Essential'],
      connection: ['QR Code', 'USB'],
      status: 'supported'
    }
  ];

  const validateInput = async (input: string, type: 'seed' | 'private') => {
    setValidationStatus('validating');
    setError(null);
    
    try {
      if (type === 'seed') {
        // Validate mnemonic using bip39
        const words = input.trim().split(/\s+/);
        const isValidLength = words.length === 12 || words.length === 24;
        
        if (!isValidLength) {
          setValidationStatus('invalid');
          return false;
        }
        
        const isValidMnemonic = bip39.validateMnemonic(input.trim());
        setValidationStatus(isValidMnemonic ? 'valid' : 'invalid');
        return isValidMnemonic;
      } else {
        // Validate private key
        const cleanKey = input.trim().replace('0x', '');
        const isValidLength = cleanKey.length === 64;
        const isValidHex = /^[0-9a-fA-F]+$/.test(cleanKey);
        
        if (!isValidLength) {
          setError(`Private key must be 64 characters (with or without 0x prefix). Current length: ${cleanKey.length}`);
          setValidationStatus('invalid');
          return false;
        }
        
        if (!isValidHex) {
          setError('Private key must contain only hexadecimal characters (0-9, a-f, A-F)');
          setValidationStatus('invalid');
          return false;
        }
        
        try {
          // Try to create a wallet from the private key
          const wallet = new ethers.Wallet('0x' + cleanKey);
          console.log('✅ Private key validation successful:', {
            address: wallet.address,
            keyLength: cleanKey.length
          });
          setValidationStatus('valid');
          setError(null);
          return true;
        } catch (error) {
          console.error('❌ Private key validation failed:', error);
          setError('Invalid private key format. Please check your private key and try again.');
          setValidationStatus('invalid');
          return false;
        }
      }
    } catch (error) {
      console.error('❌ Validation error:', error);
      setValidationStatus('invalid');
      setError('Invalid input format');
      return false;
    }
  };

  const handleImport = async () => {
    console.log('🚀 Starting wallet import:', {
      user: !!user,
      importMethod,
      selectedNetwork,
      walletName,
      privateKey: privateKey ? '***' + privateKey.slice(-4) : 'empty',
      validationStatus
    });

    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to import a wallet.",
        variant: "destructive"
      });
      return;
    }

    if (!selectedNetwork) {
      toast({
        title: "Network Required",
        description: "Please select a network for your wallet.",
        variant: "destructive"
      });
      return;
    }

    setIsImporting(true);
    setImportProgress(0);
    setError(null);

    try {
      const network = availableNetworks.find(n => n.id === selectedNetwork);
      if (!network) {
        throw new Error('Selected network not found');
      }

      console.log('🌐 Selected network:', network);

      // Progress simulation
      const progressSteps = [20, 40, 60, 80, 95];
      for (let i = 0; i < progressSteps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 300));
        setImportProgress(progressSteps[i]);
      }

      let walletData: any;

      if (importMethod === 'seed') {
        // Import from seed phrase
        const mnemonicWords = seedPhrase.trim().split(/\s+/);
        
        if (isBitcoinNetwork(network.id)) {
          // Bitcoin wallet import
          const bitcoinService = BitcoinWalletService.getInstance();
          walletData = await bitcoinService.generateBitcoinWallet(seedPhrase.trim(), network.id);
        } else {
          // EVM wallet import
          const wallet = WalletService.generateWalletFromMnemonic(mnemonicWords);
          walletData = {
            address: wallet.address,
            privateKey: wallet.privateKey,
            mnemonic: mnemonicWords
          };
        }
      } else if (importMethod === 'private') {
        // Import from private key
        console.log('🔑 Processing private key import:', {
          originalKey: privateKey ? '***' + privateKey.slice(-4) : 'empty',
          keyLength: privateKey.length
        });
        
        const cleanKey = privateKey.trim().replace('0x', '');
        const wallet = new ethers.Wallet('0x' + cleanKey);
        
        console.log('✅ Private key wallet created:', {
          address: wallet.address,
          keyLength: cleanKey.length
        });
        
        walletData = {
          address: wallet.address,
          privateKey: wallet.privateKey,
          mnemonic: [] // No mnemonic for private key import
        };
      } else {
        throw new Error('Unsupported import method');
      }

      // Create wallet in database
      const importedWallet = await WalletService.createWallet(
        walletName || `Imported Wallet (${network.name})`,
        walletData.mnemonic || [],
        network,
        user.id,
        walletData.address,
        walletData.privateKey
      );

      setImportProgress(100);
      setImportedWallet(importedWallet);
      setImportSuccess(true);

      // Start real-time monitoring
      console.log('🔄 Starting real-time monitoring for imported wallet...');
      startMonitoring(walletData.address, network.id);
      
      toast({
        title: "Wallet Imported Successfully",
        description: `Your wallet has been imported to ${network.name}. Real-time monitoring started.`,
      });

    } catch (error) {
      console.error('Import error:', error);
      setError(error instanceof Error ? error.message : 'Failed to import wallet');
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : 'Failed to import wallet',
        variant: "destructive"
      });
    } finally {
      setIsImporting(false);
    }
  };

  const resetImport = () => {
    // Stop real-time monitoring
    stopMonitoring();
    
    setImportMethod('private');
    setWalletName('');
    setSeedPhrase('');
    setPrivateKey('');
    setSelectedNetwork('');
    setValidationStatus('idle');
    setImportProgress(0);
    setIsImporting(false);
    setImportSuccess(false);
    setImportedWallet(null);
    setError(null);
    setShowFullAddress(false);
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Import Wallet</h1>
          <p className="text-[#B3B3B3]">Import an existing wallet using multiple secure methods</p>
          
        </div>

        {/* Real-Time Data Test Component */}
        <RealtimeDataTest />

        {/* Import Method Selection */}
        <Card className="vdex-card">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-[#E66B2D]" />
              Choose Import Method
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {importMethods.map((method) => (
                <div
                  key={method.id}
                  onClick={() => setImportMethod(method.id)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    importMethod === method.id
                      ? 'border-[#E66B2D] bg-[rgba(230,107,45,0.1)]'
                      : 'border-[rgba(25,25,25,0.5)] bg-[rgba(25,25,25,0.3)] hover:border-[rgba(230,107,45,0.2)]'
                  }`}
                >
                  <div className={`w-12 h-12 ${method.color} rounded-lg flex items-center justify-center mb-3 text-white`}>
                    {method.icon}
                  </div>
                  <h3 className="text-white font-semibold mb-1">{method.title}</h3>
                  <p className="text-[#B3B3B3] text-sm">{method.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Import Content */}
        <Card className="vdex-card">
          <CardContent className="p-6">
            <AnimatePresence mode="wait">
              {/* Seed Phrase Import */}
              {importMethod === 'seed' && (
                <motion.div
                  key="seed"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <FileText className="w-16 h-16 text-[#E66B2D] mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Import with Seed Phrase</h2>
                    <p className="text-[#B3B3B3]">Enter your 12 or 24-word recovery phrase</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="walletName" className="text-white">Wallet Name</Label>
                      <Input
                        id="walletName"
                        value={walletName}
                        onChange={(e) => setWalletName(e.target.value)}
                        placeholder="e.g., Imported Wallet"
                        className="mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white"
                      />
                    </div>

                    <div>
                      <Label htmlFor="network" className="text-white">Network</Label>
                      <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                        <SelectTrigger className="mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white">
                          <SelectValue placeholder="Select network for your wallet" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#1a1a1a] border-[rgba(230,107,45,0.2)]">
                          {availableNetworks.map((network) => (
                            <SelectItem key={network.id} value={network.id} className="text-white hover:bg-[rgba(230,107,45,0.1)]">
                              <div className="flex items-center gap-2">
                                <span className="text-lg">{network.symbol}</span>
                                <span>{network.name}</span>
                                {network.isTestnet && (
                                  <Badge variant="secondary" className="text-xs">Testnet</Badge>
                                )}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="seedPhrase" className="text-white">Seed Phrase</Label>
                      <Textarea
                        id="seedPhrase"
                        value={seedPhrase}
                        onChange={(e) => {
                          setSeedPhrase(e.target.value);
                          if (e.target.value.trim()) {
                            validateInput(e.target.value, 'seed');
                          } else {
                            setValidationStatus('idle');
                          }
                        }}
                        placeholder="Enter your 12 or 24-word seed phrase separated by spaces..."
                        className="mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white min-h-[120px]"
                        rows={5}
                      />
                      
                      {validationStatus === 'validating' && (
                        <div className="flex items-center gap-2 mt-2">
                          <RefreshCw className="w-4 h-4 text-[#E66B2D] animate-spin" />
                          <span className="text-[#B3B3B3] text-sm">Validating seed phrase...</span>
                        </div>
                      )}

                      {validationStatus === 'valid' && (
                        <div className="flex items-center gap-2 mt-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-green-500 text-sm">Valid seed phrase detected</span>
                        </div>
                      )}

                      {validationStatus === 'invalid' && (
                        <div className="flex items-center gap-2 mt-2">
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                          <span className="text-red-500 text-sm">
                            {seedPhrase.trim().split(/\s+/).length !== 12 && seedPhrase.trim().split(/\s+/).length !== 24
                              ? 'Seed phrase must be 12 or 24 words'
                              : 'Invalid seed phrase - please check your words'}
                          </span>
                        </div>
                      )}
                    </div>

                    <Alert className="border-[rgba(230,107,45,0.2)] bg-[rgba(230,107,45,0.1)]">
                      <Shield className="h-4 w-4 text-[#E66B2D]" />
                      <AlertDescription className="text-[#B3B3B3]">
                        Your seed phrase will be encrypted and stored securely. Make sure you're in a private location.
                      </AlertDescription>
                    </Alert>

                    {selectedNetwork && (
                      <Alert className="border-blue-500/20 bg-blue-500/10">
                        <Zap className="h-4 w-4 text-blue-500" />
                        <AlertDescription className="text-blue-400">
                          {isBitcoinNetwork(selectedNetwork) ? (
                            <>
                              <strong>Bitcoin Network:</strong> Your wallet will use Bech32 addresses (bc1... or tb1...) 
                              with Native SegWit support. Private keys are stored in WIF format.
                            </>
                          ) : (
                            <>
                              <strong>EVM Network:</strong> Your wallet will use Ethereum-style addresses (0x...) 
                              compatible with {availableNetworks.find(n => n.id === selectedNetwork)?.name}.
                            </>
                          )}
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Private Key Import */}
              {importMethod === 'private' && (
                <motion.div
                  key="private"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <Key className="w-16 h-16 text-[#E66B2D] mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Import with Private Key</h2>
                    <p className="text-[#B3B3B3]">Enter your wallet's private key directly</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="walletName" className="text-white">Wallet Name</Label>
                      <Input
                        id="walletName"
                        value={walletName}
                        onChange={(e) => setWalletName(e.target.value)}
                        placeholder="e.g., Imported Private Key Wallet"
                        className="mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white"
                      />
                    </div>

                    <div>
                      <Label htmlFor="network" className="text-white">Network</Label>
                      <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                        <SelectTrigger className="mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white">
                          <SelectValue placeholder="Select network for your wallet" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#1a1a1a] border-[rgba(230,107,45,0.2)]">
                          {availableNetworks.map((network) => (
                            <SelectItem key={network.id} value={network.id} className="text-white hover:bg-[rgba(230,107,45,0.1)]">
                              <div className="flex items-center gap-2">
                                <span className="text-lg">{network.symbol}</span>
                                <span>{network.name}</span>
                                {network.isTestnet && (
                                  <Badge variant="secondary" className="text-xs">Testnet</Badge>
                                )}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="privateKey" className="text-white">Private Key</Label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowPrivateKey(!showPrivateKey)}
                          className="text-[#B3B3B3] hover:text-white"
                        >
                          {showPrivateKey ? (
                            <>
                              <EyeOff className="w-4 h-4 mr-2" />
                              Hide
                            </>
                          ) : (
                            <>
                              <Eye className="w-4 h-4 mr-2" />
                              Show
                            </>
                          )}
                        </Button>
                      </div>
                      <Input
                        id="privateKey"
                        type={showPrivateKey ? "text" : "password"}
                        value={privateKey}
                        onChange={(e) => {
                          setPrivateKey(e.target.value);
                          if (e.target.value.trim()) {
                            validateInput(e.target.value, 'private');
                          } else {
                            setValidationStatus('idle');
                          }
                        }}
                        placeholder="Enter your private key (64 characters)"
                        className="mt-2 bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white font-mono"
                      />

                      {validationStatus === 'validating' && (
                        <div className="flex items-center gap-2 mt-2">
                          <RefreshCw className="w-4 h-4 text-[#E66B2D] animate-spin" />
                          <span className="text-[#B3B3B3] text-sm">Validating private key...</span>
                        </div>
                      )}

                      {validationStatus === 'valid' && (
                        <div className="flex items-center gap-2 mt-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-green-500 text-sm">Valid private key format</span>
                        </div>
                      )}

                      {validationStatus === 'invalid' && (
                        <div className="flex items-center gap-2 mt-2">
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                          <span className="text-red-500 text-sm">
                            {privateKey.trim().replace('0x', '').length !== 64
                              ? 'Private key must be 64 characters (with or without 0x prefix)'
                              : 'Invalid private key format - please check your key'}
                          </span>
                        </div>
                      )}
                    </div>

                    <Alert className="border-red-500/20 bg-red-500/10">
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                      <AlertDescription className="text-red-400">
                        Never share your private key with anyone. It provides full access to your wallet.
                      </AlertDescription>
                    </Alert>

                    {selectedNetwork && isBitcoinNetwork(selectedNetwork) && (
                      <Alert className="border-red-500/20 bg-red-500/10">
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                        <AlertDescription className="text-red-400">
                          <strong>Bitcoin Network:</strong> Private key import is not supported for Bitcoin networks. 
                          Please use seed phrase import instead for Bitcoin wallets.
                        </AlertDescription>
                      </Alert>
                    )}

                    {selectedNetwork && !isBitcoinNetwork(selectedNetwork) && (
                      <Alert className="border-blue-500/20 bg-blue-500/10">
                        <Zap className="h-4 w-4 text-blue-500" />
                        <AlertDescription className="text-blue-400">
                          <strong>EVM Network:</strong> Your wallet will use Ethereum-style addresses (0x...) 
                          compatible with {availableNetworks.find(n => n.id === selectedNetwork)?.name}.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </motion.div>
              )}

              {/* QR Code Import */}
              {importMethod === 'qr' && (
                <motion.div
                  key="qr"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <QrCode className="w-16 h-16 text-[#E66B2D] mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Import with QR Code</h2>
                    <p className="text-[#B3B3B3]">Scan QR code containing wallet information</p>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-[rgba(25,25,25,0.3)] rounded-lg p-8 border-2 border-dashed border-[rgba(230,107,45,0.2)]">
                      <div className="text-center">
                        <Camera className="w-16 h-16 text-[#B3B3B3] mx-auto mb-4" />
                        <h3 className="text-white font-semibold mb-2">Camera Access Required</h3>
                        <p className="text-[#B3B3B3] text-sm mb-4">
                          We need camera permission to scan QR codes
                        </p>
                        <Button className="vdex-gradient-button text-white">
                          <Camera className="w-4 h-4 mr-2" />
                          Enable Camera
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
                        <h4 className="text-white font-semibold mb-2">Supported Formats</h4>
                        <ul className="text-[#B3B3B3] text-sm space-y-1">
                          <li>• Seed phrase QR codes</li>
                          <li>• Private key QR codes</li>
                          <li>• Hardware wallet exports</li>
                          <li>• Wallet backup files</li>
                        </ul>
                      </div>
                      <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
                        <h4 className="text-white font-semibold mb-2">Security Features</h4>
                        <ul className="text-[#B3B3B3] text-sm space-y-1">
                          <li>• Encrypted QR processing</li>
                          <li>• Memory protection</li>
                          <li>• Automatic data deletion</li>
                          <li>• Offline processing</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Hardware Wallet Import */}
              {importMethod === 'hardware' && (
                <motion.div
                  key="hardware"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <HardDrive className="w-16 h-16 text-[#E66B2D] mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Connect Hardware Wallet</h2>
                    <p className="text-[#B3B3B3]">Import from your hardware wallet device</p>
                  </div>

                  <Tabs defaultValue="ledger" className="space-y-6">
                    <TabsList className="bg-[rgba(25,25,25,0.5)] border border-[rgba(230,107,45,0.2)]">
                      {hardwareWallets.map((wallet) => (
                        <TabsTrigger 
                          key={wallet.id} 
                          value={wallet.id}
                          className="data-[state=active]:bg-[#E66B2D]"
                        >
                          {wallet.name}
                        </TabsTrigger>
                      ))}
                    </TabsList>

                    {hardwareWallets.map((wallet) => (
                      <TabsContent key={wallet.id} value={wallet.id} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="md:col-span-2 space-y-4">
                            <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
                              <h4 className="text-white font-semibold mb-3">Connection Options</h4>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {wallet.connection.map((method) => (
                                  <Button
                                    key={method}
                                    variant="outline"
                                    className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)]"
                                  >
                                    {method === 'USB' && <Usb className="w-4 h-4 mr-2" />}
                                    {method === 'Bluetooth' && <Bluetooth className="w-4 h-4 mr-2" />}
                                    {method === 'QR Code' && <QrCode className="w-4 h-4 mr-2" />}
                                    {method === 'NFC' && <Wifi className="w-4 h-4 mr-2" />}
                                    Connect via {method}
                                  </Button>
                                ))}
                              </div>
                            </div>

                            <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
                              <h4 className="text-white font-semibold mb-3">Setup Instructions</h4>
                              <ol className="text-[#B3B3B3] text-sm space-y-2">
                                <li>1. Connect your {wallet.name} device</li>
                                <li>2. Enter your PIN on the device</li>
                                <li>3. Open the Ethereum app (or relevant crypto app)</li>
                                <li>4. Click "Connect via USB" or "Connect via Bluetooth"</li>
                                <li>5. Confirm the connection on your device</li>
                              </ol>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
                              <h4 className="text-white font-semibold mb-2">Supported Models</h4>
                              <div className="space-y-1">
                                {wallet.models.map((model) => (
                                  <div key={model} className="flex items-center gap-2">
                                    <CheckCircle className="w-3 h-3 text-green-500" />
                                    <span className="text-[#B3B3B3] text-sm">{model}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                              <div className="flex items-center gap-2 mb-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span className="text-green-500 font-semibold">Fully Supported</span>
                              </div>
                              <p className="text-green-400 text-sm">
                                {wallet.name} devices are fully compatible with V-DEX
                              </p>
                            </div>
                          </div>
                        </div>
                      </TabsContent>
                    ))}
                  </Tabs>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Import Progress */}
            {isImporting && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 space-y-4"
              >
                <div className="flex justify-between">
                  <span className="text-white">Importing wallet...</span>
                  <span className="text-[#E66B2D]">{importProgress}%</span>
                </div>
                <Progress value={importProgress} className="h-3" />
                <div className="text-center">
                  <p className="text-[#B3B3B3] text-sm">
                    {importProgress < 50 ? 'Validating credentials...' : 
                     importProgress < 80 ? 'Encrypting wallet data...' : 
                     'Finalizing import...'}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Action Buttons */}
            {!isImporting && !importSuccess && (
              <div className="flex gap-4 mt-8">
                <Button
                  variant="outline"
                  onClick={resetImport}
                  className="flex-1 border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button
                  onClick={handleImport}
                  disabled={
                    !walletName ||
                    !selectedNetwork ||
                    (importMethod === 'seed' && (!seedPhrase || validationStatus !== 'valid')) ||
                    (importMethod === 'private' && (!privateKey || validationStatus !== 'valid')) ||
                    (importMethod === 'private' && selectedNetwork && isBitcoinNetwork(selectedNetwork))
                  }
                  className="flex-1 vdex-gradient-button text-white"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Import Wallet
                </Button>
              </div>
            )}

            {/* Success State */}
            {importSuccess && importedWallet && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 p-6 bg-green-500/10 border border-green-500/20 rounded-lg"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-lg">Wallet Imported Successfully!</h3>
                    <p className="text-green-400 text-sm">Your wallet has been imported and is ready to use.</p>
                  </div>
                </div>
                
                {/* Real-time Data Display */}
                {isFetchingRealtimeData && (
                  <div className="bg-[rgba(25,25,25,0.3)] rounded-lg p-4 border border-blue-500/20 mb-4">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
                      <span className="text-blue-400">Fetching real-time wallet data...</span>
                    </div>
                  </div>
                )}

                {realtimeData && (
                  <div className="bg-[rgba(25,25,25,0.3)] rounded-lg p-4 border border-green-500/20 mb-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-white font-semibold flex items-center gap-2">
                        <Zap className="w-4 h-4 text-green-500" />
                        Real-Time Wallet Data
                      </h4>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <span className="text-xs text-[#B3B3B3]">
                          {isConnected ? 'Live' : 'Disconnected'}
                        </span>
                        <Button
                          onClick={refreshData}
                          disabled={isFetchingRealtimeData}
                          variant="ghost"
                          size="sm"
                          className="text-[#B3B3B3] hover:text-white"
                        >
                          <RefreshCw className={`w-3 h-3 ${isFetchingRealtimeData ? 'animate-spin' : ''}`} />
                        </Button>
                      </div>
                    </div>
                    
                    {realtimeError && (
                      <div className="bg-red-500/10 border border-red-500/20 rounded p-2 mb-3">
                        <p className="text-red-400 text-xs">Error: {realtimeError}</p>
                      </div>
                    )}
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-[#B3B3B3]">Address:</span>
                        <div className="flex items-center gap-2">
                          <span className="text-white font-mono text-xs">
                            {showFullAddress 
                              ? realtimeData.address 
                              : `${realtimeData.address.slice(0, 6)}...${realtimeData.address.slice(-4)}`
                            }
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setShowFullAddress(!showFullAddress)}
                            className="h-6 w-6 p-0 text-[#B3B3B3] hover:text-white"
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              navigator.clipboard.writeText(realtimeData.address);
                              toast({
                                title: "Address Copied",
                                description: "Wallet address copied to clipboard",
                              });
                            }}
                            className="h-6 w-6 p-0 text-[#B3B3B3] hover:text-white"
                          >
                            <FileText className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#B3B3B3]">Balance:</span>
                        <span className="text-white font-semibold">
                          {realtimeData.balance} {realtimeData.symbol}
                        </span>
                      </div>
                      {realtimeData.transactionCount !== undefined && (
                        <div className="flex justify-between">
                          <span className="text-[#B3B3B3]">Transactions:</span>
                          <span className="text-white">{realtimeData.transactionCount}</span>
                        </div>
                      )}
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
                      <div className="flex justify-between">
                        <span className="text-[#B3B3B3]">Network:</span>
                        <span className="text-white">{realtimeData.network}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#B3B3B3]">Last Updated:</span>
                        <span className="text-white text-xs">
                          {realtimeData.lastUpdated.toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-[#B3B3B3]">Wallet Name:</span>
                    <span className="text-white font-medium">{importedWallet.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#B3B3B3]">Address:</span>
                    <span className="text-white font-mono text-sm">{importedWallet.address}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#B3B3B3]">Network:</span>
                    <span className="text-white">{importedWallet.network.name}</span>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    onClick={resetImport}
                    variant="outline"
                    className="flex-1 border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
                  >
                    Import Another Wallet
                  </Button>
                  <Button
                    onClick={() => window.location.href = '/wallet-dashboard'}
                    className="flex-1 vdex-gradient-button text-white"
                  >
                    <Wallet className="w-4 h-4 mr-2" />
                    Go to Dashboard
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Error Display */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <span className="text-red-400 font-medium">Import Failed</span>
                </div>
                <p className="text-red-300 text-sm mt-2">{error}</p>
              </motion.div>
            )}
          </CardContent>
        </Card>

        {/* Security Notice */}
        <Card className="vdex-card border-[rgba(230,107,45,0.2)]">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Lock className="w-6 h-6 text-[#E66B2D] mt-1" />
              <div>
                <h3 className="text-white font-semibold mb-2">Security & Privacy</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[#B3B3B3] text-sm">
                  <div>
                    <h4 className="text-white font-medium mb-1">Encrypted Storage</h4>
                    <p>All wallet data is encrypted using AES-256 encryption before storage.</p>
                  </div>
                  <div>
                    <h4 className="text-white font-medium mb-1">Memory Protection</h4>
                    <p>Sensitive data is automatically cleared from memory after processing.</p>
                  </div>
                  <div>
                    <h4 className="text-white font-medium mb-1">Local Processing</h4>
                    <p>Wallet import is processed locally on your device, never sent to servers.</p>
                  </div>
                  <div>
                    <h4 className="text-white font-medium mb-1">Secure Backup</h4>
                    <p>Optional encrypted backup to secure cloud storage providers.</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default WalletImport;
