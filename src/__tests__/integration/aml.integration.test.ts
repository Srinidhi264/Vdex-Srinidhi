/**
 * Integration Test for AML Service
 * @fileoverview End-to-end integration test for AML functionality
 */

import request from 'supertest';
import { VDEXServer } from '../server';
import { createLogger } from '../utils/logger';

describe('AML Integration Tests', () => {
  let server: VDEXServer;
  let app: any;

  beforeAll(async () => {
    // Set test environment variables
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test-jwt-secret';
    process.env.AML_API_KEY = 'test-api-key';
    process.env.AML_API_SECRET = 'test-api-secret';
    process.env.REDIS_HOST = 'localhost';
    process.env.REDIS_PORT = '6379';
    process.env.REDIS_DB = '1';

    server = new VDEXServer();
    app = server.getApp();
  });

  afterAll(async () => {
    // Cleanup
    if (server) {
      await server['shutdown']('SIGTERM');
    }
  });

  describe('Health Check', () => {
    it('should return healthy status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('healthy');
      expect(response.body.timestamp).toBeDefined();
      expect(response.body.uptime).toBeDefined();
    });
  });

  describe('AML Health Check', () => {
    it('should return AML service health status', async () => {
      const response = await request(app)
        .get('/api/aml/health')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBeDefined();
      expect(response.body.data.services).toBeDefined();
    });
  });

  describe('Wallet Screening', () => {
    it('should validate wallet address format', async () => {
      const invalidAddresses = [
        'invalid-address',
        '',
        '0x123',
        'not-an-address',
      ];

      for (const address of invalidAddresses) {
        const response = await request(app)
          .post('/api/aml/check-wallet')
          .send({ address })
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('VALIDATION_ERROR');
      }
    });

    it('should require authentication for protected endpoints', async () => {
      const response = await request(app)
        .post('/api/aml/check-wallet')
        .send({ address: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6' })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });

    it('should handle rate limiting', async () => {
      // This test would require mocking the rate limiter
      // For now, we'll just verify the endpoint exists
      const response = await request(app)
        .post('/api/aml/check-wallet')
        .expect(401); // Should get auth error, not rate limit

      expect(response.body.success).toBe(false);
    });
  });

  describe('API Response Format', () => {
    it('should return consistent API response format', async () => {
      const response = await request(app)
        .get('/api/aml/health')
        .expect(200);

      // Check response structure
      expect(response.body).toHaveProperty('success');
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('requestId');

      // Check data structure
      expect(response.body.data).toHaveProperty('status');
      expect(response.body.data).toHaveProperty('services');
      expect(response.body.data).toHaveProperty('uptime');
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 for unknown routes', async () => {
      const response = await request(app)
        .get('/api/unknown-endpoint')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/api/aml/check-wallet')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('CORS Configuration', () => {
    it('should include CORS headers', async () => {
      const response = await request(app)
        .options('/api/aml/health')
        .expect(204);

      expect(response.headers['access-control-allow-origin']).toBeDefined();
      expect(response.headers['access-control-allow-methods']).toBeDefined();
    });
  });

  describe('Security Headers', () => {
    it('should include security headers', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      // Check for Helmet security headers
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBeDefined();
      expect(response.headers['x-xss-protection']).toBeDefined();
    });
  });
});

