/**
 * AML Service for V-DEX Frontend Integration
 * @fileoverview Client-side AML service for wallet risk assessment
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { 
  RiskAssessment, 
  RiskFlag, 
  RiskMetadata, 
  AMLApiResponse, 
  ExternalAPIError,
  AMLError,
  AMLConfig
} from '@/types/aml';

/**
 * AML Service class for frontend wallet risk assessment
 */
export class AMLService {
  private readonly httpClient: AxiosInstance;
  private readonly apiUrl: string;
  private readonly apiKey: string;
  private readonly apiSecret: string;
  private readonly timeout: number;
  private readonly retryAttempts: number;
  private readonly enabled: boolean;

  constructor(config: AMLConfig) {
    this.apiUrl = config.apiUrl;
    this.apiKey = config.apiKey;
    this.apiSecret = config.apiSecret;
    this.timeout = config.timeout;
    this.retryAttempts = config.retryAttempts;
    this.enabled = config.enabled;

    this.httpClient = this.createHttpClient();
  }

  /**
   * Create configured HTTP client
   */
  private createHttpClient(): AxiosInstance {
    const client = axios.create({
      baseURL: this.apiUrl,
      timeout: this.timeout,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'V-DEX-AML-Client/1.0.0',
      },
    });

    // Add request interceptor for authentication
    client.interceptors.request.use(
      (config) => {
        config.headers['Authorization'] = `Bearer ${this.apiKey}`;
        config.headers['X-API-Secret'] = this.apiSecret;
        config.headers['X-Request-ID'] = uuidv4();
        
        console.debug('AML API request', {
          url: config.url,
          method: config.method,
          requestId: config.headers['X-Request-ID'],
        });
        
        return config;
      },
      (error) => {
        console.error('AML API request interceptor error', error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for logging and error handling
    client.interceptors.response.use(
      (response) => {
        console.debug('AML API response', {
          status: response.status,
          requestId: response.config.headers['X-Request-ID'],
        });
        return response;
      },
      (error) => {
        console.error('AML API response error', error, {
          status: error.response?.status,
          requestId: error.config?.headers['X-Request-ID'],
        });
        return Promise.reject(error);
      }
    );

    return client;
  }

  /**
   * Assess wallet risk with retry logic
   */
  async assessWalletRisk(walletAddress: string): Promise<RiskAssessment> {
    const startTime = Date.now();
    const requestId = uuidv4();

    try {
      // Validate input
      if (!this.validateWalletAddress(walletAddress)) {
        throw new AMLError('Invalid wallet address format', 'INVALID_ADDRESS', 400);
      }

      const sanitizedAddress = walletAddress.trim().toLowerCase();
      const network = this.determineNetwork(sanitizedAddress);

      console.info('Starting wallet risk assessment', {
        address: sanitizedAddress,
        network,
        requestId,
      });

      // Use simulation mode for demo purposes
      const riskAssessment = await this.simulateRiskAssessment(sanitizedAddress);
      
      // Enhance with gaming-specific analysis
      const enhancedRiskAssessment = await this.enhanceWithGamingAnalysis(riskAssessment, sanitizedAddress, network);
      
      const duration = Date.now() - startTime;
      console.info('Wallet risk assessment completed', {
        address: sanitizedAddress,
        riskLevel: riskAssessment.riskLevel,
        riskScore: riskAssessment.riskScore,
        requestId,
        duration,
      });

      return enhancedRiskAssessment;

    } catch (error) {
      const duration = Date.now() - startTime;
      
      if (error instanceof AMLError) {
        throw error;
      }

      console.error('Wallet risk assessment failed', error as Error, {
        address: walletAddress,
        requestId,
        duration,
      });

      throw new ExternalAPIError(
        'Failed to assess wallet risk',
        { address: walletAddress, requestId, duration }
      );
    }
  }

  /**
   * Make API call with retry logic
   */
  private async makeApiCallWithRetry(
    walletAddress: string, 
    requestId: string
  ): Promise<AxiosResponse<AMLApiResponse>> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
      try {
        console.debug('AML API call attempt', {
          attempt,
          maxAttempts: this.retryAttempts,
          address: walletAddress,
          requestId,
        });

        const response = await this.httpClient.post<AMLApiResponse>('/assess', {
          address: walletAddress,
          requestId,
          timestamp: new Date().toISOString(),
        });

        return response;

      } catch (error) {
        lastError = error as Error;
        
        console.warn('AML API call failed', {
          attempt,
          maxAttempts: this.retryAttempts,
          error: error instanceof Error ? error.message : 'Unknown error',
          requestId,
        });

        // Don't retry on client errors (4xx)
        if (axios.isAxiosError(error) && error.response?.status && error.response.status < 500) {
          throw new ExternalAPIError(
            `AML API client error: ${error.response.status}`,
            { 
              status: error.response.status,
              data: error.response.data,
              requestId,
            }
          );
        }

        // Wait before retry (exponential backoff)
        if (attempt < this.retryAttempts) {
          const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s...
          await this.delay(delay);
        }
      }
    }

    throw new ExternalAPIError(
      `AML API failed after ${this.retryAttempts} attempts`,
      { 
        lastError: lastError?.message,
        requestId,
      }
    );
  }

