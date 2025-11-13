/**
 * AML Service Tests
 * @fileoverview Unit tests for AML service functionality
 */

import { AMLService } from '../services/backend/aml.service';
import { CacheService } from '../services/cache.service';
import { AMLError, ExternalAPIError } from '../types/aml';

// Mock Redis
jest.mock('redis', () => ({
  createClient: jest.fn(() => ({
    connect: jest.fn(),
    quit: jest.fn(),
    get: jest.fn(),
    setEx: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
    ttl: jest.fn(),
    expire: jest.fn(),
    mGet: jest.fn(),
    multi: jest.fn(() => ({
      setEx: jest.fn(),
      exec: jest.fn(),
    })),
    keys: jest.fn(),
    ping: jest.fn(),
    info: jest.fn(),
    isOpen: true,
  })),
}));

// Mock axios
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
    post: jest.fn(),
    get: jest.fn(),
  })),
  isAxiosError: jest.fn(),
}));

describe('AMLService', () => {
  let amlService: AMLService;
  let mockCacheService: jest.Mocked<CacheService>;

  const mockConfig = {
    apiUrl: 'https://api.elliptic.co/v2',
    apiKey: 'test-api-key',
    apiSecret: 'test-api-secret',
    timeout: 5000,
    retryAttempts: 3,
    enabled: true,
  };

  const mockRedisConfig = {
    host: 'localhost',
    port: 6379,
    password: undefined,
    db: 0,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock cache service
    mockCacheService = {
      get: jest.fn(),
      set: jest.fn(),
      delete: jest.fn(),
      exists: jest.fn(),
      getTTL: jest.fn(),
      extendTTL: jest.fn(),
      mget: jest.fn(),
      mset: jest.fn(),
      clearPattern: jest.fn(),
      getStats: jest.fn(),
      healthCheck: jest.fn(),
      connect: jest.fn(),
      disconnect: jest.fn(),
      getClient: jest.fn(),
    } as any;

    amlService = new AMLService(mockConfig, mockRedisConfig);
  });

  describe('validateWalletAddress', () => {
    it('should validate Ethereum addresses', () => {
      const validEthAddress = '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6';
      expect(amlService['validateWalletAddress'](validEthAddress)).toBe(true);
    });

    it('should validate Bitcoin addresses', () => {
      const validBtcAddress = '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa';
      expect(amlService['validateWalletAddress'](validBtcAddress)).toBe(true);
    });

    it('should validate Solana addresses', () => {
      const validSolAddress = '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM';
      expect(amlService['validateWalletAddress'](validSolAddress)).toBe(true);
    });

    it('should reject invalid addresses', () => {
      const invalidAddress = 'invalid-address';
      expect(amlService['validateWalletAddress'](invalidAddress)).toBe(false);
    });

    it('should reject empty addresses', () => {
      expect(amlService['validateWalletAddress']('')).toBe(false);
      expect(amlService['validateWalletAddress'](null as any)).toBe(false);
      expect(amlService['validateWalletAddress'](undefined as any)).toBe(false);
    });
  });

  describe('determineNetwork', () => {
    it('should identify Ethereum network', () => {
      const ethAddress = '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6';
      expect(amlService['determineNetwork'](ethAddress)).toBe('ethereum');
    });

    it('should identify Bitcoin network', () => {
      const btcAddress = '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa';
      expect(amlService['determineNetwork'](btcAddress)).toBe('bitcoin');
    });

    it('should identify Solana network', () => {
      const solAddress = '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM';
      expect(amlService['determineNetwork'](solAddress)).toBe('solana');
    });

    it('should return unknown for invalid addresses', () => {
      const invalidAddress = 'invalid-address';
      expect(amlService['determineNetwork'](invalidAddress)).toBe('unknown');
    });
  });

  describe('validateRiskFlags', () => {
    it('should validate correct risk flags', () => {
      const validFlags = [
        {
          type: 'sanctioned',
          severity: 'high',
          description: 'Address is on sanctions list',
          source: 'OFAC',
          confidence: 0.9,
        },
        {
          type: 'exchange',
          severity: 'medium',
          description: 'Address belongs to exchange',
          source: 'Elliptic',
          confidence: 0.7,
        },
      ];

      const result = amlService['validateRiskFlags'](validFlags);
      expect(result).toEqual(validFlags);
    });

    it('should filter out invalid risk flags', () => {
      const invalidFlags = [
        {
          type: 'invalid_type',
          severity: 'high',
          description: 'Invalid flag',
          source: 'Test',
          confidence: 0.5,
        },
        {
          type: 'sanctioned',
          severity: 'invalid_severity',
          description: 'Invalid severity',
          source: 'Test',
          confidence: 0.5,
        },
        {
          type: 'sanctioned',
          severity: 'high',
          description: 'Valid flag',
          source: 'Test',
          confidence: 0.5,
        },
      ];

      const result = amlService['validateRiskFlags'](invalidFlags);
      expect(result).toHaveLength(1);
      expect(result[0].description).toBe('Valid flag');
    });

    it('should handle empty flags array', () => {
      const result = amlService['validateRiskFlags']([]);
      expect(result).toEqual([]);
    });

    it('should handle non-array input', () => {
      const result = amlService['validateRiskFlags'](null as any);
      expect(result).toEqual([]);
    });
  });

  describe('validateRiskMetadata', () => {
    it('should validate correct metadata', () => {
      const validMetadata = {
        walletType: 'hot',
        firstSeen: '2023-01-01T00:00:00Z',
        transactionCount: 100,
        volume24h: 5000,
        balance: 2.5,
        network: 'ethereum',
      };

      const result = amlService['validateRiskMetadata'](validMetadata, 'ethereum');
      expect(result).toEqual({
        ...validMetadata,
        firstSeen: new Date(validMetadata.firstSeen),
      });
    });

    it('should handle invalid wallet type', () => {
      const invalidMetadata = {
        walletType: 'invalid_type',
        firstSeen: null,
        transactionCount: -10,
        volume24h: -100,
        balance: -5,
        network: 'ethereum',
      };

      const result = amlService['validateRiskMetadata'](invalidMetadata, 'ethereum');
      expect(result.walletType).toBe('unknown');
      expect(result.transactionCount).toBe(0);
      expect(result.volume24h).toBe(0);
      expect(result.balance).toBe(0);
    });
  });

  describe('calculateConfidence', () => {
    it('should calculate confidence with flags', () => {
      const flags = [
        {
          type: 'sanctioned',
          severity: 'high',
          description: 'Test flag',
          source: 'Test',
          confidence: 0.8,
        },
        {
          type: 'exchange',
          severity: 'medium',
          description: 'Test flag',
          source: 'Test',
          confidence: 0.6,
        },
      ];

      const result = amlService['calculateConfidence'](flags, 50);
      expect(result).toBeGreaterThan(0);
      expect(result).toBeLessThanOrEqual(1);
    });

    it('should calculate confidence without flags', () => {
      const result = amlService['calculateConfidence']([], 30);
      expect(result).toBeGreaterThan(0);
      expect(result).toBeLessThanOrEqual(1);
    });
  });

  describe('determineRiskLevel', () => {
    it('should determine high risk level', () => {
      expect(amlService['determineRiskLevel'](80)).toBe('high');
      expect(amlService['determineRiskLevel'](100)).toBe('high');
    });

    it('should determine medium risk level', () => {
      expect(amlService['determineRiskLevel'](50)).toBe('medium');
      expect(amlService['determineRiskLevel'](69)).toBe('medium');
    });

    it('should determine low risk level', () => {
      expect(amlService['determineRiskLevel'](30)).toBe('low');
      expect(amlService['determineRiskLevel'](0)).toBe('low');
    });
  });

  describe('healthCheck', () => {
    it('should return healthy status when services are working', async () => {
      // Mock successful health checks
      const mockHttpClient = {
        get: jest.fn().mockResolvedValue({ status: 200 }),
      };
      amlService['httpClient'] = mockHttpClient as any;

      const mockRedisClient = {
        ping: jest.fn().mockResolvedValue('PONG'),
      };
      amlService['redisClient'] = mockRedisClient as any;

      const result = await amlService.healthCheck();
      
      expect(result.healthy).toBe(true);
      expect(result.services.aml.healthy).toBe(true);
      expect(result.services.redis.healthy).toBe(true);
    });

    it('should return unhealthy status when services fail', async () => {
      // Mock failed health checks
      const mockHttpClient = {
        get: jest.fn().mockRejectedValue(new Error('API Error')),
      };
      amlService['httpClient'] = mockHttpClient as any;

      const mockRedisClient = {
        ping: jest.fn().mockRejectedValue(new Error('Redis Error')),
      };
      amlService['redisClient'] = mockRedisClient as any;

      const result = await amlService.healthCheck();
      
      expect(result.healthy).toBe(false);
      expect(result.services.aml.healthy).toBe(false);
      expect(result.services.redis.healthy).toBe(false);
    });
  });
});

