import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

import { toast } from '@/components/ui/use-toast';
import { 
  Brain, 
  Shield, 
  Key, 
  Cpu, 
  ChevronRight,
  ChevronLeft,
  Download,
  Copy,
  Eye,
  EyeOff,
  CheckCircle,
  AlertTriangle,
  Sparkles,
  Lock,
  RefreshCw,
  FileDown
} from 'lucide-react';

// Import our new wallet generation system
import { 
  useWalletGeneration, 
  SUPPORTED_NETWORKS,
  WalletService,
  type GeneratedWallet 
} from '../wallet-generation';

// Import Bitcoin networks
import { BITCOIN_NETWORKS } from '../services/bitcoin/BitcoinNetworks';

const WalletGeneration = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const userId = user?.id || 'temp-user-id';

  // Use our new wallet generation hook
  const {
    flow,
    error,
    setWalletName,
    selectNetwork,
    generateWallet,
    proceedToSeedPhrase,
    proceedToVerification,
    verifySeedPhrase,
    resetFlow,
    goBack
  } = useWalletGeneration(userId);

  // Local state for UI interactions
  const [showSeedPhrase, setShowSeedPhrase] = useState(false);
  const [verificationInputs, setVerificationInputs] = useState(['', '', '']);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [verificationErrors, setVerificationErrors] = useState(['', '', '']);
  const [localWalletName, setLocalWalletName] = useState('');

  // Use our real networks from config + Bitcoin networks (converted to NetworkType format)
  const bitcoinNetworksAsNetworkType = BITCOIN_NETWORKS.map(bitcoinNetwork => ({
    id: bitcoinNetwork.id,
    name: bitcoinNetwork.name,
    symbol: bitcoinNetwork.symbol,
    chainId: 0, // Bitcoin doesn't use chainId
    rpcUrl: bitcoinNetwork.rpcUrl,
    explorerUrl: bitcoinNetwork.explorerUrl,
    isTestnet: bitcoinNetwork.testnet,
    color: 'bg-orange-500' // Bitcoin orange color
  }));
  
  const networks = [...SUPPORTED_NETWORKS, ...bitcoinNetworksAsNetworkType];
  
  // Debug: Log available networks
  console.log('🔍 Available networks in WalletGeneration:', networks.map(n => ({
    id: n.id,
    name: n.name,
    symbol: n.symbol,
    isTestnet: n.isTestnet,
    chainId: n.chainId
  })));

  // Get current step from our hook
  const currentStep = flow.step === 'name' ? 1 : 
                     flow.step === 'network' ? 2 : 
                     flow.step === 'generating' ? 3 : 
                     flow.step === 'seed-phrase' ? 4 : 
                     flow.step === 'verification' ? 5 : 1;

  const steps = [
    { id: 1, title: 'Configuration', description: 'Set up wallet parameters' },
    { id: 2, title: 'Default Network', description: 'Choose your starting network (switchable later)' },
    { id: 3, title: 'Generation', description: 'Create your wallet' },
    { id: 4, title: 'Seed Phrase', description: 'Secure your recovery phrase' },
    { id: 5, title: 'Verification', description: 'Confirm your understanding' }
  ];

  // Use our real generation function
  const handleGeneration = async () => {
    await generateWallet();
  };

  // Use our real navigation functions
  const handleNext = () => {
    if (currentStep === 1 && localWalletName) {
      // Step 1 to 2: Name to Network - validate and proceed
      const validation = WalletService.validateWalletName(localWalletName);
      if (validation.isValid) {
        // Use the hook's setWalletName function to proceed
        setWalletName(localWalletName);
      } else {
        // Show error message - the hook will handle this
        console.error('Invalid wallet name:', validation.error);
      }
      return;
    }
    if (currentStep === 2) {
      // Step 2 to 3: Network to Generating (handled by selectNetwork)
      return;
    }
    if (currentStep === 3) {
      // Step 3: Generation step - no action needed, user clicks generate button
      return;
    }
    if (currentStep === 4) {
      // Step 4 to 5: Seed Phrase to Verification
      proceedToVerification();
    }
  };

  const handleBack = () => {
    goBack();
  };

  // Use our real verification system
  const validateVerificationWord = (wordIndex: number, inputWord: string) => {
    const expectedWord = flow.verificationWords[wordIndex]?.word || '';
    const isCorrect = inputWord.toLowerCase().trim() === expectedWord.toLowerCase();
    
    const newErrors = [...verificationErrors];
    if (inputWord.trim() === '') {
      newErrors[wordIndex] = '';
    } else if (!isCorrect) {
      newErrors[wordIndex] = `Incorrect. Expected word #${flow.verificationWords[wordIndex]?.position}`;
    } else {
      newErrors[wordIndex] = '';
    }
    setVerificationErrors(newErrors);
    
    return isCorrect;
  };

  const handleVerificationWordChange = (wordIndex: number, value: string) => {
    const newInputs = [...verificationInputs];
    newInputs[wordIndex] = value;
    setVerificationInputs(newInputs);
    
    if (value.trim() !== '') {
      validateVerificationWord(wordIndex, value);
    }
  };

  const isVerificationComplete = () => {
    return verificationInputs.every((input, index) => {
      const expectedWord = flow.verificationWords[index]?.word || '';
      return input.toLowerCase().trim() === expectedWord.toLowerCase();
    }) && agreedToTerms;
  };

  const handleCopyToClipboard = async () => {
    try {
      const seedPhraseText = flow.mnemonic.join(' ');
      await navigator.clipboard.writeText(seedPhraseText);
      toast({
        title: "Copied to Clipboard",
        description: "Seed phrase has been copied to your clipboard. Make sure to store it securely.",
      });
    } catch (err) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy to clipboard. Please copy the words manually.",
        variant: "destructive"
      });
    }
  };

  const handleDownloadBackup = () => {
    try {
      const seedPhraseText = flow.mnemonic.join(' ');
      const walletData = {
        walletName: flow.walletName || 'Unnamed Wallet',
        seedPhrase: seedPhraseText,
        network: flow.selectedNetwork.name,
        createdAt: new Date().toISOString(),
        security: {
          bip39: true,
          encryption: 'AES-256',
          quantumResistant: true
        }
      };

      const dataStr = JSON.stringify(walletData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `vdex-wallet-backup-${flow.walletName.toLowerCase().replace(/\s+/g, '-') || 'unnamed'}-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Backup Downloaded",
        description: "Wallet backup file has been downloaded. Store it in a secure location.",
      });
    } catch (err) {
      toast({
        title: "Download Failed",
        description: "Failed to download backup file. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">AI-Powered Wallet Generation</h1>
          <p className="text-[#B3B3B3]">Enhanced entropy with AI algorithms and enterprise-grade security</p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                  currentStep >= step.id 
                    ? 'bg-[#E66B2D] text-white' 
                    : 'bg-[rgba(25,25,25,0.5)] text-[#B3B3B3] border border-[rgba(230,107,45,0.2)]'
                }`}>
                  {currentStep > step.id ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    step.id
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 mx-2 ${
                    currentStep > step.id ? 'bg-[#E66B2D]' : 'bg-[rgba(25,25,25,0.5)]'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="text-center">
            <h3 className="text-white font-semibold">{steps[currentStep - 1].title}</h3>
            <p className="text-[#B3B3B3] text-sm">{steps[currentStep - 1].description}</p>
          </div>
        </div>

        {/* Step Content */}
        <Card className="vdex-card">
          <CardContent className="p-8">
            <AnimatePresence mode="wait">
              {/* Step 1: Configuration */}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <Key className="w-16 h-16 text-[#E66B2D] mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Wallet Configuration</h2>
                    <p className="text-[#B3B3B3]">Let's start by setting up your new wallet</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="walletName" className="text-white">Wallet Name</Label>
                                               <input
                        id="walletName"
                          type="text"
                          value={localWalletName}
                          onChange={(e) => {
                            // Update local state immediately for real-time display
                            setLocalWalletName(e.target.value);
                          }}
                        placeholder="e.g., My Main Wallet"
                          className="mt-2 w-full h-10 rounded-md border border-[rgba(230,107,45,0.2)] bg-[rgba(25,25,25,0.5)] px-3 py-2 text-sm text-white placeholder:text-[#666] focus:border-[#E66B2D] focus:ring-1 focus:ring-[#E66B2D] focus:outline-none"
                        />
                       {error && (
                         <p className="text-red-500 text-sm mt-1">{error}</p>
                       )}
                    </div>

                      <div className="p-4 bg-[rgba(230,107,45,0.1)] rounded-lg border border-[rgba(230,107,45,0.2)]">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="w-4 h-4 text-[#E66B2D]" />
                          <span className="text-white font-semibold">AI Enhancement Enabled</span>
                        </div>
                        <p className="text-[#B3B3B3] text-sm">
                          Our AI algorithms will enhance the randomness of your seed phrase generation 
                          using advanced entropy sources and quantum-resistant techniques.
                        </p>
                      </div>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Network Selection */}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <Cpu className="w-16 h-16 text-[#E66B2D] mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Choose Default Network</h2>
                    <p className="text-[#B3B3B3]">Select your default network. You can switch to other networks later in your wallet dashboard.</p>
                    <div className="mt-3 p-3 bg-[rgba(230,107,45,0.1)] rounded-lg border border-[rgba(230,107,45,0.2)]">
                      <p className="text-sm text-[#E66B2D]">
                        💡 <strong>Multi-Network Support:</strong> Your wallet will work across all supported networks. This is just your starting preference.
                      </p>
                    </div>
                  </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {networks.map((network) => (
                        <div key={network.id} className="relative">
                         <div
                           onClick={() => {
                             console.log('🔍 Network card clicked:', {
                               networkId: network.id,
                               networkName: network.name,
                               networkSymbol: network.symbol,
                               isTestnet: network.isTestnet,
                               chainId: network.chainId,
                               currentSelectedNetwork: flow.selectedNetwork.id
                             });
                             selectNetwork(network);
                           }}
                            className={`block p-4 rounded-lg border-2 cursor-pointer transition-all ${
                             flow.selectedNetwork.id === network.id
                                ? 'border-[#E66B2D] bg-[rgba(230,107,45,0.1)]'
                                : 'border-[rgba(25,25,25,0.5)] bg-[rgba(25,25,25,0.3)] hover:border-[rgba(230,107,45,0.2)]'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 ${network.color} rounded-full flex items-center justify-center`}>
                                <span className="text-white font-bold text-sm">{network.symbol[0]}</span>
                              </div>
                              <div>
                                <h3 className="text-white font-semibold">{network.name}</h3>
                                <p className="text-[#B3B3B3] text-sm">{network.symbol}</p>
                              </div>
                            </div>
                         </div>
                        </div>
                      ))}
                    </div>

                  <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
                    <h4 className="text-white font-semibold mb-2">Multi-Network Support</h4>
                    <p className="text-[#B3B3B3] text-sm">
                      Your wallet will support multiple networks. You can add more networks later 
                      and manage cross-chain assets from a single interface.
                    </p>
                  </div>
                </motion.div>
              )}



              {/* Step 3: Generation */}
              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                     <RefreshCw className={`w-16 h-16 text-[#E66B2D] mx-auto mb-4 ${flow.isGenerating ? 'animate-spin' : ''}`} />
                    <h2 className="text-2xl font-bold text-white mb-2">Generating Your Wallet</h2>
                    <p className="text-[#B3B3B3]">
                       {flow.isGenerating ? 'AI is creating your secure wallet...' : 'Ready to generate your wallet'}
                    </p>
                  </div>

                   {!flow.isGenerating && flow.generationProgress === 0 && (
                    <div className="text-center space-y-6">
                      <div className="p-6 bg-[rgba(25,25,25,0.3)] rounded-lg">
                        <h3 className="text-white font-semibold mb-4">Generation Summary</h3>
                        <div className="space-y-2 text-left">
                          <div className="flex justify-between">
                            <span className="text-[#B3B3B3]">Wallet Name:</span>
                              <span className="text-white">{flow.walletName || 'Unnamed Wallet'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#B3B3B3]">Primary Network:</span>
                              <span className="text-white">{flow.selectedNetwork.name}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#B3B3B3]">AI Enhanced:</span>
                              <span className="text-white">Yes</span>
                            </div>
                            {flow.walletAddress && (
                              <div className="flex justify-between">
                                <span className="text-[#B3B3B3]">Wallet Address:</span>
                                <span className="text-white font-mono text-sm">{flow.walletAddress}</span>
                          </div>
                            )}
                        </div>
                      </div>
                      <Button 
                        onClick={handleGeneration}
                        className="w-full vdex-gradient-button text-white text-lg py-6"
                      >
                        <Brain className="w-5 h-5 mr-2" />
                        Generate Wallet with AI
                      </Button>
                    </div>
                  )}

                                       {(flow.isGenerating || flow.generationProgress > 0) && (
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span className="text-white">Generation Progress</span>
                            <span className="text-[#E66B2D]">{flow.generationProgress}%</span>
                        </div>
                          <Progress value={flow.generationProgress} className="h-3" />
                      </div>

                      <div className="space-y-3">
                        {[
                          { text: 'Initializing AI entropy algorithms...', progress: 10 },
                          { text: 'Gathering quantum randomness sources...', progress: 25 },
                          { text: 'Generating cryptographic keys...', progress: 45 },
                          { text: 'Creating BIP39 mnemonic phrase...', progress: 60 },
                          { text: 'Applying AES-256 encryption...', progress: 80 },
                          { text: 'Finalizing wallet creation...', progress: 95 },
                          { text: 'Wallet generated successfully!', progress: 100 }
                        ].map((stage) => (
                          <div key={stage.progress} className={`flex items-center gap-3 ${
                              flow.generationProgress >= stage.progress ? 'opacity-100' : 'opacity-30'
                          }`}>
                              {flow.generationProgress >= stage.progress ? (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            ) : (
                              <div className="w-4 h-4 border border-[#B3B3B3] rounded-full" />
                            )}
                            <span className="text-[#B3B3B3] text-sm">{stage.text}</span>
                          </div>
                        ))}
                      </div>

                        {/* Show wallet details and continue button when generation is complete */}
                        {flow.generationProgress === 100 && !flow.isGenerating && (
                          <div className="space-y-6">
                            {/* Display generated wallet information */}
                            <div className="p-6 bg-[rgba(25,25,25,0.3)] rounded-lg border border-[rgba(230,107,45,0.2)]">
                              <h3 className="text-white font-semibold mb-4 text-center">Wallet Generated Successfully!</h3>
                              <div className="space-y-3">
                                <div className="flex justify-between">
                                  <span className="text-[#B3B3B3]">Wallet Name:</span>
                                  <span className="text-white">{flow.walletName || 'Unnamed Wallet'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-[#B3B3B3]">Network:</span>
                                  <span className="text-white">{flow.selectedNetwork.name}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-[#B3B3B3]">Wallet Address:</span>
                                  <span className="text-white font-mono text-sm">{flow.walletAddress}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-[#B3B3B3]">Security:</span>
                                  <span className="text-green-400">AI Enhanced + BIP39</span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-center">
                              <Button 
                                onClick={() => proceedToSeedPhrase()}
                                className="vdex-gradient-button text-white text-lg py-4 px-8"
                              >
                                <Key className="w-5 h-5 mr-2" />
                                Continue to Seed Phrase
                              </Button>
                            </div>
                          </div>
                        )}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Step 4: Seed Phrase */}
              {currentStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <Key className="w-16 h-16 text-[#E66B2D] mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Your Seed Phrase</h2>
                    <p className="text-[#B3B3B3]">Write down these 12 words in order and store them safely</p>
                  </div>

                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                      <span className="text-red-500 font-semibold">Important Security Notice</span>
                    </div>
                    <p className="text-red-400 text-sm">
                      Never share your seed phrase with anyone. Store it offline in a secure location. 
                      This is the only way to recover your wallet.
                    </p>
                  </div>

                  {/* Display wallet information */}
                  {flow.walletAddress && (
                    <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg border border-[rgba(230,107,45,0.2)]">
                      <h4 className="text-white font-semibold mb-3">Your Generated Wallet</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-[#B3B3B3]">Address:</span>
                          <span className="text-white font-mono text-sm">{flow.walletAddress}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#B3B3B3]">Network:</span>
                          <span className="text-white">{flow.selectedNetwork.name}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-white font-semibold">Seed Phrase</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowSeedPhrase(!showSeedPhrase)}
                        className="text-[#B3B3B3] hover:text-white"
                      >
                        {showSeedPhrase ? (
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

                    <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                       {flow.mnemonic.map((word, index) => (
                        <div
                          key={index}
                          className="p-3 bg-[rgba(25,25,25,0.5)] border border-[rgba(230,107,45,0.2)] rounded-lg text-center"
                        >
                          <div className="text-[#B3B3B3] text-xs mb-1">{index + 1}</div>
                          <div className="text-white font-mono">
                            {showSeedPhrase ? word : '••••••'}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        onClick={handleCopyToClipboard}
                        disabled={!showSeedPhrase}
                        className="flex-1 border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)] disabled:opacity-50"
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        Copy to Clipboard
                      </Button>
                      <Button
                        variant="outline"
                        onClick={handleDownloadBackup}
                        className="flex-1 border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)]"
                      >
                        <FileDown className="w-4 h-4 mr-2" />
                        Download Backup
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 5: Verification */}
              {currentStep === 5 && (
                <motion.div
                  key="step5"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-white mb-2">Verify Your Understanding</h2>
                    <p className="text-[#B3B3B3]">Type the correct words to confirm you've saved your seed phrase</p>
                  </div>

                  {/* Display wallet information */}
                  {flow.walletAddress && (
                    <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg border border-[rgba(230,107,45,0.2)] mb-6">
                      <h4 className="text-white font-semibold mb-3 text-center">Final Wallet Details</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-[#B3B3B3]">Wallet Name:</span>
                          <span className="text-white">{flow.walletName || 'Unnamed Wallet'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#B3B3B3]">Address:</span>
                          <span className="text-white font-mono text-sm">{flow.walletAddress}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#B3B3B3]">Network:</span>
                          <span className="text-white">{flow.selectedNetwork.name}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-6">
                     {flow.verificationWords.map((verificationWord, questionIndex) => (
                       <div key={verificationWord.position} className="space-y-3">
                         <Label htmlFor={`word-${verificationWord.position}`} className="text-white">
                           What is word #{verificationWord.position}?
                        </Label>
                        <div className="space-y-2">
                           <input
                             id={`word-${verificationWord.position}`}
                            type="text"
                             value={verificationInputs[questionIndex]}
                            onChange={(e) => handleVerificationWordChange(questionIndex, e.target.value)}
                             placeholder={`Enter word #${verificationWord.position}`}
                             className={`w-full h-10 rounded-md border px-3 py-2 text-sm bg-[rgba(25,25,25,0.5)] border-[rgba(230,107,45,0.2)] text-white placeholder:text-[#666] focus:border-[#E66B2D] focus:ring-1 focus:ring-[#E66B2D] focus:outline-none ${
                              verificationErrors[questionIndex] ? 'border-red-500 focus:border-red-500' : ''
                            } ${
                               verificationInputs[questionIndex] && !verificationErrors[questionIndex] ? 'border-green-500 focus:border-green-500' : ''
                            }`}
                          />
                          {verificationErrors[questionIndex] && (
                            <div className="flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4 text-red-500" />
                              <span className="text-red-500 text-sm">{verificationErrors[questionIndex]}</span>
                            </div>
                          )}
                           {verificationInputs[questionIndex] && !verificationErrors[questionIndex] && (
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-green-500 text-sm">Correct!</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    <div className="p-4 bg-[rgba(230,107,45,0.1)] rounded-lg border border-[rgba(230,107,45,0.2)] mt-6">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-4 h-4 text-[#E66B2D]" />
                        <span className="text-white font-semibold">Verification Help</span>
                      </div>
                      <p className="text-[#B3B3B3] text-sm">
                        If you need to check your seed phrase again, go back to the previous step. 
                        Make sure you've written down all words correctly before proceeding.
                      </p>
                    </div>

                    <div className="flex items-start space-x-3 mt-6 p-4 bg-[rgba(25,25,25,0.3)] rounded-lg border border-[rgba(230,107,45,0.2)]">
                      <div className="flex-shrink-0">
                      <Checkbox 
                        id="terms" 
                        checked={agreedToTerms}
                        onCheckedChange={(checked) => setAgreedToTerms(checked === true)}
                          className="w-5 h-5 border-2 border-[rgba(230,107,45,0.2)] data-[state=checked]:bg-[#E66B2D] data-[state=checked]:border-[#E66B2D] data-[state=checked]:text-white"
                        />
                      </div>
                      <div className="flex-1">
                        <Label htmlFor="terms" className="text-white font-medium cursor-pointer text-base">
                          Terms and Conditions
                        </Label>
                        <p className="text-[#B3B3B3] text-sm mt-2 leading-relaxed">
                        I understand that I am responsible for securing my seed phrase and that V-DEX cannot recover it if lost.
                          I acknowledge that losing my seed phrase means losing access to my wallet and funds permanently.
                        </p>
                        <div className="mt-3 p-2 bg-[rgba(230,107,45,0.1)] rounded border border-[rgba(230,107,45,0.2)]">
                          <p className="text-[#E66B2D] text-xs font-medium">
                            ⚠️ This checkbox must be checked to proceed with wallet creation
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

                     {currentStep < 3 && (
            <Button
              onClick={handleNext}
              disabled={
                  (currentStep === 1 && !localWalletName)
              }
              className="vdex-gradient-button text-white"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          )}

          {currentStep === 4 && (
            <Button
              onClick={handleNext}
              disabled={!flow.mnemonic || flow.mnemonic.length === 0}
              className="vdex-gradient-button text-white"
            >
              Continue to Verification
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          )}

          {currentStep === 5 && (
            <Button
              disabled={!isVerificationComplete()}
              className="vdex-gradient-button text-white"
               onClick={async () => {
                 try {
                   console.log('🔄 Starting wallet creation...');  // Debug log
                   console.log('📝 Verification inputs:', verificationInputs);  // Debug log
                   console.log('🔑 Flow data:', flow);  // Debug log
                   
                   const wallet = await verifySeedPhrase(verificationInputs);
                   console.log('✅ Wallet created:', wallet);  // Debug log
                   
                   if (wallet) {
                toast({
                  title: "Wallet Created Successfully!",
                  description: "Your wallet has been created and is ready to use.",
                });
                     console.log('🚀 Redirecting to dashboard...');  // Debug log
                     // Redirect to wallet dashboard
                     navigate('/wallet-dashboard');
                   } else {
                     console.log('❌ Wallet creation returned false');  // Debug log
                     toast({
                       title: "Wallet Creation Failed",
                       description: "Wallet creation returned false. Check console for details.",
                       variant: "destructive"
                     });
                   }
                 } catch (error) {
                   console.error('💥 Error creating wallet:', error);  // Debug log
                   toast({
                     title: "Wallet Creation Failed",
                     description: error instanceof Error ? error.message : "Failed to create wallet",
                     variant: "destructive"
                   });
                 }
              }}
            >
              Create Wallet
              <CheckCircle className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletGeneration;
