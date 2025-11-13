/**
 * AML Checker Component
 * @fileoverview Main AML checker component for wallet risk assessment
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Shield, ShieldAlert, ShieldCheck, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { RiskAssessment, RiskFlag } from '@/types/aml';
import { useAML } from '@/hooks/useAML';

interface AMLCheckerProps {
  walletAddress?: string;
  onRiskAssessment?: (assessment: RiskAssessment) => void;
  onError?: (error: Error) => void;
  autoCheck?: boolean;
  showDetails?: boolean;
  className?: string;
}

export const AMLChecker: React.FC<AMLCheckerProps> = ({
  walletAddress = '',
  onRiskAssessment,
  onError,
  autoCheck = false,
  showDetails = true,
  className = '',
}) => {
  const [address, setAddress] = useState(walletAddress);
  const [assessment, setAssessment] = useState<RiskAssessment | null>(null);
  const { status, checkWallet, isConfigured, isLoading, error } = useAML();

  // Auto-check when wallet address changes
  useEffect(() => {
    if (autoCheck && address && address.trim() !== '') {
      handleCheckWallet();
    }
  }, [address, autoCheck]);

  const handleCheckWallet = async () => {
    if (!address || address.trim() === '') {
      return;
    }

    const result = await checkWallet(address);
    if (result) {
      setAssessment(result);
      onRiskAssessment?.(result);
    } else {
      onError?.(new Error(error || 'Failed to check wallet'));
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return <ShieldCheck className="h-5 w-5 text-green-500" />;
      case 'medium':
        return <Shield className="h-5 w-5 text-yellow-500" />;
      case 'high':
        return <ShieldAlert className="h-5 w-5 text-red-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getRiskBadgeVariant = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return 'default';
      case 'medium':
        return 'secondary';
      case 'high':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return 'text-green-600';
      case 'medium':
        return 'text-yellow-600';
      case 'high':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getFlagIcon = (type: string) => {
    switch (type) {
      case 'sanctioned':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'exchange':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'mixer':
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case 'dark_web':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'high_volume':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'new_wallet':
        return <CheckCircle className="h-4 w-4 text-gray-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  if (!isConfigured) {
    return (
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
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          AML Risk Checker
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Input Section */}
        <div className="space-y-2">
          <label htmlFor="wallet-address" className="text-sm font-medium">
            Wallet Address
          </label>
          <div className="flex gap-2">
            <Input
              id="wallet-address"
              type="text"
              placeholder="Enter wallet address (0x...)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              disabled={isLoading}
            />
            <Button
              onClick={handleCheckWallet}
              disabled={!address || isLoading}
              size="sm"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Check'
              )}
            </Button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Assessment Results */}
        {assessment && (
          <div className="space-y-4">
            {/* Risk Summary */}
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center gap-3">
                {getRiskIcon(assessment.riskLevel)}
                <div>
                  <div className="font-semibold">Risk Level</div>
                  <div className={`text-sm ${getRiskColor(assessment.riskLevel)}`}>
                    {assessment.riskLevel.toUpperCase()}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">{assessment.riskScore}</div>
                <div className="text-sm text-gray-500">Risk Score</div>
              </div>
            </div>

            {/* Risk Flags */}
            {assessment.flags.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-semibold">Risk Flags</h4>
                <div className="space-y-2">
                  {assessment.flags.map((flag, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      {getFlagIcon(flag.type)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{flag.type.replace('_', ' ').toUpperCase()}</span>
                          <Badge variant={getRiskBadgeVariant(flag.severity)}>
                            {flag.severity}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {flag.description}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span>Source: {flag.source}</span>
                          <span>Confidence: {Math.round(flag.confidence * 100)}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Detailed Information */}
            {showDetails && (
              <div className="space-y-2">
                <h4 className="font-semibold">Wallet Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Type:</span>
                    <span className="ml-2 capitalize">{assessment.metadata.walletType}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Network:</span>
                    <span className="ml-2 capitalize">{assessment.metadata.network}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Transactions:</span>
                    <span className="ml-2">{assessment.metadata.transactionCount.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">24h Volume:</span>
                    <span className="ml-2">${assessment.metadata.volume24h.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Balance:</span>
                    <span className="ml-2">${assessment.metadata.balance.toLocaleString()}</span>
                  </div>
                  {assessment.metadata.walletAge && (
                    <>
                      <div>
                        <span className="text-gray-500">Wallet Age:</span>
                        <span className="ml-2">{assessment.metadata.walletAge.ageInDays} days ({assessment.metadata.walletAge.ageInYears} years)</span>
                      </div>
                      <div>
                        <span className="text-gray-500">First Transaction:</span>
                        <span className="ml-2">{new Date(assessment.metadata.walletAge.firstTransactionTimestamp).toLocaleDateString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Status:</span>
                        <span className="ml-2">{assessment.metadata.walletAge.isNewWallet ? 'New Wallet' : 'Established Wallet'}</span>
                      </div>
                    </>
                  )}
                  <div>
                    <span className="text-gray-500">Confidence:</span>
                    <span className="ml-2">{Math.round(assessment.confidence * 100)}%</span>
                  </div>
                </div>
              </div>
            )}

            {/* Gaming Activity */}
            {assessment.metadata.gamingActivity && (
              <div className="space-y-2">
                <h4 className="font-semibold">Gaming Activity</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">NFT Transactions:</span>
                    <span className="ml-2">{assessment.metadata.gamingActivity.nftTransactions}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Gaming Tokens:</span>
                    <span className="ml-2">{assessment.metadata.gamingActivity.gamingTokenTransfers}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Play-to-Earn:</span>
                    <span className="ml-2">{assessment.metadata.gamingActivity.playToEarnActivity}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Total Volume:</span>
                    <span className="ml-2">${assessment.metadata.gamingActivity.totalGamingVolume.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Status Information */}
        {status.lastCheck && (
          <div className="text-xs text-gray-500 text-center">
            Last checked: {status.lastCheck.toLocaleString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AMLChecker;
