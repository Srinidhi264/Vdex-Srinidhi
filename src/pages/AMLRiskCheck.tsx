/**
 * AML Risk Check Page
 * @fileoverview Dedicated page for AML risk assessment
 */

import React, { memo, useState, useCallback } from 'react';
import { Shield, AlertTriangle, CheckCircle, XCircle, Info, TrendingUp, Users, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AMLChecker, AMLStatusBadge } from '@/components/aml';
import ErrorBoundary from '@/components/aml/ErrorBoundary';

const AMLRiskCheckPage = memo(() => {
  const [recentChecks, setRecentChecks] = useState([
    {
      id: 1,
      address: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
      riskLevel: 'low',
      riskScore: 23,
      timestamp: '2024-01-16T10:30:00Z',
      network: 'ethereum',
    },
    {
      id: 2,
      address: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
      riskLevel: 'medium',
      riskScore: 45,
      timestamp: '2024-01-16T09:15:00Z',
      network: 'bitcoin',
    },
    {
      id: 3,
      address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      riskLevel: 'high',
      riskScore: 78,
      timestamp: '2024-01-16T08:45:00Z',
      network: 'solana',
    },
  ]);

  const handleRiskAssessment = useCallback((riskLevel: string, riskScore: number) => {
    console.log(`Risk Assessment: ${riskLevel}, Score: ${riskScore}`);
  }, []);

  const getRiskColor = useCallback((riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'medium': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'high': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
    }
  }, []);

  const getRiskIcon = useCallback((riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return <CheckCircle className="h-4 w-4 text-green-400" />;
      case 'medium': return <AlertTriangle className="h-4 w-4 text-yellow-400" />;
      case 'high': return <XCircle className="h-4 w-4 text-red-400" />;
      default: return <Info className="h-4 w-4 text-gray-400" />;
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0D0D0D] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">AML Risk Check</h1>
            <p className="text-[#B3B3B3]">Comprehensive wallet risk assessment and compliance monitoring</p>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-[#E66B2D]" />
            <span className="text-sm text-[#B3B3B3]">Anti-Money Laundering</span>
          </div>
        </div>


        {/* Main Content */}
        <Tabs defaultValue="checker" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="checker">Risk Checker</TabsTrigger>
            <TabsTrigger value="history">Check History</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Risk Checker Tab */}
          <TabsContent value="checker" className="space-y-6">
            <div className="flex justify-center">
              <div className="w-full max-w-2xl">
                <ErrorBoundary>
                  <AMLChecker 
                    showDetails={true} 
                    className="vdex-card"
                    onRiskAssessment={handleRiskAssessment}
                  />
                </ErrorBoundary>
              </div>
            </div>
          </TabsContent>

          {/* Check History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card className="vdex-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent Checks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentChecks.map((check) => (
                    <div key={check.id} className="flex items-center justify-between p-4 bg-[#1C1C1E] rounded-lg">
                      <div className="flex items-center gap-4">
                        {getRiskIcon(check.riskLevel)}
                        <div>
                          <div className="text-sm font-medium text-white">
                            {check.address.slice(0, 6)}...{check.address.slice(-4)}
                          </div>
                          <div className="text-xs text-[#B3B3B3]">
                            {check.network} • {new Date(check.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <AMLStatusBadge 
                          riskLevel={check.riskLevel as 'low' | 'medium' | 'high'} 
                          riskScore={check.riskScore} 
                          showScore={true} 
                        />
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="vdex-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Risk Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#B3B3B3]">Low Risk</span>
                      <span className="text-sm font-medium text-white">87.4%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-green-400 h-2 rounded-full" style={{ width: '87.4%' }}></div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#B3B3B3]">Medium Risk</span>
                      <span className="text-sm font-medium text-white">10.9%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-yellow-400 h-2 rounded-full" style={{ width: '10.9%' }}></div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#B3B3B3]">High Risk</span>
                      <span className="text-sm font-medium text-white">1.7%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-red-400 h-2 rounded-full" style={{ width: '1.7%' }}></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="vdex-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Top Risk Flags
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#B3B3B3]">High Volume</span>
                      <Badge variant="outline" className="text-yellow-400 border-yellow-400/20">
                        45 cases
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#B3B3B3]">Exchange Address</span>
                      <Badge variant="outline" className="text-yellow-400 border-yellow-400/20">
                        32 cases
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#B3B3B3]">Mixer Usage</span>
                      <Badge variant="outline" className="text-red-400 border-red-400/20">
                        18 cases
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#B3B3B3]">Sanctioned Address</span>
                      <Badge variant="outline" className="text-red-400 border-red-400/20">
                        12 cases
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
});

AMLRiskCheckPage.displayName = 'AMLRiskCheckPage';

export default AMLRiskCheckPage;
