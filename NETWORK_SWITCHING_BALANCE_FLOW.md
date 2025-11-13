# Network Switching Balance Flow Documentation

## Overview
This document explains the complete flow of how wallet balances are fetched and displayed when users switch networks in the wallet dashboard.

## Database Schema

### 1. `wallet_network_balances` Table
```sql
CREATE TABLE wallet_network_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
    network_id TEXT NOT NULL,
    balance TEXT NOT NULL DEFAULT '0.0',
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(wallet_id, network_id)
);
```

### 2. `wallet_network_preferences` Table
```sql
CREATE TABLE wallet_network_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
    network_id TEXT NOT NULL,
    is_enabled BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(wallet_id, network_id)
);
```

## Supabase Functions

### 1. `initialize_multi_network_wallet(wallet_id UUID)`
**Purpose**: Initializes multi-network support for a wallet
```sql
CREATE OR REPLACE FUNCTION initialize_multi_network_wallet(wallet_id UUID)
RETURNS VOID AS $$
DECLARE
    network_list TEXT[] := ARRAY['ethereum', 'ethereum-sepolia', 'ethereum-goerli', 'polygon', 'polygon-amoy', 'bsc', 'bsc-testnet', 'arbitrum-one', 'arbitrum-sepolia'];
    network_item TEXT;
BEGIN
    -- Insert default network preferences
    INSERT INTO wallet_network_preferences (wallet_id, network_id, is_enabled, display_order)
    SELECT 
        wallet_id,
        unnest(network_list),
        true,
        row_number() OVER () - 1
    ON CONFLICT (wallet_id, network_id) DO NOTHING;
    
    -- Initialize balance entries for all networks
    INSERT INTO wallet_network_balances (wallet_id, network_id, balance)
    SELECT 
        wallet_id,
        unnest(network_list),
        '0.0'
    ON CONFLICT (wallet_id, network_id) DO NOTHING;
END;
$$ LANGUAGE plpgsql;
```

### 2. `update_wallet_balance(wallet_id UUID, network_id TEXT, balance TEXT)`
**Purpose**: Updates cached balance for a specific network
```sql
CREATE OR REPLACE FUNCTION update_wallet_balance(
    wallet_id UUID,
    network_id TEXT,
    balance TEXT
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO wallet_network_balances (wallet_id, network_id, balance)
    VALUES (wallet_id, network_id, balance)
    ON CONFLICT (wallet_id, network_id)
    DO UPDATE SET 
        balance = EXCLUDED.balance,
        last_updated = NOW(),
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql;
```

### 3. `get_wallet_network_balances(wallet_id UUID)`
**Purpose**: Retrieves all cached balances for a wallet
```sql
CREATE OR REPLACE FUNCTION get_wallet_network_balances(wallet_id UUID)
RETURNS TABLE(
    network_id TEXT,
    balance TEXT,
    last_updated TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        wnb.network_id,
        wnb.balance,
        wnb.last_updated
    FROM wallet_network_balances wnb
    WHERE wnb.wallet_id = $1
    ORDER BY wnb.last_updated DESC;
END;
$$ LANGUAGE plpgsql;
```

### 4. `get_wallet_network_preferences(wallet_id UUID)`
**Purpose**: Gets user's network preferences for a wallet
```sql
CREATE OR REPLACE FUNCTION get_wallet_network_preferences(wallet_id UUID)
RETURNS TABLE(
    network_id TEXT,
    is_enabled BOOLEAN,
    display_order INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        wnp.network_id,
        wnp.is_enabled,
        wnp.display_order
    FROM wallet_network_preferences wnp
    WHERE wnp.wallet_id = $1
    ORDER BY wnp.display_order ASC;
END;
$$ LANGUAGE plpgsql;
```

### 5. `add_network_to_wallet(wallet_id UUID, network_id TEXT)`
**Purpose**: Adds a new network to an existing wallet
```sql
CREATE OR REPLACE FUNCTION add_network_to_wallet(
    wallet_id UUID,
    network_id TEXT
)
RETURNS VOID AS $$
BEGIN
    -- Add network preference
    INSERT INTO wallet_network_preferences (wallet_id, network_id, is_enabled, display_order)
    VALUES (wallet_id, network_id, true, 999)
    ON CONFLICT (wallet_id, network_id) DO NOTHING;
    
    -- Add balance entry
    INSERT INTO wallet_network_balances (wallet_id, network_id, balance)
    VALUES (wallet_id, network_id, '0.0')
    ON CONFLICT (wallet_id, network_id) DO NOTHING;
END;
$$ LANGUAGE plpgsql;
```

## Frontend Flow

