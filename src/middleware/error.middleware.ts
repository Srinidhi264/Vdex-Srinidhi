/**
 * Error Handling Middleware
 * @fileoverview Centralized error handling middleware
 */

import { Request, Response, NextFunction } from 'express';
import { createLogger } from '../utils/logger';
import { AMLError, ValidationError, ExternalAPIError } from '../types/aml';

interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
  requestId?: string;
}

/**
 * Global error handling middleware
 */
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const logger = createLogger('ErrorHandler');
  const requestId = req.headers['x-request-id'] as string || 'unknown';

  // Log the error
  logger.error('Unhandled error', error, {
    requestId,
    path: req.path,
    method: req.method,
    body: req.body,
    query: req.query,
    params: req.params,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  });

  let statusCode = 500;
  let errorResponse: ErrorResponse;

  // Handle custom AML errors
  if (error instanceof AMLError) {
    statusCode = error.statusCode;
    errorResponse = {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
      timestamp: new Date().toISOString(),
      requestId,
    };
  }
  // Handle validation errors
  else if (error instanceof ValidationError) {
    statusCode = 400;
    errorResponse = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: error.message,
        details: error.details,
      },
      timestamp: new Date().toISOString(),
      requestId,
    };
  }
  // Handle external API errors
  else if (error instanceof ExternalAPIError) {
    statusCode = 502;
    errorResponse = {
      success: false,
      error: {
        code: 'EXTERNAL_API_ERROR',
        message: error.message,
        details: error.details,
      },
      timestamp: new Date().toISOString(),
      requestId,
    };
  }
  // Handle Axios errors
  else if (error.name === 'AxiosError') {
    const axiosError = error as any;
    statusCode = axiosError.response?.status || 500;
    errorResponse = {
      success: false,
      error: {
        code: 'EXTERNAL_API_ERROR',
        message: axiosError.response?.data?.message || axiosError.message,
        details: {
          status: axiosError.response?.status,
          url: axiosError.config?.url,
        },
      },
      timestamp: new Date().toISOString(),
      requestId,
    };
  }
  // Handle JWT errors
  else if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    errorResponse = {
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid authentication token',
      },
      timestamp: new Date().toISOString(),
      requestId,
    };
  }
  else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    errorResponse = {
      success: false,
      error: {
        code: 'TOKEN_EXPIRED',
        message: 'Authentication token has expired',
      },
      timestamp: new Date().toISOString(),
      requestId,
    };
  }
  // Handle Redis errors
  else if (error.message.includes('Redis')) {
    statusCode = 503;
    errorResponse = {
      success: false,
      error: {
        code: 'CACHE_ERROR',
        message: 'Cache service temporarily unavailable',
      },
      timestamp: new Date().toISOString(),
      requestId,
    };
  }
  // Handle database errors
  else if (error.message.includes('database') || error.message.includes('SQL')) {
    statusCode = 503;
    errorResponse = {
      success: false,
      error: {
        code: 'DATABASE_ERROR',
        message: 'Database service temporarily unavailable',
      },
      timestamp: new Date().toISOString(),
      requestId,
    };
  }
  // Handle generic errors
  else {
    statusCode = 500;
    errorResponse = {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: process.env.NODE_ENV === 'production' 
          ? 'An internal server error occurred' 
          : error.message,
        details: process.env.NODE_ENV === 'development' ? {
          stack: error.stack,
          name: error.name,
        } : undefined,
      },
      timestamp: new Date().toISOString(),
      requestId,
    };
  }

  // Send error response
  res.status(statusCode).json(errorResponse);
};

/**
 * 404 handler for undefined routes
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  const logger = createLogger('NotFoundHandler');
  
  logger.warn('Route not found', {
    path: req.path,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  });

  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
    },
    timestamp: new Date().toISOString(),
  });
};

/**
 * Async error wrapper for route handlers
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default errorHandler;

