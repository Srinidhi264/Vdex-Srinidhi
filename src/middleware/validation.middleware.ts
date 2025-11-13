/**
 * Validation Middleware
 * @fileoverview Request validation middleware using express-validator
 */

import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { createLogger } from '../utils/logger';

/**
 * Validate request based on validation chains
 */
export const validateRequest = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const logger = createLogger('ValidationMiddleware');
    
    try {
      // Run all validations
      await Promise.all(validations.map(validation => validation.run(req)));
      
      // Check for validation errors
      const errors = validationResult(req);
      
      if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(error => ({
          field: error.type === 'field' ? error.path : 'unknown',
          message: error.msg,
          value: error.type === 'field' ? error.value : undefined,
        }));

        logger.warn('Validation failed', {
          errors: errorMessages,
          path: req.path,
          method: req.method,
          body: req.body,
          query: req.query,
          params: req.params,
        });

        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Request validation failed',
            details: errorMessages,
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      next();
    } catch (error) {
      logger.error('Validation middleware error', error as Error);
      res.status(500).json({
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'Validation error',
        },
        timestamp: new Date().toISOString(),
      });
    }
  };
};

/**
 * Sanitize wallet address
 */
export const sanitizeWalletAddress = (address: string): string => {
  return address.trim().toLowerCase();
};

/**
 * Validate wallet address format
 */
export const validateWalletAddress = (address: string): boolean => {
  if (!address || typeof address !== 'string') return false;
  
  const ethereumRegex = /^0x[a-fA-F0-9]{40}$/;
  const bitcoinRegex = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;
  const solanaRegex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
  
  return ethereumRegex.test(address) || bitcoinRegex.test(address) || solanaRegex.test(address);
};

/**
 * Determine network from address format
 */
export const determineNetwork = (address: string): string => {
  if (/^0x[a-fA-F0-9]{40}$/.test(address)) return 'ethereum';
  if (/^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(address)) return 'bitcoin';
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) return 'solana';
  return 'unknown';
};

export default validateRequest;

