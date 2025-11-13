/**
 * Browser-compatible Alchemy service for client-side use
 * Avoids Node.js dependencies and uses browser-compatible logging
 */

import { Alchemy, Network, AlchemyConfig } from 'alchemy-sdk';
import { createBrowserLogger } from '../utils/browserLogger';

// Logger instance for this service
const logger = createBrowserLogger('AlchemyService');

/**
 * Supported blockchain networks mapping
 */
const SUPPORTED_NETWORKS = {
  'ethereum': Network.ETH_MAINNET,
  'polygon': Network.MATIC_MAINNET,
  'arbitrum': Network.ARB_MAINNET,
  'optimism': Network.OPT_MAINNET,
} as const;

/**
 * Network configuration for each supported blockchain
 */
const NETWORK_CONFIG = {
  'ethereum': {
    name: 'Ethereum',
    symbol: 'ETH',
    decimals: 18,
    explorer: 'https://etherscan.io',
  },
  'polygon': {
    name: 'Polygon',
    symbol: 'MATIC',
    decimals: 18,
    explorer: 'https://polygonscan.com',
  },
  'arbitrum': {
    name: 'Arbitrum',
    symbol: 'ETH',
    decimals: 18,
    explorer: 'https://arbiscan.io',
  },
  'optimism': {
    name: 'Optimism',
    symbol: 'ETH',
    decimals: 18,
    explorer: 'https://optimistic.etherscan.io',
  },
} as const;

/**
 * Wallet data interface
 */
export interface WalletData {
  network: string;
  wallet: string;
  balance: string;
  symbol: string;
  transactionCount: number;
  walletAge: {
    isNewWallet: boolean;
    firstTransactionDate?: string;
    daysSinceFirstTransaction?: number;
  };
  timestamp: string;
}

/**
 * Error response interface
 */
export interface ErrorResponse {
  error: true;
  message: string;
  network: string;
  wallet: string;
}

/**
 * Browser-compatible Alchemy service class
 */
export class AlchemyWalletService {
  private alchemyInstances: Map<string, Alchemy> = new Map();
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || 'IPxJpELZKo_6mOQ946QK4'; // Default API key
  }

  /**
   * Get or create Alchemy instance for a network
   */
  private getAlchemyInstance(networkName: string): Alchemy {
    if (this.alchemyInstances.has(networkName)) {
      return this.alchemyInstances.get(networkName)!;
    }

    const network = SUPPORTED_NETWORKS[networkName as keyof typeof SUPPORTED_NETWORKS];
    if (!network) {
      throw new Error(`Unsupported network: ${networkName}`);
    }

    const config: AlchemyConfig = {
      apiKey: this.apiKey,
      network: network,
    };

    const alchemy = new Alchemy(config);
    this.alchemyInstances.set(networkName, alchemy);
    return alchemy;
  }

  /**
   * Validate wallet address format
   */
  private validateWalletAddress(address: string): boolean {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  }

  /**
   * Format balance for display
   */
  private formatBalance(balance: string, networkName: string): string {
    const networkConfig = NETWORK_CONFIG[networkName as keyof typeof NETWORK_CONFIG];
    if (!networkConfig) return balance;

    const balanceNum = parseFloat(balance);
    if (balanceNum === 0) return '0.0';
    
    // Format with appropriate decimal places
    return balanceNum.toFixed(4);
  }

  /**
   * Fetch wallet age information
   */
  private async fetchWalletAge(alchemy: Alchemy, walletAddress: string): Promise<WalletData['walletAge']> {
    try {
      // Get the first transaction to determine wallet age
      const transfers = await alchemy.core.getAssetTransfers({
        fromAddress: walletAddress,
        toAddress: walletAddress,
        category: ['external', 'erc20', 'erc721', 'erc1155'],
        order: 'asc',
        maxCount: 1
      });

      if (transfers.transfers.length === 0) {
        return {
          isNewWallet: true,
        };
      }

      const firstTransfer = transfers.transfers[0];
      const firstTransactionDate = new Date(firstTransfer.blockNum * 1000); // Convert block number to date
      const daysSinceFirstTransaction = Math.floor(
        (Date.now() - firstTransactionDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      return {
        isNewWallet: false,
        firstTransactionDate: firstTransactionDate.toISOString(),
        daysSinceFirstTransaction,
      };
    } catch (error) {
      logger.warn('Failed to fetch wallet age', { error: error instanceof Error ? error.message : 'Unknown error' });
      return {
        isNewWallet: true,
      };
    }
  }

  /**
   * Fetch wallet data from Alchemy API
   */
  async fetchWalletData(walletAddress: string, networkName: string): Promise<WalletData | ErrorResponse> {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(7);

    try {
      // Validate inputs
      if (!this.validateWalletAddress(walletAddress)) {
        const errorMsg = 'Invalid wallet address format. Must be a valid Ethereum address (0x...)';
        logger.warn('Invalid wallet address', { walletAddress, networkName, requestId });
        return {
          error: true,
          message: errorMsg,
          network: networkName,
          wallet: walletAddress,
        };
      }

      if (!SUPPORTED_NETWORKS[networkName as keyof typeof SUPPORTED_NETWORKS]) {
        const errorMsg = `Unsupported network: ${networkName}. Supported networks: ${Object.keys(SUPPORTED_NETWORKS).join(', ')}`;
        logger.warn('Unsupported network', { networkName, requestId });
        return {
          error: true,
          message: errorMsg,
          network: networkName,
          wallet: walletAddress,
        };
      }

      logger.info('Fetching wallet data', {
        walletAddress,
        networkName,
        requestId,
      });

      // Get Alchemy instance for the network
      const alchemy = this.getAlchemyInstance(networkName);
      const networkInfo = NETWORK_CONFIG[networkName as keyof typeof NETWORK_CONFIG];

      // Fetch wallet balance
      const balance = await alchemy.core.getBalance(walletAddress, 'latest');
      
      // Fetch transaction count
      const transactionCount = await alchemy.core.getTransactionCount(walletAddress, 'latest');

      // Fetch wallet age
      const walletAge = await this.fetchWalletAge(alchemy, walletAddress);

      // Format the balance
      const formattedBalance = this.formatBalance(balance.toString(), networkName);

      const result: WalletData = {
        network: networkName,
        wallet: walletAddress,
        balance: formattedBalance,
        symbol: networkInfo.symbol,
        transactionCount,
        walletAge,
        timestamp: new Date().toISOString(),
      };

      const duration = Date.now() - startTime;
      logger.info('Wallet data fetched successfully', {
        walletAddress,
        networkName,
        requestId,
        duration: `${duration}ms`,
        balance: formattedBalance,
        transactionCount,
      });

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      logger.error('Failed to fetch wallet data', {
        walletAddress,
        networkName,
        requestId,
        duration: `${duration}ms`,
        error: errorMessage,
      });

      return {
        error: true,
        message: `Failed to fetch wallet data: ${errorMessage}`,
        network: networkName,
        wallet: walletAddress,
      };
    }
  }
}

// Export a default instance
export const alchemyWalletService = new AlchemyWalletService();

