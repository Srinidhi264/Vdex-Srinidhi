-- Create tables for multi-network wallet management
-- Migration: 20250115000001_create_multi_network_tables.sql

-- Table for storing wallet balances across different networks
CREATE TABLE public.wallet_network_balances (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_id uuid NOT NULL REFERENCES public.generated_wallets(id) ON DELETE CASCADE,
  network_id text NOT NULL,
  balance numeric(78, 18) DEFAULT 0,
  balance_formatted text DEFAULT '0.0',
  symbol text NOT NULL DEFAULT 'ETH',
  usd_value numeric(20, 2) DEFAULT 0,
  last_updated timestamp with time zone DEFAULT now(),
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  
  -- Unique constraint to prevent duplicate network balances for same wallet
  UNIQUE(wallet_id, network_id)
);

-- Table for storing wallet network preferences
CREATE TABLE public.wallet_network_preferences (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_id uuid NOT NULL REFERENCES public.generated_wallets(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  preferred_network text NOT NULL DEFAULT 'ethereum',
  available_networks text[] DEFAULT ARRAY['ethereum'],
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  
  -- Unique constraint to prevent duplicate preferences for same wallet/user
  UNIQUE(wallet_id, user_id)
);

-- Enable RLS on both tables
ALTER TABLE public.wallet_network_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_network_preferences ENABLE ROW LEVEL SECURITY;

-- RLS Policies for wallet_network_balances
CREATE POLICY "Users can view their own wallet balances" ON public.wallet_network_balances
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.generated_wallets gw 
      WHERE gw.id = wallet_network_balances.wallet_id 
      AND gw.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own wallet balances" ON public.wallet_network_balances
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.generated_wallets gw 
      WHERE gw.id = wallet_network_balances.wallet_id 
      AND gw.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own wallet balances" ON public.wallet_network_balances
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.generated_wallets gw 
      WHERE gw.id = wallet_network_balances.wallet_id 
      AND gw.user_id = auth.uid()
    )
  );

-- RLS Policies for wallet_network_preferences
CREATE POLICY "Users can view their own network preferences" ON public.wallet_network_preferences
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own network preferences" ON public.wallet_network_preferences
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own network preferences" ON public.wallet_network_preferences
  FOR UPDATE USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX idx_wallet_network_balances_wallet_id ON public.wallet_network_balances(wallet_id);
CREATE INDEX idx_wallet_network_balances_network_id ON public.wallet_network_balances(network_id);
CREATE INDEX idx_wallet_network_balances_active ON public.wallet_network_balances(is_active);

CREATE INDEX idx_wallet_network_preferences_wallet_id ON public.wallet_network_preferences(wallet_id);
CREATE INDEX idx_wallet_network_preferences_user_id ON public.wallet_network_preferences(user_id);
CREATE INDEX idx_wallet_network_preferences_active ON public.wallet_network_preferences(is_active);

-- Add check constraints for network_id values
ALTER TABLE public.wallet_network_balances 
ADD CONSTRAINT check_network_id 
CHECK (network_id IN ('ethereum', 'ethereum-sepolia', 'ethereum-goerli', 'polygon', 'polygon-amoy', 'arbitrum', 'arbitrum-sepolia', 'bsc', 'bsc-testnet'));

ALTER TABLE public.wallet_network_preferences 
ADD CONSTRAINT check_preferred_network 
CHECK (preferred_network IN ('ethereum', 'ethereum-sepolia', 'ethereum-goerli', 'polygon', 'polygon-amoy', 'arbitrum', 'arbitrum-sepolia', 'bsc', 'bsc-testnet'));

-- Add check constraint for available_networks array
ALTER TABLE public.wallet_network_preferences 
ADD CONSTRAINT check_available_networks 
CHECK (
  array_length(available_networks, 1) > 0 
  AND available_networks <@ ARRAY['ethereum', 'ethereum-sepolia', 'ethereum-goerli', 'polygon', 'polygon-amoy', 'arbitrum', 'arbitrum-sepolia', 'bsc', 'bsc-testnet']
);
