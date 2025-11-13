/**
 * Alchemy SDK Integration for AML Risk Check System
 * @fileoverview Production-ready Alchemy SDK integration for wallet data fetching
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
 * Wallet data response interface
 */
export interface WalletData {
  network: string;
  wallet: string;
  balance: string;
  transactionCount: number;
  walletAge: {
    firstTransactionBlock: number;
    firstTransactionTimestamp: string;
    ageInDays: number;
    ageInYears: number;
    isNewWallet: boolean;
  };
  networkInfo: {
    name: string;
    symbol: string;
    explorer: string;
  };
  timestamp: string;
}

/**
 * Error response interface
 */
export interface ErrorResponse {
  error: true;
  message: string;
  network?: string;
  wallet?: string;
}

/**
 * Alchemy service class for wallet data fetching
 */
export class AlchemyWalletService {
  private alchemyInstances: Map<string, Alchemy> = new Map();
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.ALCHEMY_API_KEY || '';
    
    if (!this.apiKey) {
      throw new Error('Alchemy API key is required. Set ALCHEMY_API_KEY environment variable.');
    }

    // Initialize Alchemy instances for all supported networks
    this.initializeAlchemyInstances();
    
    logger.info('AlchemyWalletService initialized', {
      supportedNetworks: Object.keys(SUPPORTED_NETWORKS),
      apiKeyPrefix: this.apiKey.substring(0, 8) + '...',
    });
  }

  /**
   * Initialize Alchemy instances for all supported networks
   */
  private initializeAlchemyInstances(): void {
    Object.entries(SUPPORTED_NETWORKS).forEach(([networkName, network]) => {
      try {
        const config: AlchemyConfig = {
          apiKey: this.apiKey,
          network: network,
        };

        const alchemy = new Alchemy(config);
        this.alchemyInstances.set(networkName, alchemy);
        
        logger.debug(`Alchemy instance created for ${networkName}`, {
          network: networkName,
          alchemyNetwork: network,
        });
      } catch (error) {
        logger.error(`Failed to initialize Alchemy for ${networkName}`, error as Error);
      }
    });
  }

  /**
   * Get Alchemy instance for a specific network
   */
  private getAlchemyInstance(networkName: string): Alchemy {
    const instance = this.alchemyInstances.get(networkName);
    if (!instance) {
      throw new Error(`Unsupported network: ${networkName}. Supported networks: ${Object.keys(SUPPORTED_NETWORKS).join(', ')}`);
    }
    return instance;
  }

  /**
   * Validate wallet address format
   */
  private validateWalletAddress(address: string): boolean {
    if (!address || typeof address !== 'string') {
      return false;
    }
    
    // Basic Ethereum address validation (0x followed by 40 hex characters)
    const ethereumRegex = /^0x[a-fA-F0-9]{40}$/;
    return ethereumRegex.test(address);
  }

  /**
   * Convert Wei to human-readable format
   */
  private formatBalance(weiBalance: string, networkName: string): string {
    const networkInfo = NETWORK_CONFIG[networkName as keyof typeof NETWORK_CONFIG];
    if (!networkInfo) {
      throw new Error(`Unknown network configuration for ${networkName}`);
    }

    const balanceInEther = parseFloat(weiBalance) / Math.pow(10, networkInfo.decimals);
    return `${balanceInEther.toFixed(6)} ${networkInfo.symbol}`;
  }

  /**
   * Fetch wallet age by finding the first transaction
   */
  private async fetchWalletAge(alchemy: Alchemy, walletAddress: string): Promise<WalletData['walletAge']> {
    try {
      // Get the latest block number
      const latestBlock = await alchemy.core.getBlockNumber();
      
      // Search for the first transaction by checking blocks in reverse order
      // We'll use a binary search approach for efficiency
      let firstBlock = 0;
      let lastBlock = latestBlock;
      let firstTransactionBlock = latestBlock;
      let firstTransactionTimestamp = '';

      // Check if wallet has any transactions
      const transactionCount = await alchemy.core.getTransactionCount(walletAddress, 'latest');
      if (transactionCount === 0) {
        // No transactions, wallet is new
        const currentTime = new Date();
        return {
          firstTransactionBlock: latestBlock,
          firstTransactionTimestamp: currentTime.toISOString(),
          ageInDays: 0,
          ageInYears: 0,
          isNewWallet: true,
        };
      }

      // Binary search to find the first block with transactions
      while (firstBlock <= lastBlock) {
        const midBlock = Math.floor((firstBlock + lastBlock) / 2);
        
        try {
          const block = await alchemy.core.getBlock(midBlock);
          if (!block) {
            lastBlock = midBlock - 1;
            continue;
          }

          // Check if this block contains transactions from our wallet
          const hasTransaction = block.transactions.some(tx => 
            tx.from?.toLowerCase() === walletAddress.toLowerCase() || 
            tx.to?.toLowerCase() === walletAddress.toLowerCase()
          );

          if (hasTransaction) {
            firstTransactionBlock = midBlock;
            firstTransactionTimestamp = new Date(block.timestamp * 1000).toISOString();
            lastBlock = midBlock - 1;
          } else {
            firstBlock = midBlock + 1;
          }
        } catch (error) {
          // If block doesn't exist, move to next block
          lastBlock = midBlock - 1;
        }
      }

      // Calculate age
      const firstTransactionDate = new Date(firstTransactionTimestamp);
      const currentDate = new Date();
      const ageInMs = currentDate.getTime() - firstTransactionDate.getTime();
      const ageInDays = Math.floor(ageInMs / (1000 * 60 * 60 * 24));
      const ageInYears = ageInDays / 365.25;

      return {
        firstTransactionBlock,
        firstTransactionTimestamp,
        ageInDays,
        ageInYears: parseFloat(ageInYears.toFixed(2)),
        isNewWallet: ageInDays < 30, // Consider wallets less than 30 days old as "new"
      };

    } catch (error) {
      logger.warn('Failed to fetch wallet age, using fallback', error as Error, {
        walletAddress,
      });

      // Fallback: assume wallet is new if we can't determine age
      const currentTime = new Date();
      return {
        firstTransactionBlock: 0,
        firstTransactionTimestamp: currentTime.toISOString(),
        ageInDays: 0,
        ageInYears: 0,
        isNewWallet: true,
      };
    }
  }

  /**
   * Fetch wallet data from Alchemy API
   * @param walletAddress - The wallet address to fetch data for
   * @param networkName - The blockchain network name (ethereum, polygon, arbitrum, optimism)
   * @returns Promise<WalletData | ErrorResponse>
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
        transactionCount,
        walletAge,
        networkInfo: {
          name: networkInfo.name,
          symbol: networkInfo.symbol,
          explorer: networkInfo.explorer,
        },
        timestamp: new Date().toISOString(),
      };

      const duration = Date.now() - startTime;
      logger.info('Wallet data fetched successfully', {
        walletAddress,
        networkName,
        balance: formattedBalance,
        transactionCount,
        walletAge: {
          ageInDays: walletAge.ageInDays,
          ageInYears: walletAge.ageInYears,
          isNewWallet: walletAge.isNewWallet,
        },
        duration,
        requestId,
      });

      return result;

    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      logger.error('Failed to fetch wallet data', error as Error, {
        walletAddress,
        networkName,
        duration,
        requestId,
      });

      return {
        error: true,
        message: `Failed to fetch wallet data: ${errorMessage}`,
        network: networkName,
        wallet: walletAddress,
      };
    }
  }

  /**
   * Get supported networks
   */
  getSupportedNetworks(): string[] {
    return Object.keys(SUPPORTED_NETWORKS);
  }

  /**
   * Get network configuration
   */
  getNetworkConfig(networkName: string) {
    return NETWORK_CONFIG[networkName as keyof typeof NETWORK_CONFIG];
  }

  /**
   * Health check for Alchemy service
   */
  async healthCheck(): Promise<{ healthy: boolean; networks: Record<string, boolean> }> {
    const networkStatus: Record<string, boolean> = {};
    
    for (const networkName of Object.keys(SUPPORTED_NETWORKS)) {
      try {
        const alchemy = this.getAlchemyInstance(networkName);
        // Simple health check by getting the latest block number
        await alchemy.core.getBlockNumber();
        networkStatus[networkName] = true;
      } catch (error) {
        logger.warn(`Health check failed for ${networkName}`, error as Error);
        networkStatus[networkName] = false;
      }
    }

    const healthy = Object.values(networkStatus).every(status => status);
    
    return {
      healthy,
      networks: networkStatus,
    };
  }
}

