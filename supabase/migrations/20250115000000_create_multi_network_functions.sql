-- Create functions for multi-network wallet management
-- Migration: 20250115000000_create_multi_network_functions.sql

-- Function to initialize multi-network wallet
CREATE OR REPLACE FUNCTION initialize_multi_network_wallet(
  wallet_id UUID,
  user_id UUID,
  initial_network TEXT DEFAULT 'ethereum'
) RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result JSON;
BEGIN
  -- Insert initial network balance record
  INSERT INTO wallet_network_balances (
    wallet_id,
    network_id,
    balance,
    balance_formatted,
    symbol,
    is_active
  ) VALUES (
    wallet_id,
    initial_network,
    0,
    '0.0',
    CASE 
      WHEN initial_network = 'ethereum' THEN 'ETH'
      WHEN initial_network = 'polygon' THEN 'MATIC'
      WHEN initial_network = 'bsc' THEN 'BNB'
      WHEN initial_network = 'arbitrum' THEN 'ETH'
      ELSE 'ETH'
    END,
    true
  )
  ON CONFLICT (wallet_id, network_id) DO NOTHING;

  -- Insert network preferences
  INSERT INTO wallet_network_preferences (
    wallet_id,
    user_id,
    preferred_network,
    available_networks,
    is_active
  ) VALUES (
    wallet_id,
    user_id,
    initial_network,
    ARRAY[initial_network],
    true
  )
  ON CONFLICT (wallet_id, user_id) DO NOTHING;

  -- Return success response
  result := json_build_object(
    'success', true,
    'wallet_id', wallet_id,
    'initial_network', initial_network,
    'message', 'Multi-network wallet initialized successfully'
  );

  RETURN result;
END;
$$;

-- Function to add new network to existing wallet
CREATE OR REPLACE FUNCTION add_network_to_wallet(
  wallet_id UUID,
  network_id TEXT
) RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result JSON;
  wallet_exists BOOLEAN;
BEGIN
  -- Check if wallet exists
  SELECT EXISTS(SELECT 1 FROM generated_wallets WHERE id = wallet_id) INTO wallet_exists;
  
  IF NOT wallet_exists THEN
    result := json_build_object(
      'success', false,
      'error', 'Wallet not found'
    );
    RETURN result;
  END IF;

  -- Add new network balance record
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
    0,
    '0.0',
    CASE 
      WHEN network_id = 'ethereum' THEN 'ETH'
      WHEN network_id = 'polygon' THEN 'MATIC'
      WHEN network_id = 'bsc' THEN 'BNB'
      WHEN network_id = 'arbitrum' THEN 'ETH'
      ELSE 'ETH'
    END,
    true
  )
  ON CONFLICT (wallet_id, network_id) DO NOTHING;

  -- Update available networks in preferences
  UPDATE wallet_network_preferences
  SET available_networks = array_append(available_networks, network_id)
  WHERE wallet_id = add_network_to_wallet.wallet_id
    AND NOT (network_id = ANY(available_networks));

  -- Return success response
  result := json_build_object(
    'success', true,
    'wallet_id', wallet_id,
    'network_id', network_id,
    'message', 'Network added successfully'
  );

  RETURN result;
END;
$$;

-- Function to update wallet balance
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

  -- Return success response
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

-- Function to get wallet network balances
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

-- Function to get wallet network preferences
CREATE OR REPLACE FUNCTION get_wallet_network_preferences(
  wallet_id UUID
) RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result JSON;
  preferences RECORD;
BEGIN
  -- Get network preferences
  SELECT 
    preferred_network,
    available_networks,
    is_active
  INTO preferences
  FROM wallet_network_preferences
  WHERE wallet_id = get_wallet_network_preferences.wallet_id;

  -- Return result
  result := json_build_object(
    'success', true,
    'wallet_id', wallet_id,
    'preferred_network', COALESCE(preferences.preferred_network, 'ethereum'),
    'available_networks', COALESCE(preferences.available_networks, ARRAY['ethereum']),
    'is_active', COALESCE(preferences.is_active, true)
  );

  RETURN result;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION initialize_multi_network_wallet(UUID, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION add_network_to_wallet(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION update_wallet_balance(UUID, TEXT, NUMERIC, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_wallet_network_balances(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_wallet_network_preferences(UUID) TO authenticated;
