/**
 * BITCOIN WALLET SERVICE - COMPLETELY ISOLATED FROM EVM CODE
 * This service handles Bitcoin-specific wallet operations
 */

import { BitcoinService, BitcoinTransaction, BitcoinBalance } from './BitcoinService';
import { getBitcoinNetworkById } from './BitcoinNetworks';
import * as bitcoin from 'bitcoinjs-lib';
import * as bip39 from 'bip39';
import { BIP32Factory } from 'bip32';
import * as ecc from 'tiny-secp256k1';
import { ECPairFactory } from 'ecpair';

export interface BitcoinWalletData {
  id: string;
  name: string;
  address: string;
  network: any;
  balance: BitcoinBalance;
  transactions: BitcoinTransaction[];
  createdAt: string;
  updatedAt: string;
}

export interface BitcoinWalletGenerationData {
  name: string;
  address: string;
  networkId: string;
  encryptedPrivateKey: string;
  encryptedMnemonic: string;
}

export class BitcoinWalletService {
  private static instance: BitcoinWalletService;
  private bitcoinServices: Map<string, BitcoinService> = new Map();

  private constructor() {
    this.initializeServices();
  }

  public static getInstance(): BitcoinWalletService {
    if (!BitcoinWalletService.instance) {
      BitcoinWalletService.instance = new BitcoinWalletService();
    }
    return BitcoinWalletService.instance;
  }

  /**
   * Initialize Bitcoin services for all networks
   */
  private initializeServices(): void {
    const mainnetConfig = getBitcoinNetworkById('bitcoin-mainnet');
    const testnetConfig = getBitcoinNetworkById('bitcoin-testnet');
    
    if (mainnetConfig) {
      this.bitcoinServices.set('bitcoin-mainnet', new BitcoinService('mainnet', mainnetConfig));
    }
    
    if (testnetConfig) {
      this.bitcoinServices.set('bitcoin-testnet', new BitcoinService('testnet', testnetConfig));
    }
  }

  /**
   * Get Bitcoin service for specific network
   */
  private getBitcoinService(networkId: string): BitcoinService {
    const service = this.bitcoinServices.get(networkId);
    if (!service) {
      throw new Error(`Bitcoin service not found for network: ${networkId}`);
    }
    return service;
  }

  /**
   * Generate Bitcoin wallet from mnemonic
   */
  async generateBitcoinWallet(mnemonic: string, networkId: string): Promise<BitcoinWalletGenerationData> {
    try {
      // Import bitcoinjs-lib for Bitcoin wallet generation
      // Using static imports now
      
      // Validate mnemonic
      if (!bip39.validateMnemonic(mnemonic)) {
        throw new Error('Invalid mnemonic phrase');
      }

      // Get network configuration
      const network = getBitcoinNetworkById(networkId);
      if (!network) {
        throw new Error(`Bitcoin network not found: ${networkId}`);
      }

      // Generate seed from mnemonic
      const seed = await bip39.mnemonicToSeed(mnemonic);
      
      // Create HD wallet using BIP32Factory with ECC
      const bip32 = BIP32Factory(ecc);
      const hdWallet = bip32.fromSeed(seed);
      
      // Bitcoin-specific derivation paths
      const derivationPath = network.testnet ? "m/84'/1'/0'/0/0" : "m/84'/0'/0'/0/0"; // Native SegWit (Bech32)
      const child = hdWallet.derivePath(derivationPath);
      
      // Generate Bitcoin address (Bech32 format)
      let address: string;
      if (network.testnet) {
        // Bitcoin testnet address (starts with 'tb1')
        address = bitcoin.payments.p2wpkh({
          pubkey: Buffer.from(child.publicKey!),
          network: bitcoin.networks.testnet
        }).address!;
      } else {
        // Bitcoin mainnet address (starts with 'bc1')
        address = bitcoin.payments.p2wpkh({
          pubkey: Buffer.from(child.publicKey!),
          network: bitcoin.networks.bitcoin
        }).address!;
      }

      // Convert private key to Bitcoin WIF format
      const privateKeyBuffer = Buffer.from(child.privateKey!);
      const ECPair = ECPairFactory(ecc);
      const wifPrivateKey = ECPair.fromPrivateKey(privateKeyBuffer, {
        network: network.testnet ? bitcoin.networks.testnet : bitcoin.networks.bitcoin
      }).toWIF();

      // Encrypt Bitcoin private key (WIF format)
      const encryptedPrivateKey = this.encryptData(wifPrivateKey);
      const encryptedMnemonic = this.encryptData(mnemonic);

      console.log('₿ Bitcoin wallet generated:', {
        address,
        derivationPath,
        network: network.name,
        addressFormat: 'Bech32 (Native SegWit)',
        privateKeyFormat: 'WIF'
      });

      return {
        name: `Bitcoin Wallet (${network.name})`,
        address,
        networkId,
        encryptedPrivateKey,
        encryptedMnemonic
      };
    } catch (error) {
      console.error('Bitcoin wallet generation error:', error);
      throw new Error(`Failed to generate Bitcoin wallet: ${error.message}`);
    }
  }