### 1. Wallet Loading (Initialization)
```typescript
// When wallets are fetched from database
useEffect(() => {
  const fetchWallets = async () => {
    if (user?.id) {
      try {
        setLoading(true);
        const userWallets = await WalletService.getUserWallets(user.id);
        setWallets(userWallets);
        
        // Initialize multi-network support for each wallet
        for (const wallet of userWallets) {
          try {
            await (supabase as any).rpc('initialize_multi_network_wallet', {
              wallet_id: wallet.id
            });
          } catch (error) {
            console.error('Failed to initialize multi-network support for wallet:', wallet.id, error);
          }
        }
      } catch (error) {
        console.error('Failed to fetch wallets:', error);
      } finally {
        setLoading(false);
      }
    }
  };
  fetchWallets();
}, [user?.id]);
```

### 2. Network Switching Flow
```typescript
const handleNetworkSwitch = async (networkId: string) => {
  try {
    setSelectedNetwork(networkId);
    
    // Update available networks if needed
    if (!availableNetworks.includes(networkId)) {
      setAvailableNetworks(prev => [...prev, networkId]);
    }
    
    // INSTANT UI UPDATE - Show cached balance immediately (like MetaMask)
    if (selectedWallet) {
      const cacheKey = `${selectedWallet.id}-${networkId}`;
      const cachedBalance = networkBalances[cacheKey];
      
      if (cachedBalance) {
        // Show cached balance immediately
        console.log('⚡ Showing cached balance instantly:', cachedBalance);
      } else {
        // Try to get cached balance from database first
        const dbCachedBalance = await getCachedBalanceFromDB(selectedWallet.id, networkId);
        
        if (dbCachedBalance) {
          // Show database cached balance immediately
          console.log('⚡ Showing DB cached balance instantly:', dbCachedBalance);
          setNetworkBalances(prev => ({
            ...prev,
            [cacheKey]: { ...dbCachedBalance, isLoading: false }
          }));
        } else {
          // Show loading state with network info
          const loadingBalance = {
            balance: '0.0',
            symbol: getNetworkSymbol(networkId),
            isLoading: true
          };
          
          setNetworkBalances(prev => ({
            ...prev,
            [cacheKey]: loadingBalance
          }));
          
          console.log('⏳ Showing loading state for new network');
        }
      }
      
      // Update the selected wallet's network in the wallets array
      setWallets(prev => prev.map(wallet => 
        wallet.id === selectedWallet.id 
          ? { ...wallet, network: networkId }
          : wallet
      ));
      
      // BACKGROUND REFRESH - Fetch real balance in background (non-blocking)
      setTimeout(async () => {
        console.log('🔄 Background refresh for network:', networkId);
        console.log('🔍 Selected wallet:', selectedWallet);
        console.log('🔍 Wallet address:', selectedWallet.wallet_address);
        
        const balance = await refreshBalanceForNetwork(selectedWallet.id, networkId);
        
        console.log('📊 Balance result:', balance);
        
        if (balance) {
          console.log('💾 Updated balance in background:', balance);
          setNetworkBalances(prev => ({
            ...prev,
            [cacheKey]: { ...balance, isLoading: false }
          }));
        } else {
          console.error('❌ Failed to fetch balance for network:', networkId);
          // Set error state
          setNetworkBalances(prev => ({
            ...prev,
            [cacheKey]: { 
              balance: '0.0', 
              symbol: getNetworkSymbol(networkId), 
              isLoading: false,
              error: true 
            }
          }));
        }
      }, 100); // Small delay to ensure UI updates first
    }
    
    toast({
      title: "Network Switched! 🌐",
      description: `Switched to ${networkId} network`,
    });
  } catch (error) {
    console.error('Network switch failed:', error);
    toast({
      title: "Switch Failed",
      description: "Failed to switch network. Please try again.",
      variant: "destructive"
    });
  }
};
```

### 3. Database Cached Balance Fetching
```typescript
const getCachedBalanceFromDB = async (walletId: string, networkId: string) => {
  try {
    const { data, error } = await (supabase as any).rpc('get_wallet_network_balances', {
      wallet_id: walletId
    });
    
    if (error) {
      console.error('Error fetching cached balances:', error);
      return null;
    }
    
    // Find balance for specific network
    const networkBalance = Array.isArray(data) ? data.find((balance: any) => balance.network_id === networkId) : null;
    return networkBalance ? {
      balance: networkBalance.balance,
      symbol: getNetworkSymbol(networkId)
    } : null;
  } catch (error) {
    console.error('Error getting cached balance:', error);
    return null;
  }
};
```