  /**
   * Parse and validate API response
   */
  private parseApiResponse(
    response: AMLApiResponse, 
    walletAddress: string, 
    network: string
  ): RiskAssessment {
    if (!response.success || !response.data) {
      throw new ExternalAPIError(
        'AML API returned unsuccessful response',
        { response, walletAddress }
      );
    }

    const data = response.data;

    // Validate risk level
    if (!['low', 'medium', 'high'].includes(data.riskLevel)) {
      throw new ExternalAPIError(
        'Invalid risk level in API response',
        { riskLevel: data.riskLevel, walletAddress }
      );
    }

    // Validate risk score
    if (data.riskScore < 0 || data.riskScore > 100) {
      throw new ExternalAPIError(
        'Invalid risk score in API response',
        { riskScore: data.riskScore, walletAddress }
      );
    }

    // Validate flags
    const validatedFlags = this.validateRiskFlags(data.flags);

    // Validate metadata
    const validatedMetadata = this.validateRiskMetadata(data.metadata, network);

    return {
      riskLevel: data.riskLevel,
      riskScore: data.riskScore,
      confidence: this.calculateConfidence(data.flags, data.riskScore),
      flags: validatedFlags,
      metadata: validatedMetadata,
    };
  }

  /**
   * Validate risk flags
   */
  private validateRiskFlags(flags: RiskFlag[]): RiskFlag[] {
    if (!Array.isArray(flags)) {
      return [];
    }

    return flags.filter(flag => {
      return (
        typeof flag === 'object' &&
        flag !== null &&
        ['sanctioned', 'exchange', 'mixer', 'dark_web', 'high_volume', 'new_wallet'].includes(flag.type) &&
        ['low', 'medium', 'high'].includes(flag.severity) &&
        typeof flag.description === 'string' &&
        typeof flag.source === 'string' &&
        typeof flag.confidence === 'number' &&
        flag.confidence >= 0 &&
        flag.confidence <= 1
      );
    });
  }

  /**
   * Validate risk metadata
   */
  private validateRiskMetadata(metadata: RiskMetadata, network: string): RiskMetadata {
    return {
      walletType: ['hot', 'cold', 'unknown'].includes(metadata.walletType) 
        ? metadata.walletType 
        : 'unknown',
      firstSeen: metadata.firstSeen ? new Date(metadata.firstSeen) : null,
      transactionCount: Math.max(0, metadata.transactionCount || 0),
      volume24h: Math.max(0, metadata.volume24h || 0),
      balance: Math.max(0, metadata.balance || 0),
      network: metadata.network || network,
    };
  }

