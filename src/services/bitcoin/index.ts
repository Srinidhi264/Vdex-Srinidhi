/**
 * BITCOIN SERVICES INDEX - COMPLETELY ISOLATED FROM EVM CODE
 * This file exports all Bitcoin-related services and types
 */

// Services
export { BitcoinService } from './BitcoinService';
export { BitcoinWalletService } from './BitcoinWalletService';

// Networks
export { 
  BITCOIN_NETWORKS,
  getBitcoinNetworkById,
  getAllBitcoinNetworks,
  getBitcoinMainnet,
  getBitcoinTestnet,
  isBitcoinNetwork
} from './BitcoinNetworks';

// Types
export type { 
  BitcoinTransaction,
  BitcoinBalance,
  BitcoinNetworkConfig
} from './BitcoinService';

export type {
  BitcoinWalletData,
  BitcoinWalletGenerationData
} from './BitcoinWalletService';
