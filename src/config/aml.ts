/**
 * AML Configuration for V-DEX
 * @fileoverview Configuration for AML service integration
 */

import { AMLConfig } from '@/types/aml';

/**
 * AML Configuration
 */
export const amlConfig: AMLConfig = {
  apiUrl: import.meta.env.VITE_AML_API_URL || 'https://api.elliptic.co/v2',
  apiKey: import.meta.env.VITE_AML_API_KEY || 'demo_key_for_simulation',
  apiSecret: import.meta.env.VITE_AML_API_SECRET || 'demo_secret_for_simulation',
  timeout: parseInt(import.meta.env.VITE_AML_TIMEOUT || '5000'),
  retryAttempts: parseInt(import.meta.env.VITE_AML_RETRY_ATTEMPTS || '3'),
  enabled: import.meta.env.VITE_AML_ENABLED !== 'false',
};

/**
 * Create AML service instance
 */
export const createAMLService = () => {
  if (!amlConfig.enabled) {
    console.warn('AML service is disabled');
    return null;
  }

  if (!amlConfig.apiKey) {
    console.warn('AML API key not configured');
    return null;
  }

  // Dynamic import to avoid issues when AML is disabled
  return import('@/services/aml.service').then(module => {
    const { AMLService } = module;
    return new AMLService(amlConfig);
  });
};

/**
 * Check if AML is properly configured
 */
export const isAMLConfigured = (): boolean => {
  return amlConfig.enabled && !!amlConfig.apiKey && !!amlConfig.apiUrl;
};

/**
 * Get AML status
 */
export const getAMLStatus = () => {
  return {
    enabled: amlConfig.enabled,
    configured: isAMLConfigured(),
    apiUrl: amlConfig.apiUrl,
    hasApiKey: !!amlConfig.apiKey,
  };
};

export default amlConfig;
