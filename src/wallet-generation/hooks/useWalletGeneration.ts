import { useState, useCallback } from 'react';
import {
  WalletGenerationFlow,
  NetworkType,
  GeneratedWallet,
  VerificationWord
} from '../types';
import { WalletService } from '../services/walletService';
import { DEFAULT_NETWORK } from '../config/networks';

export const useWalletGeneration = (userId: string) => {
  const [flow, setFlow] = useState<WalletGenerationFlow>({
    step: 'name',
    walletName: '',
    selectedNetwork: DEFAULT_NETWORK,
    mnemonic: [],
    verificationWords: [],
    walletAddress: undefined,
    privateKey: undefined,
    isGenerating: false,
    generationProgress: 0
  });

  const [error, setError] = useState<string | null>(null);

  // Step 1: Set wallet name
  const setWalletName = useCallback((name: string) => {
    const validation = WalletService.validateWalletName(name);
    if (!validation.isValid) {
      setError(validation.error || 'Invalid wallet name');
      return false;
    }

    setFlow(prev => ({ ...prev, walletName: name, step: 'network' }));
    setError(null);
    return true;
  }, []);

  // Step 2: Select network
  const selectNetwork = useCallback((network: NetworkType) => {
    console.log('🔍 selectNetwork called with:', {
      networkId: network.id,
      networkName: network.name,
      networkSymbol: network.symbol,
      isTestnet: network.isTestnet,
      chainId: network.chainId
    });
    
    setFlow(prev => {
      console.log('🔍 Updating flow state:', {
        previousNetwork: prev.selectedNetwork.id,
        newNetwork: network.id,
        previousStep: prev.step,
        newStep: 'generating'
      });
      return { ...prev, selectedNetwork: network, step: 'generating' };
    });
    setError(null);
  }, []);

  // Step 3: Generate wallet
  const generateWallet = useCallback(async () => {
    try {
      let currentFlow: WalletGenerationFlow;
      
      setFlow(prev => {
        currentFlow = prev;
        console.log('🔍 generateWallet called with flow state:', {
          selectedNetwork: prev.selectedNetwork.id,
          selectedNetworkName: prev.selectedNetwork.name,
          selectedNetworkSymbol: prev.selectedNetwork.symbol,
          isTestnet: prev.selectedNetwork.isTestnet,
          chainId: prev.selectedNetwork.chainId
        });
        
        return { ...prev, isGenerating: true, generationProgress: 0 };
      });
      setError(null);

      // Simulate generation progress (keep existing UI animation)
      const progressSteps = [10, 25, 45, 60, 80, 95, 100];
      for (let i = 0; i < progressSteps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 300));
        setFlow(prev => ({ ...prev, generationProgress: progressSteps[i] }));
      }

      // Generate REAL random mnemonic (replacing mock data)
      const mnemonic = WalletService.generateRandomMnemonic();
      console.log('🔍 Generated mnemonic:', mnemonic.join(' '));

      // Generate REAL verification words (replacing static positions)
      const verificationWords = WalletService.generateVerificationWords(mnemonic);
      console.log('🔍 Generated verification words:', verificationWords);

      // Generate actual wallet address and private key from mnemonic
      // Check if this is a Bitcoin network
      const isBitcoin = currentFlow.selectedNetwork.id === 'bitcoin-mainnet' || currentFlow.selectedNetwork.id === 'bitcoin-testnet';
      console.log('🔍 Network type check:', {
        networkId: currentFlow.selectedNetwork.id,
        isBitcoin: isBitcoin,
        bitcoinMainnet: currentFlow.selectedNetwork.id === 'bitcoin-mainnet',
        bitcoinTestnet: currentFlow.selectedNetwork.id === 'bitcoin-testnet'
      });
      
      let walletData;
      if (isBitcoin) {
        console.log('₿ Starting Bitcoin wallet generation...');
        try {
          // Generate Bitcoin wallet
          console.log('₿ Importing BitcoinWalletService...');
          const { BitcoinWalletService } = await import('../../services/bitcoin/BitcoinWalletService');
          console.log('₿ BitcoinWalletService imported successfully');
          
          const bitcoinService = BitcoinWalletService.getInstance();
          console.log('₿ BitcoinWalletService instance created');
          
          console.log('₿ Calling generateBitcoinWallet with:', {
            mnemonic: mnemonic.join(' '),
            networkId: currentFlow.selectedNetwork.id
          });
          
          const bitcoinWallet = await bitcoinService.generateBitcoinWallet(mnemonic.join(' '), currentFlow.selectedNetwork.id);
          console.log('₿ Bitcoin wallet generated successfully:', bitcoinWallet);
          
          walletData = {
            address: bitcoinWallet.address,
            privateKey: bitcoinWallet.encryptedPrivateKey, // This will be decrypted later
            publicKey: 'bitcoin_public_key' // Bitcoin public key handling
          };
          
          console.log('₿ Bitcoin wallet data prepared:', {
            address: walletData.address,
            network: currentFlow.selectedNetwork.id,
            addressFormat: 'Bech32 (Native SegWit)',
            privateKeyLength: walletData.privateKey.length
          });
        } catch (bitcoinError) {
          console.error('₿ Bitcoin wallet generation failed:', bitcoinError);
          throw bitcoinError;
        }
      } else {
        console.log('🔗 Starting EVM wallet generation...');
        // Generate EVM wallet
        walletData = WalletService.generateWalletFromMnemonic(mnemonic);
        
        console.log('🔗 EVM wallet generated in hook:', {
          address: walletData.address,
          network: currentFlow.selectedNetwork.id,
          addressFormat: 'Ethereum (0x...)',
          privateKeyLength: walletData.privateKey.length
        });
      }

      setFlow(prev => ({
        ...prev,
        mnemonic,
        verificationWords,
        walletAddress: walletData.address,
        privateKey: walletData.privateKey,
        step: 'generating', // Stay in generating step to show completion
        isGenerating: false,
        generationProgress: 100
      }));

    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to generate wallet');
      setFlow(prev => ({ ...prev, isGenerating: false, step: 'name' }));
    }
  }, []);

  // Step 4: Proceed to seed phrase
  const proceedToSeedPhrase = useCallback(() => {
    setFlow(prev => ({ ...prev, step: 'seed-phrase' }));
    setError(null);
  }, []);

  // Step 5: Proceed to verification
  const proceedToVerification = useCallback(() => {
    setFlow(prev => ({ ...prev, step: 'verification' }));
    setError(null);
  }, []);

  // Step 5: Verify seed phrase
  const verifySeedPhrase = useCallback(async (userInputs: string[]) => {
    try {
      console.log('🔍 Starting verification process...'); // Debug log
      
      // Use REAL verification (replacing mock verification)
      const isValid = WalletService.verifyWords(
        flow.mnemonic,
        flow.verificationWords,
        userInputs
      );
      
      console.log('🔍 Verification result:', isValid); // Debug log

      if (!isValid) {
        console.log('❌ Verification failed'); // Debug log
        setError('Verification failed. Please check the words you entered.');
        return false;
      }

      console.log('✅ Verification passed, creating wallet...'); // Debug log
      console.log('🔑 Wallet data:', { // Debug log
        name: flow.walletName,
        mnemonic: flow.mnemonic,
        network: flow.selectedNetwork,
        userId,
        walletAddress: flow.walletAddress,
        privateKey: flow.privateKey
      });

      // Create the wallet with REAL database integration
      const wallet = await WalletService.createWallet(
        flow.walletName,
        flow.mnemonic,
        flow.selectedNetwork,
        userId,
        flow.walletAddress,
        flow.privateKey
      );
      
      console.log('✅ WalletService.createWallet result:', wallet); // Debug log

      // Move to completion step
      setFlow(prev => ({ ...prev, step: 'complete' }));
      setError(null);

      return wallet;

    } catch (error) {
      console.error('💥 Error in verifySeedPhrase:', error); // Debug log
      setError(error instanceof Error ? error.message : 'Failed to create wallet');
      return false;
    }
  }, [flow.mnemonic, flow.verificationWords, flow.walletName, flow.selectedNetwork, userId]);

  // Reset flow to start over
  const resetFlow = useCallback(() => {
    setFlow({
      step: 'name',
      walletName: '',
      selectedNetwork: DEFAULT_NETWORK,
      mnemonic: [],
      verificationWords: [],
      walletAddress: undefined,
      privateKey: undefined,
      isGenerating: false,
      generationProgress: 0
    });
    setError(null);
  }, []);

  // Go back to previous step
  const goBack = useCallback(() => {
    if (flow.step === 'network') {
      setFlow(prev => ({ ...prev, step: 'name' }));
    } else if (flow.step === 'generating') {
      setFlow(prev => ({ ...prev, step: 'network' }));
    } else if (flow.step === 'seed-phrase') {
      setFlow(prev => ({ ...prev, step: 'generating' }));
    } else if (flow.step === 'verification') {
      setFlow(prev => ({ ...prev, step: 'seed-phrase' }));
    }
    setError(null);
  }, [flow.step]);

  return {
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
  };
};
