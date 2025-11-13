/**
 * AML API Controller - REST Endpoints
 * @fileoverview REST API controller for AML wallet screening
 */

import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { 
  RiskAssessment, 
  WalletScreening, 
  ApiResponse, 
  AMLError,
  ValidationError 
} from '../types/aml';
import { AMLService } from './aml.service';
import { createLogger } from '../utils/logger';
import { validateWalletAddress, sanitizeWalletAddress } from '../utils/validation';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

/**
 * AML Controller class with proper error handling and validation
 */
export class AMLController {
  private readonly amlService: AMLService;
  private readonly logger = createLogger('AMLController');

  constructor(amlService: AMLService) {
    this.amlService = amlService;
  }

  /**
   * Check wallet address for AML risk
   * POST /api/aml/check-wallet
   */
  checkWallet = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const requestId = uuidv4();
    const startTime = Date.now();
    
    try {
      const { address } = req.body;
      const userId = req.user?.id;

      // Validate input
      if (!address || typeof address !== 'string') {
        throw new ValidationError('Wallet address is required');
      }

      const sanitizedAddress = sanitizeWalletAddress(address);
      
      if (!validateWalletAddress(sanitizedAddress)) {
        throw new ValidationError('Invalid wallet address format');
      }

      this.logger.info('Wallet screening request', {
        address: sanitizedAddress,
        userId,
        requestId,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
      });

      // Perform AML check
      const riskAssessment = await this.amlService.checkWallet(sanitizedAddress, userId);

      // Prepare response
      const response: ApiResponse<{
        screening: {
          address: sanitizedAddress;
          riskLevel: string;
          riskScore: number;
          flags: any[];
          metadata: any;
          timestamp: string;
        };
        riskAssessment: RiskAssessment;
      }> = {
        success: true,
        data: {
          screening: {
            address: sanitizedAddress,
            riskLevel: riskAssessment.riskLevel,
            riskScore: riskAssessment.riskScore,
            flags: riskAssessment.flags,
            metadata: riskAssessment.metadata,
            timestamp: new Date().toISOString(),
          },
          riskAssessment,
        },
        timestamp: new Date().toISOString(),
        requestId,
      };

      const duration = Date.now() - startTime;
      this.logger.apiRequest('POST', '/api/aml/check-wallet', 200, duration, {
        address: sanitizedAddress,
        userId,
        requestId,
      });

      res.status(200).json(response);

    } catch (error) {
      const duration = Date.now() - startTime;
      
      this.logger.error('Wallet screening controller error', error as Error, {
        requestId,
        duration,
      });

      next(error);
    }
  };

  /**
   * Get wallet screening history
   * GET /api/aml/history
   */
  getScreeningHistory = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const requestId = uuidv4();
    const startTime = Date.now();
    
    try {
      const userId = req.user?.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      if (!userId) {
        throw new ValidationError('User ID is required');
      }

      this.logger.info('Screening history request', {
        userId,
        page,
        limit,
        requestId,
      });

      // This would integrate with your database service
      // For now, return mock data
      const mockScreenings = [
        {
          id: uuidv4(),
          userId,
          walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
          riskLevel: 'low',
          riskScore: 23,
          flags: [],
          metadata: {
            walletType: 'hot',
            network: 'ethereum',
            transactionCount: 150,
            volume24h: 5000,
            balance: 2.5,
          },
          timestamp: new Date(),
          cached: false,
          apiProvider: 'elliptic',
        }
      ];

      const response: ApiResponse<{
        screenings: WalletScreening[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }> = {
        success: true,
        data: {
          screenings: mockScreenings,
          pagination: {
            page,
            limit,
            total: mockScreenings.length,
            totalPages: Math.ceil(mockScreenings.length / limit),
          },
        },
        timestamp: new Date().toISOString(),
        requestId,
      };

      const duration = Date.now() - startTime;
      this.logger.apiRequest('GET', '/api/aml/history', 200, duration, {
        userId,
        page,
        limit,
        requestId,
      });

      res.status(200).json(response);

    } catch (error) {
      const duration = Date.now() - startTime;
      
      this.logger.error('Screening history controller error', error as Error, {
        requestId,
        duration,
      });

      next(error);
    }
  };

  /**
   * Get screening statistics
   * GET /api/aml/stats
   */
  getScreeningStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const requestId = uuidv4();
    const startTime = Date.now();
    
    try {
      this.logger.info('Screening stats request', { requestId });

      // Mock statistics - would come from database
      const stats = {
        totalChecks: 1247,
        highRiskCount: 23,
        mediumRiskCount: 156,
        lowRiskCount: 1068,
        last24Hours: 89,
        averageRiskScore: 28.5,
        topRiskFlags: [
          { type: 'high_volume', count: 45 },
          { type: 'exchange', count: 32 },
          { type: 'mixer', count: 18 },
        ],
      };

      const response: ApiResponse<typeof stats> = {
        success: true,
        data: stats,
        timestamp: new Date().toISOString(),
        requestId,
      };

      const duration = Date.now() - startTime;
      this.logger.apiRequest('GET', '/api/aml/stats', 200, duration, { requestId });

      res.status(200).json(response);

    } catch (error) {
      const duration = Date.now() - startTime;
      
      this.logger.error('Screening stats controller error', error as Error, {
        requestId,
        duration,
      });

      next(error);
    }
  };

  /**
   * Get specific wallet screening
   * GET /api/aml/screening/:address
   */
  getWalletScreening = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const requestId = uuidv4();
    const startTime = Date.now();
    
    try {
      const { address } = req.params;

      if (!address) {
        throw new ValidationError('Wallet address is required');
      }

      const sanitizedAddress = sanitizeWalletAddress(address);
      
      if (!validateWalletAddress(sanitizedAddress)) {
        throw new ValidationError('Invalid wallet address format');
      }

      this.logger.info('Get wallet screening request', {
        address: sanitizedAddress,
        requestId,
      });

      // This would query the database for existing screening
      // For now, return mock data
      const mockScreening = {
        id: uuidv4(),
        userId: req.user?.id,
        walletAddress: sanitizedAddress,
        riskLevel: 'medium' as const,
        riskScore: 45,
        flags: [
          {
            type: 'high_volume',
            severity: 'medium',
            description: 'Unusually high transaction volume',
            source: 'Volume Analysis',
            confidence: 0.6,
          }
        ],
        metadata: {
          walletType: 'hot',
          network: 'ethereum',
          transactionCount: 2500,
          volume24h: 15000,
          balance: 5.2,
        },
        timestamp: new Date(),
        cached: false,
        apiProvider: 'elliptic',
      };

      const response: ApiResponse<WalletScreening> = {
        success: true,
        data: mockScreening,
        timestamp: new Date().toISOString(),
        requestId,
      };

      const duration = Date.now() - startTime;
      this.logger.apiRequest('GET', '/api/aml/screening/:address', 200, duration, {
        address: sanitizedAddress,
        requestId,
      });

      res.status(200).json(response);

    } catch (error) {
      const duration = Date.now() - startTime;
      
      this.logger.error('Get wallet screening controller error', error as Error, {
        requestId,
        duration,
      });

      next(error);
    }
  };

  /**
   * Health check endpoint
   * GET /api/aml/health
   */
  healthCheck = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const requestId = uuidv4();
    const startTime = Date.now();
    
    try {
      this.logger.info('Health check request', { requestId });

      // Check AML service health
      const health = await this.amlService.healthCheck();

      const response: ApiResponse<{
        status: 'healthy' | 'unhealthy';
        services: any;
        uptime: number;
      }> = {
        success: true,
        data: {
          status: health.healthy ? 'healthy' : 'unhealthy',
          services: health.services,
          uptime: process.uptime(),
        },
        timestamp: new Date().toISOString(),
        requestId,
      };

      const duration = Date.now() - startTime;
      this.logger.apiRequest('GET', '/api/aml/health', health.healthy ? 200 : 503, duration, { requestId });

      res.status(health.healthy ? 200 : 503).json(response);

    } catch (error) {
      const duration = Date.now() - startTime;
      
      this.logger.error('Health check controller error', error as Error, {
        requestId,
        duration,
      });

      next(error);
    }
  };
}

export default AMLController;

