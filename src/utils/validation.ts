/**
 * Validation Utilities
 * @fileoverview Utility functions for data validation
 */

/**
 * Sanitize wallet address
 */
export const sanitizeWalletAddress = (address: string): string => {
  if (!address || typeof address !== 'string') {
    throw new Error('Invalid address input');
  }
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

/**
 * Validate email format
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate UUID format
 */
export const validateUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

/**
 * Validate risk score
 */
export const validateRiskScore = (score: number): boolean => {
  return typeof score === 'number' && score >= 0 && score <= 100;
};

/**
 * Validate risk level
 */
export const validateRiskLevel = (level: string): boolean => {
  return ['low', 'medium', 'high'].includes(level);
};

/**
 * Sanitize string input
 */
export const sanitizeString = (input: string, maxLength: number = 255): string => {
  if (!input || typeof input !== 'string') return '';
  return input.trim().substring(0, maxLength);
};

/**
 * Validate pagination parameters
 */
export const validatePagination = (page: number, limit: number): { page: number; limit: number } => {
  const validPage = Math.max(1, Math.floor(page) || 1);
  const validLimit = Math.min(100, Math.max(1, Math.floor(limit) || 20));
  
  return { page: validPage, limit: validLimit };
};

/**
 * Validate IP address
 */
export const validateIPAddress = (ip: string): boolean => {
  const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  const ipv6Regex = /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
  
  return ipv4Regex.test(ip) || ipv6Regex.test(ip);
};

/**
 * Validate JSON string
 */
export const validateJSON = (jsonString: string): boolean => {
  try {
    JSON.parse(jsonString);
    return true;
  } catch {
    return false;
  }
};

/**
 * Escape HTML characters
 */
export const escapeHTML = (input: string): string => {
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  
  return input.replace(/[&<>"']/g, (char) => map[char]);
};

/**
 * Validate timestamp
 */
export const validateTimestamp = (timestamp: string | Date): boolean => {
  try {
    const date = new Date(timestamp);
    return !isNaN(date.getTime());
  } catch {
    return false;
  }
};

/**
 * Validate cache TTL
 */
export const validateCacheTTL = (ttl: number): boolean => {
  return typeof ttl === 'number' && ttl > 0 && ttl <= 86400; // Max 24 hours
};

export default {
  sanitizeWalletAddress,
  validateWalletAddress,
  determineNetwork,
  validateEmail,
  validateUUID,
  validateRiskScore,
  validateRiskLevel,
  sanitizeString,
  validatePagination,
  validateIPAddress,
  validateJSON,
  escapeHTML,
  validateTimestamp,
  validateCacheTTL,
};