  /**
   * Fetch Bitcoin balance for address
   */
  async fetchBitcoinBalance(address: string, networkId: string): Promise<BitcoinBalance> {
    try {
      console.log('₿ fetchBitcoinBalance called with:', { address, networkId });
      const service = this.getBitcoinService(networkId);
      console.log('₿ Bitcoin service found:', !!service);
      const balance = await service.getBalance(address);
      console.log('₿ Bitcoin balance result:', balance);
      return balance;
    } catch (error) {
      console.error('₿ Bitcoin balance fetch error:', error);
      throw new Error(`Failed to fetch Bitcoin balance: ${error.message}`);
    }
  }

  /**
   * Fetch Bitcoin transactions for address
   */
  async fetchBitcoinTransactions(address: string, networkId: string, limit: number = 50): Promise<BitcoinTransaction[]> {
    try {
      const service = this.getBitcoinService(networkId);
      return await service.getTransactions(address, limit);
    } catch (error) {
      console.error('Bitcoin transactions fetch error:', error);
      throw new Error(`Failed to fetch Bitcoin transactions: ${error.message}`);
    }
  }

  /**
   * Get Bitcoin transaction by hash
   */
  async getBitcoinTransaction(hash: string, networkId: string): Promise<BitcoinTransaction | null> {
    try {
      const service = this.getBitcoinService(networkId);
      return await service.getTransaction(hash);
    } catch (error) {
      console.error('Bitcoin transaction fetch error:', error);
      throw new Error(`Failed to fetch Bitcoin transaction: ${error.message}`);
    }
  }

  /**
   * Get current Bitcoin block number
   */
  async getCurrentBitcoinBlockNumber(networkId: string): Promise<number> {
    try {
      const service = this.getBitcoinService(networkId);
      return await service.getCurrentBlockNumber();
    } catch (error) {
      console.error('Bitcoin block number fetch error:', error);
      throw new Error(`Failed to fetch Bitcoin block number: ${error.message}`);
    }
  }

  /**
   * Validate Bitcoin address
   */
  validateBitcoinAddress(address: string): boolean {
    return BitcoinService.validateAddress(address);
  }

  /**
   * Get all Bitcoin networks
   */
  getAllBitcoinNetworks(): any[] {
    return Array.from(this.bitcoinServices.keys()).map(id => {
      const service = this.bitcoinServices.get(id);
      return service!.getNetworkInfo();
    });
  }

  /**
   * Check if network is Bitcoin
   */
  isBitcoinNetwork(networkId: string): boolean {
    return this.bitcoinServices.has(networkId);
  }

  /**
   * Basic encryption (to be replaced with proper encryption)
   * Uses double Base64 encoding to match WalletService
   */
  private encryptData(data: string): string {
    return btoa(btoa(data)); // Double Base64 encoding
  }

  /**
   * Basic decryption (to be replaced with proper decryption)
   * Uses double Base64 decoding to match WalletService
   */
  private decryptData(encryptedData: string): string {
    try {
      // First Base64 decode
      const firstDecoded = atob(encryptedData);
      
      // Check if it's double encoded by trying to decode again
      try {
        // Second Base64 decode
        const secondDecoded = atob(firstDecoded);
        return secondDecoded;
      } catch {
        // If second decode fails, it's only single encoded
        return firstDecoded;
      }
    } catch {
      throw new Error('Failed to decrypt data');
    }
  }
}
