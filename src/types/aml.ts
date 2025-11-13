/**
 * AML Types for V-DEX Integration
 * @fileoverview Type definitions for AML functionality
 */

export interface WalletAddress {
  address: string;
  network: 'ethereum' | 'bitcoin' | 'solana' | 'polygon' | 'unknown';
  isValid: boolean;
}

export interface RiskAssessment {
  riskLevel: 'low' | 'medium' | 'high';
  riskScore: number;
  confidence: number;
  flags: RiskFlag[];
  metadata: RiskMetadata;
}

export interface RiskFlag {
  type: 'sanctioned' | 'exchange' | 'mixer' | 'dark_web' | 'high_volume' | 'new_wallet' | 'established_wallet' | 'gaming_nft' | 'play_to_earn' | 'gaming_token' | 'high_frequency_gaming' | 'high_balance';
  severity: 'low' | 'medium' | 'high';
  description: string;
  source: string;
  confidence: number;
}

export interface RiskMetadata {
  walletType: 'hot' | 'cold' | 'unknown';
  firstSeen: Date | null;
  transactionCount: number;
  volume24h: number;
  balance: number;
  network: string;
  walletAge?: {
    ageInDays: number;
    ageInYears: number;
    isNewWallet: boolean;
    firstTransactionBlock: number;
    firstTransactionTimestamp: string;
  };
  gamingActivity?: {
    nftTransactions: number;
    gamingTokenTransfers: number;
    playToEarnActivity: number;
    gamingPlatforms: string[];
    totalGamingVolume: number;
  };
}

export interface WalletScreening {
  id: string;
  userId?: string;
  walletAddress: string;
  riskLevel: 'low' | 'medium' | 'high';
  riskScore: number;
  flags: RiskFlag[];
  metadata: RiskMetadata;
  timestamp: Date;
  cached: boolean;
  apiProvider: string;
}

export interface AMLApiResponse {
  success: boolean;
  data?: {
    riskLevel: 'low' | 'medium' | 'high';
    riskScore: number;
    flags: RiskFlag[];
    metadata: RiskMetadata;
  };
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  timestamp: string;
  requestId: string;
}

// Error types
export class AMLError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public details?: unknown
  ) {
    super(message);
    this.name = 'AMLError';
  }
}

export class ValidationError extends AMLError {
  constructor(message: string, details?: unknown) {
    super(message, 'VALIDATION_ERROR', 400, details);
    this.name = 'ValidationError';
  }
}

export class ExternalAPIError extends AMLError {
  constructor(message: string, details?: unknown) {
    super(message, 'EXTERNAL_API_ERROR', 502, details);
    this.name = 'ExternalAPIError';
  }
}

// AML Service Configuration
export interface AMLConfig {
  apiUrl: string;
  apiKey: string;
  apiSecret: string;
  timeout: number;
  retryAttempts: number;
  enabled: boolean;
}

// AML Checker Component Props
export interface AMLCheckerProps {
  walletAddress: string;
  onRiskAssessment?: (assessment: RiskAssessment) => void;
  onError?: (error: Error) => void;
  autoCheck?: boolean;
  showDetails?: boolean;
  className?: string;
}

// AML Status
export interface AMLStatus {
  isChecking: boolean;
  lastCheck?: Date;
  riskLevel?: 'low' | 'medium' | 'high';
  error?: string;
}
