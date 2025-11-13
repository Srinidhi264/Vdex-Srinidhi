/**
 * BITCOIN HOOKS INDEX - COMPLETELY ISOLATED FROM EVM CODE
 * This file exports all Bitcoin-related hooks
 */

export { useBitcoinWallet } from './useBitcoinWallet';
export { useBitcoinNetworkManagement } from './useBitcoinNetworkManagement';

// Types
export type { UseBitcoinWalletReturn } from './useBitcoinWallet';
export type { UseBitcoinNetworkManagementReturn } from './useBitcoinNetworkManagement';
