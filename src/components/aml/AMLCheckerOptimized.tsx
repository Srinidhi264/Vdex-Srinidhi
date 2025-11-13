/**
 * Optimized AML Checker Component
 * @fileoverview Memoized AML checker with error boundaries and performance optimization
 */

import React, { memo, useCallback, useState, useMemo } from 'react';
import { Shield, AlertTriangle, Loader2, CheckCircle, XCircle, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAML } from '@/hooks/useAML';
import { RiskAssessment } from '@/types/aml';
import ErrorBoundary from './ErrorBoundary';

interface AMLCheckerProps {
  showDetails?: boolean;
  className?: string;
  onRiskAssessment?: (riskLevel: string, riskScore: number) => void;
  placeholder?: string;
  disabled?: boolean;
}

const AMLChecker = memo<AMLCheckerProps>(({
  showDetails = false,
  className = '',
  onRiskAssessment,
  placeholder = 'Enter wallet address...',
  disabled = false,
}) => {
  const [address, setAddress] = useState('');
  const [lastResult, setLastResult] = useState<RiskAssessment | null>(null);
  const { checkWallet, isLoading, error, isConfigured } = useAML();

  // Memoized risk level color
  const getRiskColor = useCallback((riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'medium': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'high': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
    }
  }, []);

  // Memoized risk icon
  const getRiskIcon = useCallback((riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'medium': return <AlertTriangle className="h-5 w-5 text-yellow-400" />;
      case 'high': return <XCircle className="h-5 w-5 text-red-400" />;
      default: return <Info className="h-5 w-5 text-gray-400" />;
    }
  }, []);

  // Memoized flag severity color
  const getFlagColor = useCallback((severity: string) => {
    switch (severity) {
      case 'low': return 'bg-green-500/20 text-green-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400';
      case 'high': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  }, []);

  const handleCheck = useCallback(async () => {
    if (!address.trim()) return;

    try {
      const result = await checkWallet(address);
      if (result) {
        setLastResult(result);
        onRiskAssessment?.(result.riskLevel, result.riskScore);
      }
    } catch (err) {
      console.error('AML check failed:', err);
    }
  }, [address, checkWallet, onRiskAssessment]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isLoading) {
      handleCheck();
    }
  }, [handleCheck, isLoading]);

  // Memoized risk assessment display
  const riskAssessmentDisplay = useMemo(() => {
    if (!lastResult) return null;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getRiskIcon(lastResult.riskLevel)}
            <span className="font-medium text-white">Risk Assessment</span>
          </div>
          <Badge className={getRiskColor(lastResult.riskLevel)}>
            {lastResult.riskLevel.toUpperCase()}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-gray-400">Risk Score</div>
            <div className="text-lg font-semibold text-white">{lastResult.riskScore}/100</div>
          </div>
          <div>
            <div className="text-sm text-gray-400">Confidence</div>
            <div className="text-lg font-semibold text-white">
              {Math.round(lastResult.confidence * 100)}%
            </div>
          </div>
        </div>

        {showDetails && (
          <>
            <Separator />
            
            {/* Risk Flags */}
            {lastResult.flags.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-white mb-2">Risk Flags</h4>
                <div className="space-y-2">
                  {lastResult.flags.map((flag, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <Badge className={getFlagColor(flag.severity)} size="sm">
                        {flag.severity}
                      </Badge>
                      <div className="flex-1">
                        <div className="text-sm text-white">{flag.description}</div>
                        <div className="text-xs text-gray-400">
                          Source: {flag.source} • Confidence: {Math.round(flag.confidence * 100)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Metadata */}
            {lastResult.metadata && (
              <div>
                <h4 className="text-sm font-medium text-white mb-2">Wallet Information</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-400">Type:</span>
                    <span className="text-white ml-1 capitalize">{lastResult.metadata.walletType}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Network:</span>
                    <span className="text-white ml-1 capitalize">{lastResult.metadata.network}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Transactions:</span>
                    <span className="text-white ml-1">{lastResult.metadata.transactionCount?.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">24h Volume:</span>
                    <span className="text-white ml-1">${lastResult.metadata.volume24h?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }, [lastResult, showDetails, getRiskIcon, getRiskColor, getFlagColor]);

  if (!isConfigured) {
    return (
      <ErrorBoundary>
        <Card className={className}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              AML Checker
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                AML service is running in simulation mode. Configure AML API credentials for real-time data.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            AML Checker
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Input Section */}
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder={placeholder}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading || disabled}
              className="flex-1"
            />
            <Button
              onClick={handleCheck}
              disabled={!address.trim() || isLoading || disabled}
              size="sm"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Shield className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Results Display */}
          {riskAssessmentDisplay}
        </CardContent>
      </Card>
    </ErrorBoundary>
  );
});

AMLChecker.displayName = 'AMLChecker';

export default AMLChecker;

