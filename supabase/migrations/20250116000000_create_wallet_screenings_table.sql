-- AML Wallet Screenings Table
-- This table stores all wallet screening results for audit and compliance purposes

CREATE TABLE IF NOT EXISTS wallet_screenings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    wallet_address TEXT NOT NULL,
    risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high')),
    risk_score INTEGER NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
    flags JSONB DEFAULT '[]'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cached BOOLEAN DEFAULT FALSE,
    api_provider TEXT DEFAULT 'elliptic',
    request_id TEXT,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_wallet_screenings_user_id ON wallet_screenings(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_screenings_wallet_address ON wallet_screenings(wallet_address);
CREATE INDEX IF NOT EXISTS idx_wallet_screenings_risk_level ON wallet_screenings(risk_level);
CREATE INDEX IF NOT EXISTS idx_wallet_screenings_timestamp ON wallet_screenings(timestamp);
CREATE INDEX IF NOT EXISTS idx_wallet_screenings_created_at ON wallet_screenings(created_at);

-- Composite index for user screening history
CREATE INDEX IF NOT EXISTS idx_wallet_screenings_user_timestamp ON wallet_screenings(user_id, timestamp DESC);

-- Index for risk score queries
CREATE INDEX IF NOT EXISTS idx_wallet_screenings_risk_score ON wallet_screenings(risk_score);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_wallet_screenings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER trigger_update_wallet_screenings_updated_at
    BEFORE UPDATE ON wallet_screenings
    FOR EACH ROW
    EXECUTE FUNCTION update_wallet_screenings_updated_at();

-- RLS (Row Level Security) policies
ALTER TABLE wallet_screenings ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own screenings
CREATE POLICY "Users can view own screenings" ON wallet_screenings
    FOR SELECT USING (auth.uid() = user_id);

-- Policy: Users can insert their own screenings
CREATE POLICY "Users can insert own screenings" ON wallet_screenings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy: Service role can do everything (for backend operations)
CREATE POLICY "Service role full access" ON wallet_screenings
    FOR ALL USING (auth.role() = 'service_role');

-- Function to get user screening statistics
CREATE OR REPLACE FUNCTION get_user_screening_stats(user_uuid UUID)
RETURNS TABLE (
    total_screenings BIGINT,
    high_risk_count BIGINT,
    medium_risk_count BIGINT,
    low_risk_count BIGINT,
    average_risk_score NUMERIC,
    last_24h_count BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) as total_screenings,
        COUNT(*) FILTER (WHERE risk_level = 'high') as high_risk_count,
        COUNT(*) FILTER (WHERE risk_level = 'medium') as medium_risk_count,
        COUNT(*) FILTER (WHERE risk_level = 'low') as low_risk_count,
        ROUND(AVG(risk_score), 2) as average_risk_score,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours') as last_24h_count
    FROM wallet_screenings
    WHERE user_id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get screening history with pagination
CREATE OR REPLACE FUNCTION get_user_screening_history(
    user_uuid UUID,
    page_offset INTEGER DEFAULT 0,
    page_limit INTEGER DEFAULT 20
)
RETURNS TABLE (
    id UUID,
    wallet_address TEXT,
    risk_level TEXT,
    risk_score INTEGER,
    flags JSONB,
    metadata JSONB,
    timestamp TIMESTAMP WITH TIME ZONE,
    cached BOOLEAN,
    api_provider TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ws.id,
        ws.wallet_address,
        ws.risk_level,
        ws.risk_score,
        ws.flags,
        ws.metadata,
        ws.timestamp,
        ws.cached,
        ws.api_provider
    FROM wallet_screenings ws
    WHERE ws.user_id = user_uuid
    ORDER BY ws.timestamp DESC
    LIMIT page_limit
    OFFSET page_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if address was recently screened (for caching)
CREATE OR REPLACE FUNCTION get_recent_screening(
    address TEXT,
    cache_hours INTEGER DEFAULT 1
)
RETURNS TABLE (
    id UUID,
    risk_level TEXT,
    risk_score INTEGER,
    flags JSONB,
    metadata JSONB,
    timestamp TIMESTAMP WITH TIME ZONE,
    cached BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ws.id,
        ws.risk_level,
        ws.risk_score,
        ws.flags,
        ws.metadata,
        ws.timestamp,
        ws.cached
    FROM wallet_screenings ws
    WHERE ws.wallet_address = LOWER(address)
    AND ws.timestamp >= NOW() - INTERVAL '1 hour' * cache_hours
    ORDER BY ws.timestamp DESC
    LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- View for admin dashboard statistics
CREATE OR REPLACE VIEW admin_screening_stats AS
SELECT 
    DATE_TRUNC('day', created_at) as screening_date,
    COUNT(*) as total_screenings,
    COUNT(*) FILTER (WHERE risk_level = 'high') as high_risk_count,
    COUNT(*) FILTER (WHERE risk_level = 'medium') as medium_risk_count,
    COUNT(*) FILTER (WHERE risk_level = 'low') as low_risk_count,
    ROUND(AVG(risk_score), 2) as average_risk_score,
    COUNT(DISTINCT user_id) as unique_users,
    COUNT(*) FILTER (WHERE cached = true) as cached_results
FROM wallet_screenings
GROUP BY DATE_TRUNC('day', created_at)
ORDER BY screening_date DESC;

-- Grant permissions
GRANT SELECT ON wallet_screenings TO authenticated;
GRANT INSERT ON wallet_screenings TO authenticated;
GRANT SELECT ON admin_screening_stats TO service_role;
GRANT EXECUTE ON FUNCTION get_user_screening_stats(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_screening_history(UUID, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_recent_screening(TEXT, INTEGER) TO service_role;

-- Comments for documentation
COMMENT ON TABLE wallet_screenings IS 'Stores AML wallet screening results for compliance and audit purposes';
COMMENT ON COLUMN wallet_screenings.user_id IS 'User who requested the screening (nullable for anonymous checks)';
COMMENT ON COLUMN wallet_screenings.wallet_address IS 'The wallet address that was screened';
COMMENT ON COLUMN wallet_screenings.risk_level IS 'Overall risk level: low, medium, or high';
COMMENT ON COLUMN wallet_screenings.risk_score IS 'Risk score from 0-100';
COMMENT ON COLUMN wallet_screenings.flags IS 'Array of risk flags with details';
COMMENT ON COLUMN wallet_screenings.metadata IS 'Additional metadata about the wallet';
COMMENT ON COLUMN wallet_screenings.cached IS 'Whether this result was served from cache';
COMMENT ON COLUMN wallet_screenings.api_provider IS 'Which AML provider was used';
COMMENT ON COLUMN wallet_screenings.request_id IS 'Unique request identifier for tracing';
COMMENT ON COLUMN wallet_screenings.ip_address IS 'IP address of the requester';
COMMENT ON COLUMN wallet_screenings.user_agent IS 'User agent of the requester';

