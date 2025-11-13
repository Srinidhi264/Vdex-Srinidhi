-- Fix ambiguous column references in Supabase functions
-- Run this in your Supabase SQL Editor

-- Fix update_wallet_balance function
CREATE OR REPLACE FUNCTION update_wallet_balance(
  wallet_id UUID,
  network_id TEXT,
  balance NUMERIC,
  symbol TEXT DEFAULT NULL
) RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result JSON;
  formatted_balance TEXT;
  currency_symbol TEXT;
BEGIN
  -- Format balance
  formatted_balance := balance::TEXT;
  
  -- Determine currency symbol
  currency_symbol := COALESCE(symbol, 
    CASE 
      WHEN network_id = 'ethereum' THEN 'ETH'
      WHEN network_id = 'polygon' THEN 'MATIC'
      WHEN network_id = 'polygon-amoy' THEN 'POL'
      WHEN network_id = 'bsc' THEN 'BNB'
      WHEN network_id = 'arbitrum' THEN 'ETH'
      ELSE 'ETH'
    END
  );

  -- Update balance
  UPDATE wallet_network_balances
  SET 
    balance = update_wallet_balance.balance,
    balance_formatted = formatted_balance,
    symbol = currency_symbol,
    last_updated = NOW()
  WHERE wallet_network_balances.wallet_id = update_wallet_balance.wallet_id
    AND wallet_network_balances.network_id = update_wallet_balance.network_id;

  -- If no rows updated, insert new record
  IF NOT FOUND THEN
    INSERT INTO wallet_network_balances (
      wallet_id,
      network_id,
      balance,
      balance_formatted,
      symbol,
      is_active
    ) VALUES (
      wallet_id,
      network_id,
      balance,
      formatted_balance,
      currency_symbol,
      true
    );
  END IF;

  -- Return success result
  result := json_build_object(
    'success', true,
    'wallet_id', wallet_id,
    'network_id', network_id,
    'balance', balance,
    'symbol', currency_symbol,
    'message', 'Balance updated successfully'
  );

  RETURN result;
END;
$$;

-- Fix get_wallet_network_balances function
CREATE OR REPLACE FUNCTION get_wallet_network_balances(
  wallet_id UUID
) RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result JSON;
  balances JSON[];
BEGIN
  -- Get all network balances for the wallet
  SELECT array_agg(
    json_build_object(
      'network_id', network_id,
      'balance', balance,
      'balance_formatted', balance_formatted,
      'symbol', symbol,
      'usd_value', usd_value,
      'last_updated', last_updated,
      'is_active', is_active
    )
  ) INTO balances
  FROM wallet_network_balances
  WHERE wallet_network_balances.wallet_id = get_wallet_network_balances.wallet_id
    AND wallet_network_balances.is_active = true;

  -- Return result
  result := json_build_object(
    'success', true,
    'wallet_id', wallet_id,
    'balances', COALESCE(balances, '[]'::json),
    'count', COALESCE(array_length(balances, 1), 0)
  );

  RETURN result;
END;
$$;
