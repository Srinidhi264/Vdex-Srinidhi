/**
 * Redis Configuration and Caching Service
 * @fileoverview Redis client configuration and caching utilities for AML service
 */

import Redis from 'redis';
import { createLogger } from '../utils/logger';

interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db: number;
  retryDelayOnFailover: number;
  maxRetriesPerRequest: number;
  connectTimeout: number;
  lazyConnect: boolean;
}

interface CacheOptions {
  ttl?: number; // Time to live in seconds
  prefix?: string;
}

export class CacheService {
  private readonly client: Redis.RedisClientType;
  private readonly logger = createLogger('CacheService');
  private readonly defaultTTL: number = 3600; // 1 hour
  private readonly keyPrefix: string = 'vdex:aml:';

  constructor(config: RedisConfig) {
    this.client = this.createRedisClient(config);
  }

  /**
   * Create Redis client with proper configuration
   */
  private createRedisClient(config: RedisConfig): Redis.RedisClientType {
    const client = Redis.createClient({
      socket: {
        host: config.host,
        port: config.port,
        connectTimeout: config.connectTimeout,
      },
      password: config.password,
      database: config.db,
      retryDelayOnFailover: config.retryDelayOnFailover,
      maxRetriesPerRequest: config.maxRetriesPerRequest,
      lazyConnect: config.lazyConnect,
    });

    // Event handlers
    client.on('error', (err) => {
      this.logger.error('Redis client error', err);
    });

    client.on('connect', () => {
      this.logger.info('Redis client connected', {
        host: config.host,
        port: config.port,
        db: config.db,
      });
    });

    client.on('ready', () => {
      this.logger.info('Redis client ready');
    });

    client.on('end', () => {
      this.logger.info('Redis client connection ended');
    });

    client.on('reconnecting', () => {
      this.logger.info('Redis client reconnecting');
    });

    return client;
  }

  /**
   * Connect to Redis
   */
  async connect(): Promise<void> {
    try {
      await this.client.connect();
      this.logger.info('Cache service connected successfully');
    } catch (error) {
      this.logger.error('Failed to connect to Redis', error as Error);
      throw error;
    }
  }

  /**
   * Disconnect from Redis
   */
  async disconnect(): Promise<void> {
    try {
      await this.client.quit();
      this.logger.info('Cache service disconnected');
    } catch (error) {
      this.logger.error('Failed to disconnect from Redis', error as Error);
    }
  }

  /**
   * Get value from cache
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const fullKey = this.buildKey(key);
      const value = await this.client.get(fullKey);
      
      if (value === null) {
        return null;
      }

      return JSON.parse(value) as T;
    } catch (error) {
      this.logger.error('Cache get error', error as Error, { key });
      return null;
    }
  }

  /**
   * Set value in cache with TTL
   */
  async set<T>(key: string, value: T, options: CacheOptions = {}): Promise<boolean> {
    try {
      const fullKey = this.buildKey(key);
      const ttl = options.ttl || this.defaultTTL;
      const serializedValue = JSON.stringify(value);

      await this.client.setEx(fullKey, ttl, serializedValue);
      
      this.logger.debug('Cache set successful', {
        key: fullKey,
        ttl,
        valueSize: serializedValue.length,
      });

      return true;
    } catch (error) {
      this.logger.error('Cache set error', error as Error, { key });
      return false;
    }
  }

  /**
   * Delete value from cache
   */
  async delete(key: string): Promise<boolean> {
    try {
      const fullKey = this.buildKey(key);
      const result = await this.client.del(fullKey);
      
      this.logger.debug('Cache delete', {
        key: fullKey,
        deleted: result > 0,
      });

      return result > 0;
    } catch (error) {
      this.logger.error('Cache delete error', error as Error, { key });
      return false;
    }
  }

  /**
   * Check if key exists in cache
   */
  async exists(key: string): Promise<boolean> {
    try {
      const fullKey = this.buildKey(key);
      const result = await this.client.exists(fullKey);
      return result === 1;
    } catch (error) {
      this.logger.error('Cache exists error', error as Error, { key });
      return false;
    }
  }

