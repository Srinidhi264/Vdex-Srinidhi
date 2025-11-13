/**
 * AML Routes - Express Router Configuration
 * @fileoverview REST API routes for AML functionality
 */

import { Router } from 'express';
import { AMLController } from '../controllers/aml.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { rateLimitMiddleware } from '../middleware/rateLimit.middleware';
import { validateRequest } from '../middleware/validation.middleware';
import { body, param, query } from 'express-validator';

/**
 * Create AML routes with proper middleware
 */
export const createAMLRoutes = (amlController: AMLController): Router => {
  const router = Router();

  // Apply rate limiting to all AML routes
  router.use(rateLimitMiddleware({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many AML requests from this IP, please try again later.',
  }));

  /**
   * POST /api/aml/check-wallet
   * Check wallet address for AML risk
   */
  router.post('/check-wallet', 
    authMiddleware, // Require authentication
    validateRequest([
      body('address')
        .notEmpty()
        .withMessage('Wallet address is required')
        .isLength({ min: 26, max: 62 })
        .withMessage('Invalid wallet address length')
        .matches(/^(0x[a-fA-F0-9]{40}|[13][a-km-zA-HJ-NP-Z1-9]{25,34}|[1-9A-HJ-NP-Za-km-z]{32,44})$/)
        .withMessage('Invalid wallet address format'),
    ]),
    amlController.checkWallet
  );

  /**
   * GET /api/aml/history
   * Get user's wallet screening history
   */
  router.get('/history',
    authMiddleware,
    validateRequest([
      query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
      query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    ]),
    amlController.getScreeningHistory
  );

  /**
   * GET /api/aml/stats
   * Get screening statistics
   */
  router.get('/stats',
    authMiddleware,
    amlController.getScreeningStats
  );

  /**
   * GET /api/aml/screening/:address
   * Get specific wallet screening by address
   */
  router.get('/screening/:address',
    authMiddleware,
    validateRequest([
      param('address')
        .notEmpty()
        .withMessage('Wallet address is required')
        .isLength({ min: 26, max: 62 })
        .withMessage('Invalid wallet address length')
        .matches(/^(0x[a-fA-F0-9]{40}|[13][a-km-zA-HJ-NP-Z1-9]{25,34}|[1-9A-HJ-NP-Za-km-z]{32,44})$/)
        .withMessage('Invalid wallet address format'),
    ]),
    amlController.getWalletScreening
  );

  /**
   * GET /api/aml/health
   * Health check endpoint (no auth required)
   */
  router.get('/health',
    amlController.healthCheck
  );

  return router;
};

export default createAMLRoutes;

