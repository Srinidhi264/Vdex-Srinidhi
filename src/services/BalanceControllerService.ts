import { ethers } from 'ethers';
import { ALCHEMY_CONFIG } from '@/config/alchemy';
import { supabase } from '@/integrations/supabase/client';
import { getAlchemyWebSocketService } from './AlchemyWebSocketService';

// Types
interface WalletInfo {
  walletId: string;
  walletAddress: string;
  networkId: string;
}

interface BalanceUpdate {
  walletId: string;
  networkId: string;
  balance: string;
  balanceFormatted: string;
  symbol: string;
  timestamp: string;
}

// Event handler type
type EventHandler = (data: any) => void;

// ✅ Balance Controller Service (MetaMask-style)
export class BalanceControllerService {
  private wallets = new Map<string, WalletInfo>(); // walletId -> WalletInfo
  private networkWallets = new Map<string, Set<string>>(); // networkId -> Set<walletIds>
  private eventHandlers = new Map<string, EventHandler[]>();
  private pollingInterval: NodeJS.Timeout | null = null;
  private isDestroyed = false;

  constructor() {
    console.log('BalanceControllerService initialized');
    this.setupWebSocketListeners();
    this.startPeriodicPolling();
  }

  // ✅ Add wallet to monitoring
  public addWallet(walletId: string, walletAddress: string, networkId: string) {
    console.log(`Adding wallet ${walletId} (${walletAddress}) to ${networkId}`);
    
    const walletInfo: WalletInfo = {
      walletId,
      walletAddress,
      networkId
    };

    this.wallets.set(walletId, walletInfo);

    // Add to network tracking
    if (!this.networkWallets.has(networkId)) {
      this.networkWallets.set(networkId, new Set());
    }
    this.networkWallets.get(networkId)!.add(walletId);

    // Subscribe to WebSocket if supported
    if (ALCHEMY_CONFIG.supportsWebSocket(networkId)) {
      this.updateWebSocketSubscription(networkId);
    }

    // Fetch initial balance
    this.fetchWalletBalance(walletId);
  }

  // ✅ Remove wallet from monitoring
  public removeWallet(walletId: string) {
    const walletInfo = this.wallets.get(walletId);
    if (!walletInfo) {
      return;
    }

    console.log(`Removing wallet ${walletId} from monitoring`);

    // Remove from network tracking
    const networkWallets = this.networkWallets.get(walletInfo.networkId);
    if (networkWallets) {
      networkWallets.delete(walletId);
      if (networkWallets.size === 0) {
        this.networkWallets.delete(walletInfo.networkId);
        // Unsubscribe from WebSocket if no more wallets
        if (ALCHEMY_CONFIG.supportsWebSocket(walletInfo.networkId)) {
          this.updateWebSocketSubscription(walletInfo.networkId);
        }
      }
    }

    this.wallets.delete(walletId);
  }

  // ✅ Update WebSocket subscription for a network
  private updateWebSocketSubscription(networkId: string) {
    const wsService = getAlchemyWebSocketService();
    const walletAddresses = Array.from(this.networkWallets.get(networkId) || [])
      .map(walletId => this.wallets.get(walletId)?.walletAddress)
      .filter(Boolean) as string[];

    if (walletAddresses.length > 0) {
      wsService.subscribeToNetwork(networkId, walletAddresses);
    } else {
      wsService.unsubscribeFromNetwork(networkId);
    }
  }

  // ✅ Setup WebSocket event listeners
  private setupWebSocketListeners() {
    const wsService = getAlchemyWebSocketService();
    
    wsService.on('new_block', (data) => {
      console.log('New block detected:', data);
      this.handleNewBlock(data);
    });
  }

  // ✅ Handle new block event
  private handleNewBlock(data: { networkId: string; walletAddresses: string[] }) {
    const { networkId, walletAddresses } = data;
    
    console.log(`New block on ${networkId}, fetching balances for ${walletAddresses.length} wallets`);
    
    // Fetch balances for all wallets on this network
    const walletIds = Array.from(this.networkWallets.get(networkId) || []);
    
    walletIds.forEach(walletId => {
      this.fetchWalletBalance(walletId);
    });
  }