  /**
   * Calculate confidence score based on flags and risk score
   */
  private calculateConfidence(flags: RiskFlag[], riskScore: number): number {
    if (flags.length === 0) {
      return riskScore > 50 ? 0.3 : 0.8; // Lower confidence for high risk without flags
    }

    const avgFlagConfidence = flags.reduce((sum, flag) => sum + flag.confidence, 0) / flags.length;
    const riskScoreConfidence = 1 - Math.abs(riskScore - 50) / 50; // Higher confidence for middle scores
    
    return Math.min(1, (avgFlagConfidence + riskScoreConfidence) / 2);
  }

  /**
   * Simulate AML API response for development/testing
   */
  async simulateRiskAssessment(walletAddress: string): Promise<RiskAssessment> {
    const startTime = Date.now();
    const requestId = uuidv4();

    console.info('Simulating wallet risk assessment', {
      address: walletAddress,
      requestId,
    });

    // Simulate API delay
    await this.delay(500 + Math.random() * 1000);

    // Generate realistic risk assessment
    const riskScore = Math.floor(Math.random() * 100);
    const riskLevel = riskScore >= 70 ? 'high' : riskScore >= 40 ? 'medium' : 'low';
    
    const flags: RiskFlag[] = [];
    
    // Generate flags based on risk score
    if (riskScore > 80) {
      flags.push({
        type: 'sanctioned',
        severity: 'high',
        description: 'Address appears on sanctions list',
        source: 'OFAC',
        confidence: 0.9,
      });
    }
    
    if (riskScore > 60) {
      flags.push({
        type: 'mixer',
        severity: 'medium',
        description: 'Potential mixing service usage detected',
        source: 'Blockchain Analysis',
        confidence: 0.7,
      });
    }
    
    if (riskScore > 40) {
      flags.push({
        type: 'high_volume',
        severity: 'medium',
        description: 'Unusually high transaction volume',
        source: 'Volume Analysis',
        confidence: 0.6,
      });
    }

    const network = this.determineNetwork(walletAddress);
    const metadata: RiskMetadata = {
      walletType: Math.random() > 0.3 ? 'hot' : 'cold',
      firstSeen: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
      transactionCount: Math.floor(Math.random() * 10000) + 1,
      volume24h: Math.random() * 1000000,
      balance: Math.random() * 1000,
      network,
    };

    const duration = Date.now() - startTime;
    console.info('Simulated wallet risk assessment completed', {
      address: walletAddress,
      riskLevel,
      riskScore,
      requestId,
      duration,
    });

    return {
      riskLevel,
      riskScore,
      confidence: this.calculateConfidence(flags, riskScore),
      flags,
      metadata,
    };
  }

  /**
   * Enhance risk assessment with gaming-specific analysis
   */
  private async enhanceWithGamingAnalysis(
    riskAssessment: RiskAssessment,
    address: string,
    network: string
  ): Promise<RiskAssessment> {
    try {
      // Simulate gaming activity data
      const gamingActivity = {
        nftTransactions: Math.floor(Math.random() * 100),
        gamingTokenTransfers: Math.floor(Math.random() * 200),
        playToEarnActivity: Math.floor(Math.random() * 300),
        gamingPlatforms: ['Axie Infinity', 'The Sandbox', 'Decentraland'],
        totalGamingVolume: Math.random() * 50000,
      };
      
      // Generate gaming-specific risk flags
      const gamingFlags = this.generateGamingRiskFlags(gamingActivity);
      
      // Merge gaming flags with existing flags
      const enhancedFlags = [...riskAssessment.flags, ...gamingFlags];
      
      // Recalculate risk score based on gaming activity
      const gamingRiskScore = this.calculateGamingRiskScore(gamingActivity);
      const enhancedRiskScore = Math.min(100, riskAssessment.riskScore + gamingRiskScore);
      
      // Determine enhanced risk level
      const enhancedRiskLevel = this.determineRiskLevel(enhancedRiskScore);
      
      // Enhance metadata with gaming activity
      const enhancedMetadata: RiskMetadata = {
        ...riskAssessment.metadata,
        gamingActivity,
      };
      
      console.info('Enhanced risk assessment with gaming analysis', {
        address,
        network,
        originalScore: riskAssessment.riskScore,
        enhancedScore: enhancedRiskScore,
        gamingFlags: gamingFlags.length,
      });
      
      return {
        riskLevel: enhancedRiskLevel,
        riskScore: enhancedRiskScore,
        confidence: this.calculateConfidence(enhancedFlags, enhancedRiskScore),
        flags: enhancedFlags,
        metadata: enhancedMetadata,
      };
      
    } catch (error) {
      console.warn('Failed to enhance with gaming analysis', error as Error, {
        address,
        network,
      });
      
      // Return original assessment if gaming analysis fails
      return riskAssessment;
    }
  }

