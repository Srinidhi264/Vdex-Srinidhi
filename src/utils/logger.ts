/**
 * Logger Utility
 * @fileoverview Centralized logging utility with Winston
 */

import winston from 'winston';
import path from 'path';

interface LogContext {
  [key: string]: any;
}

class Logger {
  private logger: winston.Logger;

  constructor(service: string) {
    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json(),
        winston.format.printf(({ timestamp, level, message, service: logService, ...meta }) => {
          return JSON.stringify({
            timestamp,
            level,
            service: logService || service,
            message,
            ...meta,
          });
        })
      ),
      defaultMeta: { service },
      transports: [
        // Console transport
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple(),
            winston.format.printf(({ timestamp, level, message, service: logService, ...meta }) => {
              const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
              return `${timestamp} [${logService || service}] ${level}: ${message}${metaStr}`;
            })
          ),
        }),
        // File transport for errors
        new winston.transports.File({
          filename: path.join(process.cwd(), 'logs', 'error.log'),
          level: 'error',
          maxsize: 5242880, // 5MB
          maxFiles: 5,
        }),
        // File transport for all logs
        new winston.transports.File({
          filename: path.join(process.cwd(), 'logs', 'combined.log'),
          maxsize: 5242880, // 5MB
          maxFiles: 5,
        }),
      ],
    });
  }

  /**
   * Log debug message
   */
  debug(message: string, context?: LogContext): void {
    this.logger.debug(message, context);
  }

  /**
   * Log info message
   */
  info(message: string, context?: LogContext): void {
    this.logger.info(message, context);
  }

  /**
   * Log warning message
   */
  warn(message: string, context?: LogContext): void {
    this.logger.warn(message, context);
  }

  /**
   * Log error message
   */
  error(message: string, error?: Error, context?: LogContext): void {
    const errorContext = error ? {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
      ...context,
    } : context;

    this.logger.error(message, errorContext);
  }

  /**
   * Log API request
   */
  apiRequest(method: string, path: string, statusCode: number, duration: number, context?: LogContext): void {
    this.logger.info('API Request', {
      method,
      path,
      statusCode,
      duration,
      ...context,
    });
  }

  /**
   * Log performance metrics
   */
  performance(operation: string, duration: number, context?: LogContext): void {
    this.logger.info('Performance', {
      operation,
      duration,
      ...context,
    });
  }

  /**
   * Log security events
   */
  security(event: string, context?: LogContext): void {
    this.logger.warn('Security Event', {
      event,
      ...context,
    });
  }

  /**
   * Log business events
   */
  business(event: string, context?: LogContext): void {
    this.logger.info('Business Event', {
      event,
      ...context,
    });
  }
}

/**
 * Create logger instance
 */
export const createLogger = (service: string): Logger => {
  return new Logger(service);
};

export default Logger;