/**
 * Create a singleton instance of AlchemyWalletService
 */
let alchemyServiceInstance: AlchemyWalletService | null = null;

export const createAlchemyService = (apiKey?: string): AlchemyWalletService => {
  if (!alchemyServiceInstance) {
    alchemyServiceInstance = new AlchemyWalletService(apiKey);
  }
  return alchemyServiceInstance;
};

/**
 * Get the singleton instance
 */
export const getAlchemyService = (): AlchemyWalletService => {
  if (!alchemyServiceInstance) {
    throw new Error('Alchemy service not initialized. Call createAlchemyService() first.');
  }
  return alchemyServiceInstance;
};

// Export types for external use
export type { WalletData, ErrorResponse };
export { SUPPORTED_NETWORKS, NETWORK_CONFIG };

/**
 * Working example demonstrating the fetchWalletData function
 * This example fetches data for a real wallet address on Ethereum mainnet
 */
async function demonstrateUsage() {
  try {
    console.log('🚀 Alchemy SDK Integration Demo');
    console.log('================================');
    
    // Initialize the service
    const alchemyService = createAlchemyService();
    
    // Example wallet address (Vitalik Buterin's wallet)
    const exampleWallet = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
    const network = 'ethereum';
    
    console.log(`\n📊 Fetching data for wallet: ${exampleWallet}`);
    console.log(`🌐 Network: ${network}`);
    console.log('\n⏳ Fetching data...\n');
    
    // Fetch wallet data
    const result = await alchemyService.fetchWalletData(exampleWallet, network);
    
    if ('error' in result) {
      console.error('❌ Error:', result.message);
      return;
    }
    
    // Display results
    console.log('✅ Wallet Data Retrieved Successfully!');
    console.log('=====================================');
    console.log(`Network: ${result.networkInfo.name}`);
    console.log(`Wallet: ${result.wallet}`);
    console.log(`Balance: ${result.balance}`);
    console.log(`Transaction Count: ${result.transactionCount}`);
    console.log(`Wallet Age: ${result.walletAge.ageInDays} days (${result.walletAge.ageInYears} years)`);
    console.log(`First Transaction: ${result.walletAge.firstTransactionTimestamp}`);
    console.log(`Is New Wallet: ${result.walletAge.isNewWallet ? 'Yes' : 'No'}`);
    console.log(`Explorer: ${result.networkInfo.explorer}`);
    console.log(`Timestamp: ${result.timestamp}`);
    
    // Test with different networks
    console.log('\n🔄 Testing other networks...\n');
    
    const networks = ['polygon', 'arbitrum', 'optimism'];
    for (const net of networks) {
      console.log(`Testing ${net}...`);
      const testResult = await alchemyService.fetchWalletData(exampleWallet, net);
      if ('error' in testResult) {
        console.log(`  ❌ ${testResult.message}`);
      } else {
        console.log(`  ✅ Balance: ${testResult.balance}`);
      }
    }
    
    // Health check
    console.log('\n🏥 Health Check');
    console.log('===============');
    const health = await alchemyService.healthCheck();
    console.log(`Overall Health: ${health.healthy ? '✅ Healthy' : '❌ Unhealthy'}`);
    Object.entries(health.networks).forEach(([network, status]) => {
      console.log(`${network}: ${status ? '✅' : '❌'}`);
    });
    
  } catch (error) {
    console.error('💥 Demo failed:', error);
  }
}

// Run the demo if this file is executed directly
if (require.main === module) {
  demonstrateUsage();
}

export default AlchemyWalletService;