  /**
   * Get TTL for a key
   */
  async getTTL(key: string): Promise<number> {
    try {
      const fullKey = this.buildKey(key);
      return await this.client.ttl(fullKey);
    } catch (error) {
      this.logger.error('Cache TTL error', error as Error, { key });
      return -1;
    }
  }

  /**
   * Extend TTL for a key
   */
  async extendTTL(key: string, ttl: number): Promise<boolean> {
    try {
      const fullKey = this.buildKey(key);
      const result = await this.client.expire(fullKey, ttl);
      
      this.logger.debug('Cache TTL extended', {
        key: fullKey,
        ttl,
        success: result,
      });

      return result;
    } catch (error) {
      this.logger.error('Cache extend TTL error', error as Error, { key });
      return false;
    }
  }

  /**
   * Get multiple values at once
   */
  async mget<T>(keys: string[]): Promise<(T | null)[]> {
    try {
      const fullKeys = keys.map(key => this.buildKey(key));
      const values = await this.client.mGet(fullKeys);
      
      return values.map(value => 
        value === null ? null : JSON.parse(value) as T
      );
    } catch (error) {
      this.logger.error('Cache mget error', error as Error, { keys });
      return keys.map(() => null);
    }
  }

  /**
   * Set multiple values at once
   */
  async mset<T>(keyValuePairs: Array<{ key: string; value: T; ttl?: number }>): Promise<boolean> {
    try {
      const pipeline = this.client.multi();
      
      for (const { key, value, ttl } of keyValuePairs) {
        const fullKey = this.buildKey(key);
        const serializedValue = JSON.stringify(value);
        const finalTTL = ttl || this.defaultTTL;
        
        pipeline.setEx(fullKey, finalTTL, serializedValue);
      }

      await pipeline.exec();
      
      this.logger.debug('Cache mset successful', {
        count: keyValuePairs.length,
      });

      return true;
    } catch (error) {
      this.logger.error('Cache mset error', error as Error, { count: keyValuePairs.length });
      return false;
    }
  }

  /**
   * Clear all cache entries with prefix
   */
  async clearPattern(pattern: string): Promise<number> {
    try {
      const fullPattern = this.buildKey(pattern);
      const keys = await this.client.keys(fullPattern);
      
      if (keys.length === 0) {
        return 0;
      }

      const result = await this.client.del(keys);
      
      this.logger.info('Cache pattern cleared', {
        pattern: fullPattern,
        keysDeleted: result,
      });

      return result;
    } catch (error) {
      this.logger.error('Cache clear pattern error', error as Error, { pattern });
      return 0;
    }
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<{
    connected: boolean;
    memory: any;
    keyspace: any;
    info: any;
  }> {
    try {
      const info = await this.client.info();
      const memory = await this.client.info('memory');
      const keyspace = await this.client.info('keyspace');
      
      return {
        connected: this.client.isOpen,
        memory: this.parseInfo(memory),
        keyspace: this.parseInfo(keyspace),
        info: this.parseInfo(info),
      };
    } catch (error) {
      this.logger.error('Cache stats error', error as Error);
      return {
        connected: false,
        memory: {},
        keyspace: {},
        info: {},
      };
    }
  }

  /**
   * Health check for cache service
   */
  async healthCheck(): Promise<{ healthy: boolean; latency?: number }> {
    try {
      const startTime = Date.now();
      await this.client.ping();
      const latency = Date.now() - startTime;
      
      return { healthy: true, latency };
    } catch (error) {
      this.logger.error('Cache health check failed', error as Error);
      return { healthy: false };
    }
  }

  /**
   * Build full cache key with prefix
   */
  private buildKey(key: string): string {
    return `${this.keyPrefix}${key}`;
  }

  /**
   * Parse Redis INFO output
   */
  private parseInfo(info: string): any {
    const result: any = {};
    const lines = info.split('\r\n');
    
    for (const line of lines) {
      if (line.includes(':')) {
        const [key, value] = line.split(':');
        result[key] = value;
      }
    }
    
    return result;
  }

  /**
   * Get the Redis client (for advanced operations)
   */
  getClient(): Redis.RedisClientType {
    return this.client;
  }
}

/**
 * Default Redis configuration
 */
export const defaultRedisConfig: RedisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DB || '0'),
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  connectTimeout: 10000,
  lazyConnect: true,
};

export default CacheService;

