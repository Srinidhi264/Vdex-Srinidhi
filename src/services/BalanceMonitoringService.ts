import { ethers } from 'ethers';
import { ALCHEMY_CONFIG } from '@/config/alchemy';
import { BitcoinWalletService } from '@/services/bitcoin/BitcoinWalletService';
import { isBitcoinNetwork } from '@/services/bitcoin/BitcoinNetworks';

/**
 * MetaMask-style Balance Monitoring Service
 * Handles real-time balance updates, caching, and polling
 */
export class BalanceMonitoringService {
  private static instance: BalanceMonitoringService;
  private balanceCache: Map<string, BalanceCacheEntry> = new Map();
  private pollingIntervals: Map<string, NodeJS.Timeout> = new Map();
  private isPollingActive: boolean = false;
  private lastKnownBlockNumbers: Map<string, number> = new Map();
  
  // MetaMask-inspired configuration
  private readonly POLLING_INTERVALS = {
    EVM: 20000,      // 20 seconds for EVM networks (MetaMask standard)
    BITCOIN: 60000,  // 60 seconds for Bitcoin networks
    FALLBACK: 30000  // 30 seconds fallback
  };
  
  private readonly CACHE_DURATION = 2 * 60 * 1000; // 2 minutes cache
  private readonly MAX_CACHE_ENTRIES = 1000;
  
  private constructor() {
    this.loadPersistentCache();
  }
  
  public static getInstance(): BalanceMonitoringService {
    if (!BalanceMonitoringService.instance) {
      BalanceMonitoringService.instance = new BalanceMonitoringService();
    }
    return BalanceMonitoringService.instance;
  }
  
  /**
   * Start monitoring balances for all wallets
   */
  public startMonitoring(wallets: any[]): void {
    if (this.isPollingActive || wallets.length === 0) return;
    
    console.log('🔄 Starting MetaMask-style balance monitoring...');
    this.isPollingActive = true;
    
    // Get unique networks to avoid duplicate polling
    const uniqueNetworks = [...new Set(wallets.map(w => w.network))];
    console.log('🌐 Monitoring networks:', uniqueNetworks);
    
    uniqueNetworks.forEach(networkId => {
      this.startNetworkMonitoring(networkId, wallets);
    });
  }
  
  /**
   * Stop all monitoring
   */
  public stopMonitoring(): void {
    console.log('⏹️ Stopping balance monitoring...');
    this.isPollingActive = false;
    
    // Clear all polling intervals
    this.pollingIntervals.forEach((interval, networkId) => {
      clearInterval(interval);
      console.log(`🛑 Stopped monitoring for ${networkId}`);
    });
    this.pollingIntervals.clear();
  }
  
  /**
   * Start monitoring a specific network
   */
  private startNetworkMonitoring(networkId: string, wallets: any[]): void {
    if (this.pollingIntervals.has(networkId)) {
      console.log(`⚠️ Already monitoring ${networkId}`);
      return;
    }
    
    const isBitcoinNetworkType = isBitcoinNetwork(networkId);
    const pollIntervalMs = isBitcoinNetworkType 
      ? this.POLLING_INTERVALS.BITCOIN 
      : this.POLLING_INTERVALS.EVM;
    
    console.log(`🔄 Starting ${isBitcoinNetworkType ? 'Bitcoin' : 'EVM'} monitoring for ${networkId} (${pollIntervalMs/1000}s interval)`);
    
    const pollInterval = setInterval(async () => {
      try {
        await this.checkForBalanceUpdates(networkId, wallets);
      } catch (error) {
        console.error(`❌ Balance monitoring error for ${networkId}:`, error);
      }
    }, pollIntervalMs);
    
    this.pollingIntervals.set(networkId, pollInterval);
  }
  
  /**
   * Check for balance updates on a network
   */
  private async checkForBalanceUpdates(networkId: string, wallets: any[]): Promise<void> {
    try {
      // Get current block number
      const currentBlock = await this.getCurrentBlockNumber(networkId);
      const lastBlock = this.lastKnownBlockNumbers.get(networkId) || 0;
      
      if (currentBlock > lastBlock) {
        console.log(`🆕 New block detected on ${networkId}: ${lastBlock} -> ${currentBlock}`);
        
        // Update last known block
        this.lastKnownBlockNumbers.set(networkId, currentBlock);
        
        // Check balances for compatible wallets
        const compatibleWallets = wallets.filter(wallet => 
          this.isWalletCompatibleWithNetwork(wallet, networkId)
        );
        
        console.log(`🔍 Checking balances for ${compatibleWallets.length} compatible wallets on ${networkId}`);
        
        // Update balances in parallel
        const balancePromises = compatibleWallets.map(wallet => 
          this.updateWalletBalance(wallet, networkId)
        );
        
        await Promise.all(balancePromises);
      }
    } catch (error) {
      console.error(`❌ Failed to check balance updates for ${networkId}:`, error);
    }
  }
  
  /**
   * Check if wallet is compatible with network
   */
  private isWalletCompatibleWithNetwork(wallet: any, networkId: string): boolean {
    if (isBitcoinNetwork(networkId)) {
      // For Bitcoin networks, only include Bitcoin addresses
      return wallet.wallet_address?.match(/^(1|3|bc1|tb1)/);
    } else {
      // For EVM networks, only include Ethereum addresses
      return wallet.wallet_address?.match(/^0x[a-fA-F0-9]{40}$/);
    }
  }
  