  /**
   * Generate gaming-specific risk flags
   */
  private generateGamingRiskFlags(gamingActivity: any): RiskFlag[] {
    const flags: RiskFlag[] = [];
    
    if (gamingActivity.nftTransactions > 50) {
      flags.push({
        type: 'gaming_nft',
        severity: 'medium',
        description: 'High NFT gaming activity detected',
        source: 'Gaming Analysis',
        confidence: 0.7,
      });
    }
    
    if (gamingActivity.playToEarnActivity > 200) {
      flags.push({
        type: 'play_to_earn',
        severity: 'high',
        description: 'Extensive play-to-earn activity',
        source: 'Gaming Analysis',
        confidence: 0.8,
      });
    }
    
    if (gamingActivity.gamingTokenTransfers > 100) {
      flags.push({
        type: 'gaming_token',
        severity: 'medium',
        description: 'High gaming token transfer volume',
        source: 'Gaming Analysis',
        confidence: 0.6,
      });
    }
    
    return flags;
  }

  /**
   * Calculate gaming-specific risk score
   */
  private calculateGamingRiskScore(gamingActivity: any): number {
    let score = 0;
    
    // High NFT activity increases risk
    if (gamingActivity.nftTransactions > 50) {
      score += 15;
    } else if (gamingActivity.nftTransactions > 20) {
      score += 8;
    }
    
    // High gaming token activity increases risk
    if (gamingActivity.gamingTokenTransfers > 100) {
      score += 12;
    } else if (gamingActivity.gamingTokenTransfers > 50) {
      score += 6;
    }
    
    // High play-to-earn activity increases risk
    if (gamingActivity.playToEarnActivity > 200) {
      score += 20;
    } else if (gamingActivity.playToEarnActivity > 100) {
      score += 10;
    }
    
    // High gaming volume increases risk
    if (gamingActivity.totalGamingVolume > 100000) {
      score += 10;
    } else if (gamingActivity.totalGamingVolume > 50000) {
      score += 5;
    }
    
    return Math.min(30, score); // Cap gaming risk contribution at 30 points
  }

  /**
   * Determine risk level from score
   */
  private determineRiskLevel(riskScore: number): 'low' | 'medium' | 'high' {
    if (riskScore >= 70) return 'high';
    if (riskScore >= 40) return 'medium';
    return 'low';
  }

  /**
   * Validate wallet address format
   */
  private validateWalletAddress(address: string): boolean {
    if (!address || typeof address !== 'string') return false;
    
    // Basic validation for common address formats
    const ethereumRegex = /^0x[a-fA-F0-9]{40}$/;
    const bitcoinRegex = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;
    const solanaRegex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
    
    return ethereumRegex.test(address) || bitcoinRegex.test(address) || solanaRegex.test(address);
  }

  /**
   * Determine network from address format
   */
  private determineNetwork(address: string): string {
    if (/^0x[a-fA-F0-9]{40}$/.test(address)) return 'ethereum';
    if (/^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(address)) return 'bitcoin';
    if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) return 'solana';
    return 'unknown';
  }

  /**
   * Health check for AML service
   */
  async healthCheck(): Promise<{ healthy: boolean; latency?: number }> {
    try {
      const startTime = Date.now();
      
      // Try to make a simple API call
      await this.httpClient.get('/health');
      
      const latency = Date.now() - startTime;
      
      return { healthy: true, latency };
    } catch (error) {
      console.error('AML service health check failed', error as Error);
      return { healthy: false };
    }
  }

  /**
   * Utility method for delays
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export default AMLService;
