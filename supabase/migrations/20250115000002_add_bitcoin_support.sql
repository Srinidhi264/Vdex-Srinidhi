-- Add Bitcoin support to existing tables
-- This migration adds Bitcoin network support without breaking existing EVM functionality

-- Add network_type column to wallet_network_balances to distinguish EVM vs Bitcoin
ALTER TABLE wallet_network_balances 
ADD COLUMN IF NOT EXISTS network_type VARCHAR(20) DEFAULT 'evm';

-- Add Bitcoin-specific columns
ALTER TABLE wallet_network_balances 
ADD COLUMN IF NOT EXISTS unconfirmed_balance DECIMAL(20,8) DEFAULT 0,
ADD COLUMN IF NOT EXISTS final_balance DECIMAL(20,8) DEFAULT 0;

-- Update existing records to have 'evm' type
UPDATE wallet_network_balances 
SET network_type = 'evm' 
WHERE network_type IS NULL;

-- Add Bitcoin networks to the CHECK constraint
ALTER TABLE wallet_network_balances 
DROP CONSTRAINT IF EXISTS wallet_network_balances_network_id_check;

ALTER TABLE wallet_network_balances 
ADD CONSTRAINT wallet_network_balances_network_id_check 
CHECK (network_id IN (
  'ethereum', 'polygon', 'bsc', 'arbitrum', 'optimism', 'base',
  'sepolia', 'polygon-mumbai', 'bsc-testnet', 'arbitrum-sepolia', 'optimism-sepolia', 'base-sepolia',
  'bitcoin-mainnet', 'bitcoin-testnet'
));

-- Update wallet_network_preferences table
ALTER TABLE wallet_network_preferences 
DROP CONSTRAINT IF EXISTS wallet_network_preferences_network_id_check;

ALTER TABLE wallet_network_preferences 
ADD CONSTRAINT wallet_network_preferences_network_id_check 
CHECK (network_id IN (
  'ethereum', 'polygon', 'bsc', 'arbitrum', 'optimism', 'base',
  'sepolia', 'polygon-mumbai', 'bsc-testnet', 'arbitrum-sepolia', 'optimism-sepolia', 'base-sepolia',
  'bitcoin-mainnet', 'bitcoin-testnet'
));

-- Create Bitcoin transaction tracking table
CREATE TABLE IF NOT EXISTS bitcoin_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_id UUID REFERENCES generated_wallets(id) ON DELETE CASCADE,
  network_id VARCHAR(50) NOT NULL,
  tx_hash VARCHAR(64) NOT NULL,
  from_address VARCHAR(100),
  to_address VARCHAR(100),
  value DECIMAL(20,8) NOT NULL,
  fee DECIMAL(20,8) DEFAULT 0,
  block_height INTEGER,
  confirmations INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'pending',
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for Bitcoin transactions
CREATE INDEX IF NOT EXISTS idx_bitcoin_transactions_wallet_id ON bitcoin_transactions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_bitcoin_transactions_network_id ON bitcoin_transactions(network_id);
CREATE INDEX IF NOT EXISTS idx_bitcoin_transactions_tx_hash ON bitcoin_transactions(tx_hash);
CREATE INDEX IF NOT EXISTS idx_bitcoin_transactions_timestamp ON bitcoin_transactions(timestamp);

-- Enable RLS for Bitcoin transactions
ALTER TABLE bitcoin_transactions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for Bitcoin transactions
CREATE POLICY "Users can view their own Bitcoin transactions" ON bitcoin_transactions
  FOR SELECT USING (
    wallet_id IN (
      SELECT id FROM generated_wallets WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own Bitcoin transactions" ON bitcoin_transactions
  FOR INSERT WITH CHECK (
    wallet_id IN (
      SELECT id FROM generated_wallets WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own Bitcoin transactions" ON bitcoin_transactions
  FOR UPDATE USING (
    wallet_id IN (
      SELECT id FROM generated_wallets WHERE user_id = auth.uid()
    )
  );

-- Create function to update Bitcoin wallet balance
CREATE OR REPLACE FUNCTION update_bitcoin_wallet_balance(
  wallet_id UUID,
  network_id VARCHAR(50),
  balance DECIMAL(20,8),
  unconfirmed_balance DECIMAL(20,8) DEFAULT 0,
  final_balance DECIMAL(20,8) DEFAULT 0
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update or insert Bitcoin balance
  INSERT INTO wallet_network_balances (
    wallet_id, 
    network_id, 
    balance, 
    unconfirmed_balance, 
    final_balance,
    network_type,
    updated_at
  )
  VALUES (
    wallet_id, 
    network_id, 
    balance, 
    unconfirmed_balance, 
    final_balance,
    'bitcoin',
    NOW()
  )
  ON CONFLICT (wallet_id, network_id) 
  DO UPDATE SET
    balance = EXCLUDED.balance,
    unconfirmed_balance = EXCLUDED.unconfirmed_balance,
    final_balance = EXCLUDED.final_balance,
    network_type = 'bitcoin',
    updated_at = NOW();
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION update_bitcoin_wallet_balance TO authenticated;

-- Create function to get Bitcoin wallet balances
CREATE OR REPLACE FUNCTION get_bitcoin_wallet_balances(wallet_id UUID)
RETURNS TABLE (
  network_id VARCHAR(50),
  balance DECIMAL(20,8),
  unconfirmed_balance DECIMAL(20,8),
  final_balance DECIMAL(20,8),
  updated_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    wnb.network_id,
    wnb.balance,
    wnb.unconfirmed_balance,
    wnb.final_balance,
    wnb.updated_at
  FROM wallet_network_balances wnb
  WHERE wnb.wallet_id = get_bitcoin_wallet_balances.wallet_id
    AND wnb.network_type = 'bitcoin';
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION get_bitcoin_wallet_balances TO authenticated;
