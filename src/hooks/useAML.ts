/**
 * AML Hook for React Integration
 * @fileoverview Custom hook for AML functionality
 */

import { useState, useEffect, useCallback } from 'react';
import { RiskAssessment, AMLStatus, AMLError } from '@/types/aml';
import { createAMLService, isAMLConfigured, amlConfig } from '@/config/aml';

export interface UseAMLReturn {
  status: AMLStatus;
  checkWallet: (address: string) => Promise<RiskAssessment | null>;
  isConfigured: boolean;
  isLoading: boolean;
  error: string | null;
}

export const useAML = (): UseAMLReturn => {
  const [status, setStatus] = useState<AMLStatus>({
    isChecking: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [amlService, setAmlService] = useState<any>(null);

  const isConfigured = isAMLConfigured();

  // Initialize AML service
  useEffect(() => {
    if (isConfigured) {
      createAMLService().then(service => {
        setAmlService(service);
      }).catch(err => {
        console.error('Failed to initialize AML service:', err);
        setError('Failed to initialize AML service');
      });
    } else {
      // Initialize with demo configuration
      createAMLService().then(service => {
        setAmlService(service);
      }).catch(err => {
        console.error('Failed to initialize AML service:', err);
        setError('Failed to initialize AML service');
      });
    }
  }, [isConfigured]);

  const checkWallet = useCallback(async (address: string): Promise<RiskAssessment | null> => {
    if (!amlService) {
      setError('AML service not available');
      return null;
    }

    if (!address || address.trim() === '') {
      setError('Wallet address is required');
      return null;
    }

    setIsLoading(true);
    setStatus(prev => ({ ...prev, isChecking: true, error: undefined }));
    setError(null);

    try {
      let assessment: RiskAssessment;

      // Use simulation mode if no real API key is configured
      if (amlConfig.apiKey === '') {
        assessment = await amlService.simulateRiskAssessment(address);
      } else {
        assessment = await amlService.assessWalletRisk(address);
      }

      setStatus(prev => ({
        ...prev,
        isChecking: false,
        lastCheck: new Date(),
        riskLevel: assessment.riskLevel,
        error: undefined,
      }));

      return assessment;

    } catch (err) {
      const errorMessage = err instanceof AMLError ? err.message : 'Failed to check wallet risk';
      setError(errorMessage);
      setStatus(prev => ({
        ...prev,
        isChecking: false,
        error: errorMessage,
      }));
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [isConfigured, amlService]);

  return {
    status,
    checkWallet,
    isConfigured,
    isLoading,
    error,
  };
};

export default useAML;