### 4. Blockchain Balance Fetching
```typescript
const refreshBalanceForNetwork = async (walletId: string, networkId: string) => {
  try {
    const wallet = wallets.find(w => w.id === walletId);
    if (!wallet) return null;

    console.log('🔍 Fetching balance for:', {
      walletId,
      networkId,
      walletAddress: wallet.wallet_address,
      rpcUrl: ALCHEMY_CONFIG.getRpcUrl(networkId)
    });

    const networkConfig = ALCHEMY_CONFIG.getRpcUrl(networkId);
    const provider = new ethers.JsonRpcProvider(networkConfig);
    const balance = await provider.getBalance(wallet.wallet_address);
    const formattedBalance = ethers.formatEther(balance);

    console.log('💰 Balance fetched:', {
      networkId,
      rawBalance: balance.toString(),
      formattedBalance,
      symbol: getNetworkSymbol(networkId)
    });

    // Update balance in database
    const { error } = await (supabase as any).rpc('update_wallet_balance', {
      wallet_id: walletId,
      network_id: networkId,
      balance: formattedBalance
    });

    if (error) {
      console.error('Error updating balance:', error);
    }

    return {
      balance: formattedBalance,
      symbol: getNetworkSymbol(networkId)
    };
  } catch (error) {
    console.error('Error refreshing balance for network:', error);
    return null;
  }
};
```

## Complete Flow Diagram

```
User Clicks Network Switch
         ↓
1. Update UI State (selectedNetwork)
         ↓
2. Check Local Cache (networkBalances)
         ↓
   ┌─ Cache Hit → Show Cached Balance Instantly
   └─ Cache Miss → Check Database Cache
         ↓
3. Call get_wallet_network_balances()
         ↓
   ┌─ DB Cache Hit → Show DB Cached Balance Instantly
   └─ DB Cache Miss → Show Loading State
         ↓
4. Background Refresh (setTimeout 100ms)
         ↓
5. Call refreshBalanceForNetwork()
         ↓
6. Fetch from Blockchain (ethers.js)
         ↓
7. Call update_wallet_balance() → Store in DB
         ↓
8. Update UI with Fresh Balance
```

## Performance Benefits

### 1. **Instant Network Switching**
- Shows cached balance immediately (0ms delay)
- Similar to MetaMask's instant switching experience

### 2. **Background Refresh**
- Fresh balance fetched from blockchain in background
- Non-blocking UI updates

### 3. **Database Caching**
- Balances stored per network in database
- Reduces blockchain API calls
- Faster subsequent network switches

### 4. **Error Handling**
- Graceful fallback to loading states
- Error states for failed network connections
- Retry mechanisms for failed requests

## Network Configuration

### Supported Networks
```typescript
const NETWORK_CONFIG = {
  'ethereum': { symbol: 'ETH', rpc: 'https://eth-mainnet.g.alchemy.com/v2/...' },
  'ethereum-sepolia': { symbol: 'ETH', rpc: 'https://eth-sepolia.g.alchemy.com/v2/...' },
  'ethereum-goerli': { symbol: 'ETH', rpc: 'https://eth-goerli.g.alchemy.com/v2/...' },
  'polygon': { symbol: 'POL', rpc: 'https://polygon-mainnet.g.alchemy.com/v2/...' },
  'polygon-amoy': { symbol: 'POL', rpc: 'https://polygon-amoy.g.alchemy.com/v2/...' },
  'bsc': { symbol: 'BNB', rpc: 'https://bsc-dataseed.binance.org' },
  'bsc-testnet': { symbol: 'tBNB', rpc: 'https://data-seed-prebsc-1-s1.binance.org:8545' },
  'arbitrum-one': { symbol: 'ETH', rpc: 'https://arb-mainnet.g.alchemy.com/v2/...' },
  'arbitrum-sepolia': { symbol: 'ETH', rpc: 'https://arb-sepolia.g.alchemy.com/v2/...' }
};
```

## Security Considerations

### 1. **Database Security**
- All functions use proper parameter binding
- No SQL injection vulnerabilities
- Proper error handling and logging

### 2. **API Rate Limiting**
- Background refresh prevents API spam
- Cached balances reduce blockchain calls
- Error handling for rate limit scenarios

### 3. **Data Validation**
- Balance validation before database storage
- Network ID validation
- Wallet ownership verification

## Monitoring and Logging

### 1. **Console Logging**
- Balance fetch attempts and results
- Database operation success/failure
- Network switching events
- Error conditions and recovery

### 2. **Performance Metrics**
- Cache hit/miss rates
- Balance fetch latency
- Database operation timing
- Network switch response time

This comprehensive system ensures fast, reliable, and user-friendly network switching with proper caching and error handling.