  // ✅ Fetch balance for specific wallet
  public async fetchWalletBalance(walletId: string): Promise<void> {
    const walletInfo = this.wallets.get(walletId);
    if (!walletInfo) {
      console.warn(`Wallet ${walletId} not found`);
      return;
    }

    try {
      const { walletAddress, networkId } = walletInfo;
      
      // Get network configuration
      const rpcUrl = ALCHEMY_CONFIG.getRpcUrl(networkId);
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      
      // Fetch balance from blockchain
      const balance = await provider.getBalance(walletAddress);
      const balanceFormatted = ethers.formatEther(balance);
      
      // Get network symbol
      const symbol = this.getNetworkSymbol(networkId);
      
      // Update database
      await this.updateBalanceInDatabase(walletId, networkId, balanceFormatted, symbol);
      
      // Emit balance update event
      const balanceUpdate: BalanceUpdate = {
        walletId,
        networkId,
        balance: balance.toString(),
        balanceFormatted,
        symbol,
        timestamp: new Date().toISOString()
      };
      
      this.emit('balance_update', balanceUpdate);
      
      console.log(`Balance updated for ${walletId}: ${balanceFormatted} ${symbol}`);
      
    } catch (error) {
      console.error(`Error fetching balance for wallet ${walletId}:`, error);
      this.emit('balance_error', { walletId, error: error.message });
    }
  }

  // ✅ Update balance in database
  private async updateBalanceInDatabase(
    walletId: string, 
    networkId: string, 
    balance: string, 
    symbol: string
  ) {
    try {
      const { error } = await supabase.rpc('update_wallet_balance', {
        wallet_id: walletId,
        network_id: networkId,
        balance: balance,
        symbol: symbol
      });

      if (error) {
        console.error('Error updating balance in database:', error);
      }
    } catch (error) {
      console.error('Error updating balance in database:', error);
    }
  }

  // ✅ Get network symbol
  private getNetworkSymbol(networkId: string): string {
    const symbols: Record<string, string> = {
      'ethereum': 'ETH',
      'polygon': 'MATIC',
      'arbitrum': 'ETH',
      'polygon-amoy': 'MATIC'
    };
    
    return symbols[networkId] || 'ETH';
  }

  // ✅ Start periodic polling (MetaMask-style: every 3 minutes)
  private startPeriodicPolling() {
    this.pollingInterval = setInterval(() => {
      if (!this.isDestroyed) {
        this.pollAllBalances();
      }
    }, 3 * 60 * 1000); // 3 minutes
    
    console.log('Started periodic balance polling (every 3 minutes)');
  }

  // ✅ Poll all wallet balances
  private pollAllBalances() {
    console.log('Polling all wallet balances...');
    
    const walletIds = Array.from(this.wallets.keys());
    
    walletIds.forEach(walletId => {
      this.fetchWalletBalance(walletId);
    });
  }

  // ✅ Force refresh all balances
  public refreshAllBalances() {
    console.log('Force refreshing all balances...');
    this.pollAllBalances();
  }

  // ✅ Refresh balances for specific network
  public refreshNetworkBalances(networkId: string) {
    console.log(`Refreshing balances for network ${networkId}`);
    
    const walletIds = Array.from(this.networkWallets.get(networkId) || []);
    
    walletIds.forEach(walletId => {
      this.fetchWalletBalance(walletId);
    });
  }

  // ✅ Event emitter pattern
  public on(event: string, handler: EventHandler) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
  }

  public off(event: string, handler: EventHandler) {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any) {
    const handlers = this.eventHandlers.get(event) || [];
    handlers.forEach(handler => {
      try {
        handler(data);
      } catch (error) {
        console.error(`Error in event handler for ${event}:`, error);
      }
    });
  }

  // ✅ Get monitoring status
  public getStatus() {
    return {
      totalWallets: this.wallets.size,
      networks: Array.from(this.networkWallets.keys()),
      networkWalletCounts: Object.fromEntries(
        Array.from(this.networkWallets.entries()).map(([networkId, wallets]) => [
          networkId, 
          wallets.size
        ])
      )
    };
  }

  // ✅ Destroy service
  public destroy() {
    console.log('Destroying BalanceControllerService');
    this.isDestroyed = true;

    // Clear polling interval
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }

    // Clear all data
    this.wallets.clear();
    this.networkWallets.clear();
    this.eventHandlers.clear();
  }
}

// ✅ Singleton instance
let balanceControllerInstance: BalanceControllerService | null = null;

export const getBalanceControllerService = (): BalanceControllerService => {
  if (!balanceControllerInstance) {
    balanceControllerInstance = new BalanceControllerService();
  }
  return balanceControllerInstance;
};

export const destroyBalanceControllerService = () => {
  if (balanceControllerInstance) {
    balanceControllerInstance.destroy();
    balanceControllerInstance = null;
  }
};
