/**
 * BITCOIN NETWORK CONFIGURATION - COMPLETELY ISOLATED
 * This file contains only Bitcoin network configurations
 */

import { BitcoinNetworkConfig } from './BitcoinService';

export const BITCOIN_NETWORKS: BitcoinNetworkConfig[] = [
  {
    id: 'bitcoin-mainnet',
    name: 'Bitcoin',
    symbol: 'BTC',
    rpcUrl: 'https://api.blockcypher.com/v1/btc/main',
    explorerUrl: 'https://blockstream.info',
    testnet: false,
    color: '#f7931a',
    icon: 'bitcoin-icon',
    iconComponent: 'BtcIcon'
  },
  {
    id: 'bitcoin-testnet',
    name: 'Bitcoin Testnet',
    symbol: 'tBTC',
    rpcUrl: 'https://api.blockcypher.com/v1/btc/test3',
    explorerUrl: 'https://blockstream.info/testnet',
    testnet: true,
    color: '#f7931a',
    icon: 'bitcoin-icon',
    iconComponent: 'BtcIcon'
  }
];

/**
 * Get Bitcoin network by ID
 */
export const getBitcoinNetworkById = (id: string): BitcoinNetworkConfig | undefined => {
  return BITCOIN_NETWORKS.find(network => network.id === id);
};

/**
 * Get all Bitcoin networks
 */
export const getAllBitcoinNetworks = (): BitcoinNetworkConfig[] => {
  return BITCOIN_NETWORKS;
};

/**
 * Get Bitcoin mainnet
 */
export const getBitcoinMainnet = (): BitcoinNetworkConfig => {
  return BITCOIN_NETWORKS.find(n => !n.testnet)!;
};

/**
 * Get Bitcoin testnet
 */
export const getBitcoinTestnet = (): BitcoinNetworkConfig => {
  return BITCOIN_NETWORKS.find(n => n.testnet)!;
};

/**
 * Check if network ID is Bitcoin
 */
export const isBitcoinNetwork = (networkId: string): boolean => {
  return BITCOIN_NETWORKS.some(network => network.id === networkId);
};
