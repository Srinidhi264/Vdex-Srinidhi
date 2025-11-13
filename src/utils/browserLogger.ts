/**
 * Browser-compatible logger for client-side use
 * Replaces Winston logger to avoid Node.js module dependencies
 */

export type LogLevel = 'error' | 'warn' | 'info' | 'debug';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  service?: string;
  metadata?: Record<string, any>;
}

class BrowserLogger {
  private service: string;
  private isDebug: boolean;

  constructor(service: string = 'App') {
    this.service = service;
    this.isDebug = import.meta.env.DEV || false;
  }

  private formatMessage(level: LogLevel, message: string, metadata?: Record<string, any>): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      service: this.service,
      metadata
    };
  }

  private log(level: LogLevel, message: string, metadata?: Record<string, any>): void {
    const entry = this.formatMessage(level, message, metadata);
    
    // Only log debug messages in development
    if (level === 'debug' && !this.isDebug) {
      return;
    }

    // Use console methods for browser compatibility
    switch (level) {
      case 'error':
        console.error(`[${entry.service}] ${entry.message}`, entry.metadata || '');
        break;
      case 'warn':
        console.warn(`[${entry.service}] ${entry.message}`, entry.metadata || '');
        break;
      case 'info':
        console.info(`[${entry.service}] ${entry.message}`, entry.metadata || '');
        break;
      case 'debug':
        console.debug(`[${entry.service}] ${entry.message}`, entry.metadata || '');
        break;
    }
  }

  error(message: string, metadata?: Record<string, any>): void {
    this.log('error', message, metadata);
  }

  warn(message: string, metadata?: Record<string, any>): void {
    this.log('warn', message, metadata);
  }

  info(message: string, metadata?: Record<string, any>): void {
    this.log('info', message, metadata);
  }

  debug(message: string, metadata?: Record<string, any>): void {
    this.log('debug', message, metadata);
  }
}

export const createBrowserLogger = (service: string): BrowserLogger => {
  return new BrowserLogger(service);
};

// Export a default logger instance
export const logger = createBrowserLogger('App');