  /**
   * Update wallet balance for a specific network
   */
  private async updateWalletBalance(wallet: any, networkId: string): Promise<void> {
    try {
      const cacheKey = `${wallet.id}-${networkId}`;
      const cached = this.balanceCache.get(cacheKey);
      
      // Check if we need to update (cache expired or new block)
      const now = Date.now();
      if (cached && (now - cached.timestamp < this.CACHE_DURATION)) {
        return; // Use cached balance
      }
      
      console.log(`🔄 Updating balance for ${wallet.name} on ${networkId}`);
      
      // Fetch fresh balance
      const balance = await this.fetchWalletBalance(wallet.wallet_address, networkId);
      
      // Update cache
      this.balanceCache.set(cacheKey, {
        balance,
        timestamp: now,
        networkId,
        walletId: wallet.id
      });
      
      // Save to persistent storage
      this.savePersistentCache();
      
      console.log(`✅ Balance updated for ${wallet.name}: ${balance} ${this.getNetworkSymbol(networkId)}`);
      
    } catch (error) {
      console.error(`❌ Failed to update balance for ${wallet.name} on ${networkId}:`, error);
    }
  }
  
  /**
   * Fetch wallet balance from blockchain
   */
  private async fetchWalletBalance(address: string, networkId: string): Promise<string> {
    try {
      if (isBitcoinNetwork(networkId)) {
        const bitcoinService = BitcoinWalletService.getInstance();
        const balance = await bitcoinService.fetchBitcoinBalance(address, networkId);
        return balance.balance.toString();
      } else {
        const rpcUrl = ALCHEMY_CONFIG.getRpcUrl(networkId);
        const provider = new ethers.JsonRpcProvider(rpcUrl);
        const balance = await provider.getBalance(address);
        return ethers.formatEther(balance);
      }
    } catch (error) {
      console.error(`❌ Failed to fetch balance for ${address} on ${networkId}:`, error);
      return '0.0';
    }
  }
  
  /**
   * Get current block number for a network
   */
  private async getCurrentBlockNumber(networkId: string): Promise<number> {
    try {
      if (isBitcoinNetwork(networkId)) {
        const bitcoinService = BitcoinWalletService.getInstance();
        return await bitcoinService.getCurrentBitcoinBlockNumber(networkId);
      }
      
      const rpcUrl = ALCHEMY_CONFIG.getRpcUrl(networkId);
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      return await provider.getBlockNumber();
    } catch (error) {
      console.error(`❌ Failed to get block number for ${networkId}:`, error);
      return 0;
    }
  }
  
  /**
   * Get cached balance for a wallet/network combination
   */
  public getCachedBalance(walletId: string, networkId: string): string | null {
    const cacheKey = `${walletId}-${networkId}`;
    const cached = this.balanceCache.get(cacheKey);
    
    if (cached && (Date.now() - cached.timestamp < this.CACHE_DURATION)) {
      return cached.balance;
    }
    
    return null;
  }
  
  /**
   * Force refresh balance for a specific wallet/network
   */
  public async forceRefreshBalance(wallet: any, networkId: string): Promise<string> {
    const balance = await this.fetchWalletBalance(wallet.wallet_address, networkId);
    
    // Update cache
    const cacheKey = `${wallet.id}-${networkId}`;
    this.balanceCache.set(cacheKey, {
      balance,
      timestamp: Date.now(),
      networkId,
      walletId: wallet.id
    });
    
    this.savePersistentCache();
    return balance;
  }
  
  /**
   * Get network symbol
   */
  private getNetworkSymbol(networkId: string): string {
    const networkMap: Record<string, string> = {
      'ethereum': 'ETH',
      'ethereum-sepolia': 'ETH',
      'ethereum-goerli': 'ETH',
      'polygon': 'MATIC',
      'polygon-amoy': 'MATIC',
      'bsc': 'BNB',
      'bsc-testnet': 'tBNB',
      'arbitrum': 'ETH',
      'arbitrum-sepolia': 'ETH',
      'optimism': 'ETH',
      'optimism-sepolia': 'ETH',
      'base': 'ETH',
      'base-sepolia': 'ETH',
      'bitcoin-mainnet': 'BTC',
      'bitcoin-testnet': 'tBTC'
    };
    return networkMap[networkId] || 'ETH';
  }
  
  /**
   * Load cache from localStorage
   */
  private loadPersistentCache(): void {
    try {
      const cached = localStorage.getItem('vdex-balance-cache-v1');
      if (cached) {
        const parsedCache = JSON.parse(cached);
        Object.entries(parsedCache).forEach(([key, value]: [string, any]) => {
          this.balanceCache.set(key, value);
        });
        console.log(`📦 Loaded ${this.balanceCache.size} cached balances`);
      }
    } catch (error) {
      console.error('❌ Failed to load persistent cache:', error);
    }
  }
  
  /**
   * Save cache to localStorage
   */
  private savePersistentCache(): void {
    try {
      const cacheObject = Object.fromEntries(this.balanceCache);
      localStorage.setItem('vdex-balance-cache-v1', JSON.stringify(cacheObject));
    } catch (error) {
      console.error('❌ Failed to save persistent cache:', error);
    }
  }
  
  /**
   * Clear all caches
   */
  public clearCache(): void {
    this.balanceCache.clear();
    localStorage.removeItem('vdex-balance-cache-v1');
    console.log('🗑️ Balance cache cleared');
  }
  
  /**
   * Get monitoring status
   */
  public getMonitoringStatus(): {
    isActive: boolean;
    monitoredNetworks: string[];
    cacheSize: number;
  } {
    return {
      isActive: this.isPollingActive,
      monitoredNetworks: Array.from(this.pollingIntervals.keys()),
      cacheSize: this.balanceCache.size
    };
  }
}

// Types
interface BalanceCacheEntry {
  balance: string;
  timestamp: number;
  networkId: string;
  walletId: string;
}

// Export singleton instance
export const balanceMonitoringService = BalanceMonitoringService.getInstance();
