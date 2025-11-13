export interface NetworkType {
  id: string;
  name: string;
  symbol: string;
  chainId: number;
  rpcUrl: string;
  explorerUrl: string;
  isTestnet: boolean;
  color: string;
}

export interface VerificationWord {
  position: number; // 1-based index
  word: string;
  isCorrect: boolean;
}

export interface GeneratedWallet {
  id: string;
  name: string;
  address: string;
  privateKey: string; // Should be encrypted in storage
  mnemonic: string[]; // Should be encrypted in storage
  network: NetworkType;
  createdAt: number; // Timestamp
  isActive: boolean;
  // Add other fields as per Supabase schema
}

export interface WalletGenerationFlow {
  step: 'name' | 'network' | 'generating' | 'seed-phrase' | 'verification' | 'complete';
  walletName: string;
  selectedNetwork: NetworkType;
  mnemonic: string[];
  verificationWords: VerificationWord[];
  walletAddress?: string; // Generated wallet address
  privateKey?: string; // Generated private key (encrypted)
  isGenerating: boolean;
  generationProgress: number; // 0-100
}

export class WalletGenerationError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = 'WalletGenerationError';
    this.code = code;
    Object.setPrototypeOf(this, WalletGenerationError.prototype);
  }
}
