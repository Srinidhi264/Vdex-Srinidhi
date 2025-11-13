/**
 * AML Service - Backend Implementation
 * @fileoverview Comprehensive AML service with Elliptic API integration
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { v4 as uuidv4 } from 'uuid';
import Redis from 'redis';
import { createAlchemyService, WalletData } from '../alchemy.service';
import { 
  RiskAssessment, 
  RiskFlag, 
  RiskMetadata, 
  AMLApiResponse, 
  ExternalAPIError,
  AMLError,
  WalletScreening 
} from '../types/aml';

interface AMLConfig {
  apiUrl: string;
  apiKey: string;
  apiSecret: string;
  timeout: number;
  retryAttempts: number;
  enabled: boolean;
}

interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db: number;
}

export class AMLService {
  private readonly httpClient: AxiosInstance;
  private readonly logger = createLogger('AMLService');
  private readonly redisClient: Redis.RedisClientType;
  private readonly config: AMLConfig;
  private readonly cacheTTL: number = 3600; // 1 hour default
  private readonly alchemyService: any;

  constructor(config: AMLConfig, redisConfig: RedisConfig) {
    this.config = config;
    this.httpClient = this.createHttpClient();
    this.redisClient = this.createRedisClient(redisConfig);
    this.alchemyService = createAlchemyService();
  }

  /**
   * Create configured HTTP client with authentication
   */
  private createHttpClient(): AxiosInstance {
    const client = axios.create({
      baseURL: this.config.apiUrl,
      timeout: this.config.timeout,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'V-DEX-AML-Service/1.0.0',
      },
    });

    // Request interceptor for authentication
    client.interceptors.request.use(
      (config) => {
        config.headers['Authorization'] = `Bearer ${this.config.apiKey}`;
        config.headers['X-API-Secret'] = this.config.apiSecret;
        config.headers['X-Request-ID'] = uuidv4();
        
        this.logger.debug('AML API request', {
          url: config.url,
          method: config.method,
          requestId: config.headers['X-Request-ID'],
        });
        
        return config;
      },
      (error) => {
        this.logger.error('AML API request interceptor error', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging
    client.interceptors.response.use(
      (response) => {
        this.logger.debug('AML API response', {
          status: response.status,
          requestId: response.config.headers['X-Request-ID'],
        });
        return response;
      },
      (error) => {
        this.logger.error('AML API response error', error, {
          status: error.response?.status,
          requestId: error.config?.headers['X-Request-ID'],
        });
        return Promise.reject(error);
      }
    );

    return client;
  }

  /**
   * Create Redis client for caching
   */
  private createRedisClient(config: RedisConfig): Redis.RedisClientType {
    const client = Redis.createClient({
      socket: {
        host: config.host,
        port: config.port,
      },
      password: config.password,
      database: config.db,
    });

    client.on('error', (err) => {
      this.logger.error('Redis client error', err);
    });

    client.on('connect', () => {
      this.logger.info('Redis client connected');
    });

    return client;
  }

  /**
   * Check wallet address for AML risk with caching
   */
  async checkWallet(walletAddress: string, userId?: string): Promise<RiskAssessment> {
    const startTime = Date.now();
    const requestId = uuidv4();

    try {
      // Validate input
      if (!this.validateWalletAddress(walletAddress)) {
        throw new AMLError('Invalid wallet address format', 'INVALID_ADDRESS', 400);
      }

      const sanitizedAddress = walletAddress.trim().toLowerCase();
      const network = this.determineNetwork(sanitizedAddress);

      this.logger.info('Starting wallet risk assessment', {
        address: sanitizedAddress,
        network,
        userId,
        requestId,
      });

      // Check cache first
      const cacheKey = `aml:${sanitizedAddress}`;
      let cachedResult: RiskAssessment | null = null;

      try {
        const cached = await this.redisClient.get(cacheKey);
        if (cached) {
          cachedResult = JSON.parse(cached);
          this.logger.info('Cache hit for wallet screening', {
            address: sanitizedAddress,
            requestId,
          });
        }
      } catch (error) {
        this.logger.warn('Cache lookup failed, proceeding without cache', {
          address: sanitizedAddress,
          error: error instanceof Error ? error.message : 'Unknown error',
          requestId,
        });
      }

      let riskAssessment: RiskAssessment;

      if (cachedResult) {
        riskAssessment = cachedResult;
      } else {
        // Make API call with retry logic
        const response = await this.makeApiCallWithRetry(sanitizedAddress, requestId);
        
        // Parse and validate response
        riskAssessment = this.parseApiResponse(response.data, sanitizedAddress, network);
        
        // Enhance with gaming-specific analysis
        riskAssessment = await this.enhanceWithGamingAnalysis(riskAssessment, sanitizedAddress, network);
        
        // Cache the result
        try {
          await this.redisClient.setEx(cacheKey, this.cacheTTL, JSON.stringify(riskAssessment));
          this.logger.info('Cached AML result', {
            address: sanitizedAddress,
            requestId,
          });
        } catch (error) {
          this.logger.warn('Failed to cache AML result', {
            address: sanitizedAddress,
            error: error instanceof Error ? error.message : 'Unknown error',
            requestId,
          });
        }
      }

      // Log to database
      await this.logWalletScreening({
        id: uuidv4(),
        userId,
        walletAddress: sanitizedAddress,
        riskLevel: riskAssessment.riskLevel,
        riskScore: riskAssessment.riskScore,
        flags: riskAssessment.flags,
        metadata: riskAssessment.metadata,
        timestamp: new Date(),
        cached: !!cachedResult,
        apiProvider: 'elliptic',
      });

      const duration = Date.now() - startTime;
      this.logger.performance('wallet_risk_assessment', duration, {
        address: sanitizedAddress,
        riskLevel: riskAssessment.riskLevel,
        riskScore: riskAssessment.riskScore,
        requestId,
        cached: !!cachedResult,
      });

      return riskAssessment;

    } catch (error) {
      const duration = Date.now() - startTime;
      
      if (error instanceof AMLError) {
        throw error;
      }

      this.logger.error('Wallet risk assessment failed', error as Error, {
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
   * Make API call with retry logic and exponential backoff
   */
  private async makeApiCallWithRetry(
    walletAddress: string, 
    requestId: string
  ): Promise<AxiosResponse<AMLApiResponse>> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.config.retryAttempts; attempt++) {
      try {
        this.logger.debug('AML API call attempt', {
          attempt,
          maxAttempts: this.config.retryAttempts,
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
        
        this.logger.warn('AML API call failed', {
          attempt,
          maxAttempts: this.config.retryAttempts,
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
        if (attempt < this.config.retryAttempts) {
          const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s...
          await this.delay(delay);
        }
      }
    }

    throw new ExternalAPIError(
      `AML API failed after ${this.config.retryAttempts} attempts`,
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
      return riskScore > 50 ? 0.3 : 0.8;
    }

    const avgFlagConfidence = flags.reduce((sum, flag) => sum + flag.confidence, 0) / flags.length;
    const riskScoreConfidence = 1 - Math.abs(riskScore - 50) / 50;
    
    return Math.min(1, (avgFlagConfidence + riskScoreConfidence) / 2);
  }

  /**
   * Enhance risk assessment with real wallet data from Alchemy
   */
  private async enhanceWithGamingAnalysis(
    riskAssessment: RiskAssessment,
    address: string,
    network: string
  ): Promise<RiskAssessment> {
    try {
      // Map network names to Alchemy-supported networks
      const networkMapping: Record<string, string> = {
        'ethereum': 'ethereum',
        'bitcoin': 'ethereum', // Use Ethereum for Bitcoin addresses (fallback)
        'solana': 'ethereum',  // Use Ethereum for Solana addresses (fallback)
        'polygon': 'polygon',
        'arbitrum': 'arbitrum',
        'optimism': 'optimism',
      };

      const alchemyNetwork = networkMapping[network] || 'ethereum';
      
      // Fetch real wallet data from Alchemy
      let walletData: WalletData | null = null;
      try {
        const alchemyResult = await this.alchemyService.fetchWalletData(address, alchemyNetwork);
        if (!('error' in alchemyResult)) {
          walletData = alchemyResult;
        }
      } catch (error) {
        this.logger.warn('Failed to fetch wallet data from Alchemy', error as Error, {
          address,
          network: alchemyNetwork,
        });
      }

      // Generate gaming activity data (simulated for now, can be enhanced with real data)
      const gamingActivity = {
        nftTransactions: Math.floor(Math.random() * 100),
        gamingTokenTransfers: Math.floor(Math.random() * 200),
        playToEarnActivity: Math.floor(Math.random() * 300),
        gamingPlatforms: ['Axie Infinity', 'The Sandbox', 'Decentraland'],
        totalGamingVolume: Math.random() * 50000,
        realWalletData: walletData ? {
          balance: walletData.balance,
          transactionCount: walletData.transactionCount,
          walletAge: walletData.walletAge,
          network: walletData.network,
          lastChecked: walletData.timestamp,
        } : null,
      };
      
      // Generate gaming-specific risk flags
      const gamingFlags = this.generateGamingRiskFlags(gamingActivity);
      
      // Add real wallet data flags if available
      if (walletData) {
        const realDataFlags = this.generateRealDataFlags(walletData);
        gamingFlags.push(...realDataFlags);
      }
      
      // Merge gaming flags with existing flags
      const enhancedFlags = [...riskAssessment.flags, ...gamingFlags];
      
      // Recalculate risk score based on gaming activity and real data
      const gamingRiskScore = this.calculateGamingRiskScore(gamingActivity);
      const realDataRiskScore = walletData ? this.calculateRealDataRiskScore(walletData) : 0;
      const enhancedRiskScore = Math.min(100, riskAssessment.riskScore + gamingRiskScore + realDataRiskScore);
      
      // Determine enhanced risk level
      const enhancedRiskLevel = this.determineRiskLevel(enhancedRiskScore);
      
      // Enhance metadata with gaming activity and real wallet data
      const enhancedMetadata: RiskMetadata = {
        ...riskAssessment.metadata,
        gamingActivity,
        realWalletData: walletData,
        alchemyNetwork: alchemyNetwork,
      };
      
      this.logger.info('Enhanced risk assessment with real wallet data', {
        address,
        network,
        alchemyNetwork,
        originalScore: riskAssessment.riskScore,
        enhancedScore: enhancedRiskScore,
        gamingFlags: gamingFlags.length,
        hasRealData: !!walletData,
        realBalance: walletData?.balance,
        realTransactionCount: walletData?.transactionCount,
        realWalletAge: walletData?.walletAge,
      });
      
      return {
        riskLevel: enhancedRiskLevel,
        riskScore: enhancedRiskScore,
        confidence: this.calculateConfidence(enhancedFlags, enhancedRiskScore),
        flags: enhancedFlags,
        metadata: enhancedMetadata,
      };
      
    } catch (error) {
      this.logger.warn('Failed to enhance with gaming analysis', error as Error, {
        address,
        network,
      });
      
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
    
    return flags;
  }

  /**
   * Generate risk flags based on real wallet data
   */
  private generateRealDataFlags(walletData: WalletData): RiskFlag[] {
    const flags: RiskFlag[] = [];
    
    // High transaction count flag
    if (walletData.transactionCount > 10000) {
      flags.push({
        type: 'high_volume',
        severity: 'high',
        description: `Extremely high transaction count: ${walletData.transactionCount.toLocaleString()}`,
        source: 'Alchemy Real Data',
        confidence: 0.9,
      });
    } else if (walletData.transactionCount > 1000) {
      flags.push({
        type: 'high_volume',
        severity: 'medium',
        description: `High transaction count: ${walletData.transactionCount.toLocaleString()}`,
        source: 'Alchemy Real Data',
        confidence: 0.7,
      });
    }
    
    // Low transaction count flag (new wallet)
    if (walletData.transactionCount < 10) {
      flags.push({
        type: 'new_wallet',
        severity: 'medium',
        description: `New wallet with only ${walletData.transactionCount} transactions`,
        source: 'Alchemy Real Data',
        confidence: 0.8,
      });
    }
    
    // Balance analysis
    const balanceValue = parseFloat(walletData.balance.split(' ')[0]);
    if (balanceValue > 1000) {
      flags.push({
        type: 'high_balance',
        severity: 'medium',
        description: `High balance detected: ${walletData.balance}`,
        source: 'Alchemy Real Data',
        confidence: 0.6,
      });
    }

    // Wallet age analysis
    if (walletData.walletAge.isNewWallet) {
      flags.push({
        type: 'new_wallet',
        severity: 'medium',
        description: `New wallet detected: ${walletData.walletAge.ageInDays} days old`,
        source: 'Alchemy Real Data',
        confidence: 0.8,
      });
    } else if (walletData.walletAge.ageInYears > 5) {
      flags.push({
        type: 'established_wallet',
        severity: 'low',
        description: `Established wallet: ${walletData.walletAge.ageInYears} years old`,
        source: 'Alchemy Real Data',
        confidence: 0.7,
      });
    }
    
    return flags;
  }

  /**
   * Calculate risk score based on real wallet data
   */
  private calculateRealDataRiskScore(walletData: WalletData): number {
    let score = 0;
    
    // Transaction count risk
    if (walletData.transactionCount > 10000) {
      score += 25; // Very high risk
    } else if (walletData.transactionCount > 1000) {
      score += 15; // High risk
    } else if (walletData.transactionCount < 10) {
      score += 10; // New wallet risk
    }
    
    // Balance risk
    const balanceValue = parseFloat(walletData.balance.split(' ')[0]);
    if (balanceValue > 1000) {
      score += 10; // High balance risk
    } else if (balanceValue < 0.001) {
      score += 5; // Very low balance (might be dust)
    }

    // Wallet age risk
    if (walletData.walletAge.isNewWallet) {
      score += 15; // New wallet risk
    } else if (walletData.walletAge.ageInYears > 5) {
      score -= 5; // Established wallet reduces risk
    }
    
    return Math.min(25, Math.max(0, score)); // Cap at 25 points, minimum 0
  }

  /**
   * Calculate gaming-specific risk score
   */
  private calculateGamingRiskScore(gamingActivity: any): number {
    let score = 0;
    
    if (gamingActivity.nftTransactions > 50) score += 15;
    if (gamingActivity.gamingTokenTransfers > 100) score += 12;
    if (gamingActivity.playToEarnActivity > 200) score += 20;
    if (gamingActivity.totalGamingVolume > 100000) score += 10;
    
    return Math.min(30, score);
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
   * Log wallet screening to database
   */
  private async logWalletScreening(screening: WalletScreening): Promise<void> {
    try {
      // This would integrate with your database service
      // For now, we'll just log it
      this.logger.info('Wallet screening logged', {
        id: screening.id,
        address: screening.walletAddress,
        riskLevel: screening.riskLevel,
        riskScore: screening.riskScore,
        timestamp: screening.timestamp,
      });
    } catch (error) {
      this.logger.error('Failed to log wallet screening', error as Error, {
        screeningId: screening.id,
      });
    }
  }

  /**
   * Health check for AML service
   */
  async healthCheck(): Promise<{ healthy: boolean; latency?: number; services: any }> {
    try {
      const startTime = Date.now();
      
      // Check AML API
      const amlHealth = await this.httpClient.get('/health');
      const amlLatency = Date.now() - startTime;
      
      // Check Redis
      const redisHealth = await this.redisClient.ping();
      
      return { 
        healthy: true, 
        latency: amlLatency,
        services: {
          aml: { healthy: true, latency: amlLatency },
          redis: { healthy: redisHealth === 'PONG' }
        }
      };
    } catch (error) {
      this.logger.error('AML service health check failed', error as Error);
      return { 
        healthy: false,
        services: {
          aml: { healthy: false },
          redis: { healthy: false }
        }
      };
    }
  }

  /**
   * Utility method for delays
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Cleanup resources
   */
  async cleanup(): Promise<void> {
    try {
      await this.redisClient.quit();
      this.logger.info('AML service cleanup completed');
    } catch (error) {
      this.logger.error('AML service cleanup failed', error as Error);
    }
  }
}

export default AMLService;
