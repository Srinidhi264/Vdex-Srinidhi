/**
 * Main Express Server
 * @fileoverview Express server with AML integration, Redis caching, and comprehensive middleware
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { createServer } from 'http';
import { config } from 'dotenv';
import { AMLService } from './services/backend/aml.service';
import { CacheService, defaultRedisConfig } from './services/cache.service';
import { AMLController } from './controllers/aml.controller';
import { createAMLRoutes } from './routes/aml.routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { createLogger } from './utils/logger';

// Load environment variables
config();

interface ServerConfig {
  port: number;
  nodeEnv: string;
  corsOrigin: string;
  jwtSecret: string;
  amlApiKey: string;
  amlApiSecret: string;
  redisHost: string;
  redisPort: number;
  redisPassword?: string;
}

class VDEXServer {
  private app: express.Application;
  private server: any;
  private amlService: AMLService;
  private cacheService: CacheService;
  private amlController: AMLController;
  private logger = createLogger('VDEXServer');
  private config: ServerConfig;

  constructor() {
    this.config = this.loadConfig();
    this.app = express();
    this.setupMiddleware();
    this.setupServices();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  /**
   * Load configuration from environment variables
   */
  private loadConfig(): ServerConfig {
    const requiredEnvVars = [
      'JWT_SECRET',
      'AML_API_KEY',
      'AML_API_SECRET',
    ];

    for (const envVar of requiredEnvVars) {
      if (!process.env[envVar]) {
        throw new Error(`Required environment variable ${envVar} is not set`);
      }
    }

    return {
      port: parseInt(process.env.PORT || '3000'),
      nodeEnv: process.env.NODE_ENV || 'development',
      corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:8080',
      jwtSecret: process.env.JWT_SECRET!,
      amlApiKey: process.env.AML_API_KEY!,
      amlApiSecret: process.env.AML_API_SECRET!,
      redisHost: process.env.REDIS_HOST || 'localhost',
      redisPort: parseInt(process.env.REDIS_PORT || '6379'),
      redisPassword: process.env.REDIS_PASSWORD,
    };
  }

  /**
   * Setup Express middleware
   */
  private setupMiddleware(): void {
    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
    }));

    // CORS configuration
    this.app.use(cors({
      origin: this.config.corsOrigin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    }));

    // Compression
    this.app.use(compression());

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Request ID middleware
    this.app.use((req, res, next) => {
      req.headers['x-request-id'] = req.headers['x-request-id'] || 
        require('crypto').randomUUID();
      next();
    });

    // Request logging middleware
    this.app.use((req, res, next) => {
      const startTime = Date.now();
      
      res.on('finish', () => {
        const duration = Date.now() - startTime;
        this.logger.apiRequest(req.method, req.path, res.statusCode, duration, {
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          requestId: req.headers['x-request-id'],
        });
      });

      next();
    });
  }

  /**
   * Setup services (AML, Cache, etc.)
   */
  private async setupServices(): Promise<void> {
    try {
      // Initialize Redis cache service
      this.cacheService = new CacheService({
        ...defaultRedisConfig,
        host: this.config.redisHost,
        port: this.config.redisPort,
        password: this.config.redisPassword,
      });

      await this.cacheService.connect();
      this.logger.info('Cache service initialized');

      // Initialize AML service
      this.amlService = new AMLService(
        {
          apiUrl: process.env.AML_API_URL || 'https://api.elliptic.co/v2',
          apiKey: this.config.amlApiKey,
          apiSecret: this.config.amlApiSecret,
          timeout: parseInt(process.env.AML_TIMEOUT || '5000'),
          retryAttempts: parseInt(process.env.AML_RETRY_ATTEMPTS || '3'),
          enabled: process.env.AML_ENABLED !== 'false',
        },
        {
          host: this.config.redisHost,
          port: this.config.redisPort,
          password: this.config.redisPassword,
          db: parseInt(process.env.REDIS_DB || '0'),
        }
      );

      this.logger.info('AML service initialized');

      // Initialize AML controller
      this.amlController = new AMLController(this.amlService);
      this.logger.info('AML controller initialized');

    } catch (error) {
      this.logger.error('Failed to initialize services', error as Error);
      throw error;
    }
  }

  /**
   * Setup API routes
   */
  private setupRoutes(): void {
    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version || '1.0.0',
      });
    });

    // API routes
    this.app.use('/api/aml', createAMLRoutes(this.amlController));

    // 404 handler
    this.app.use(notFoundHandler);
  }

  /**
   * Setup error handling
   */
  private setupErrorHandling(): void {
    this.app.use(errorHandler);
  }

  /**
   * Start the server
   */
  async start(): Promise<void> {
    try {
      this.server = createServer(this.app);

      // Graceful shutdown handlers
      process.on('SIGTERM', () => this.shutdown('SIGTERM'));
      process.on('SIGINT', () => this.shutdown('SIGINT'));

      // Start listening
      this.server.listen(this.config.port, () => {
        this.logger.info('VDEX Server started', {
          port: this.config.port,
          nodeEnv: this.config.nodeEnv,
          corsOrigin: this.config.corsOrigin,
        });
      });

      // Handle server errors
      this.server.on('error', (error: Error) => {
        this.logger.error('Server error', error);
        process.exit(1);
      });

    } catch (error) {
      this.logger.error('Failed to start server', error as Error);
      throw error;
    }
  }

  /**
   * Graceful shutdown
   */
  private async shutdown(signal: string): Promise<void> {
    this.logger.info(`Received ${signal}, shutting down gracefully`);

    try {
      // Stop accepting new connections
      if (this.server) {
        this.server.close(() => {
          this.logger.info('HTTP server closed');
        });
      }

      // Cleanup services
      if (this.amlService) {
        await this.amlService.cleanup();
        this.logger.info('AML service cleaned up');
      }

      if (this.cacheService) {
        await this.cacheService.disconnect();
        this.logger.info('Cache service disconnected');
      }

      this.logger.info('Graceful shutdown completed');
      process.exit(0);

    } catch (error) {
      this.logger.error('Error during shutdown', error as Error);
      process.exit(1);
    }
  }

  /**
   * Get Express app instance
   */
  getApp(): express.Application {
    return this.app;
  }

  /**
   * Get server instance
   */
  getServer(): any {
    return this.server;
  }
}

// Start server if this file is run directly
if (require.main === module) {
  const server = new VDEXServer();
  server.start().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

export default VDEXServer;

