/**
 * AML Admin Panel
 * @fileoverview Administrative panel for AML monitoring and management
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  Download, 
  Settings,
  Activity,
  TrendingUp,
  Users,
  Globe
} from 'lucide-react';
import { AMLChecker, AMLStatusBadge } from '@/components/aml';
import { useAML } from '@/hooks/useAML';
import { RiskAssessment } from '@/types/aml';

interface AMLStats {
  totalChecks: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  last24Hours: number;
  averageRiskScore: number;
}

interface RecentCheck {
  id: string;
  address: string;
  riskLevel: 'low' | 'medium' | 'high';
  riskScore: number;
  timestamp: Date;
  flags: number;
}

const AMLAdmin: React.FC = () => {
  const [stats, setStats] = useState<AMLStats>({
    totalChecks: 0,
    highRiskCount: 0,
    mediumRiskCount: 0,
    lowRiskCount: 0,
    last24Hours: 0,
    averageRiskScore: 0,
  });
  
  const [recentChecks, setRecentChecks] = useState<RecentCheck[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { isConfigured, status } = useAML();

  // Simulate loading stats
  useEffect(() => {
    const loadStats = async () => {
      setIsLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setStats({
        totalChecks: 1247,
        highRiskCount: 23,
        mediumRiskCount: 156,
        lowRiskCount: 1068,
        last24Hours: 89,
        averageRiskScore: 28.5,
      });
      
      setRecentChecks([
        {
          id: '1',
          address: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
          riskLevel: 'high',
          riskScore: 87,
          timestamp: new Date(Date.now() - 1000 * 60 * 5),
          flags: 3,
        },
        {
          id: '2',
          address: '0x8ba1f109551bD432803012645Hac136c',
          riskLevel: 'medium',
          riskScore: 45,
          timestamp: new Date(Date.now() - 1000 * 60 * 15),
          flags: 1,
        },
        {
          id: '3',
          address: '0x1234567890123456789012345678901234567890',
          riskLevel: 'low',
          riskScore: 12,
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
          flags: 0,
        },
      ]);
      
      setIsLoading(false);
    };
    
    loadStats();
  }, []);

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'medium':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'high':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <Shield className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-4">AML Service Not Configured</h2>
            <p className="text-[#B3B3B3] mb-6">
              Please configure AML API credentials to access the admin panel.
            </p>
            <Alert className="max-w-md mx-auto">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Configure VITE_AML_API_KEY and VITE_AML_API_URL environment variables.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">AML Admin Panel</h1>
            <p className="text-[#B3B3B3]">Monitor and manage AML risk assessments</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => window.location.reload()}
              disabled={isLoading}
              className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)]"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button className="vdex-gradient-button text-white">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="vdex-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[#B3B3B3] text-sm">Total Checks</p>
                  <p className="text-2xl font-bold text-white">{stats.totalChecks.toLocaleString()}</p>
                </div>
                <Activity className="h-8 w-8 text-[#E66B2D]" />
              </div>
            </CardContent>
          </Card>

          <Card className="vdex-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[#B3B3B3] text-sm">High Risk</p>
                  <p className="text-2xl font-bold text-red-500">{stats.highRiskCount}</p>
                </div>
                <XCircle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="vdex-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[#B3B3B3] text-sm">Last 24h</p>
                  <p className="text-2xl font-bold text-white">{stats.last24Hours}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="vdex-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[#B3B3B3] text-sm">Avg Risk Score</p>
                  <p className="text-2xl font-bold text-white">{stats.averageRiskScore}</p>
                </div>
                <Shield className="h-8 w-8 text-[#E66B2D]" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-[rgba(25,25,25,0.5)] border border-[rgba(230,107,45,0.2)]">
            <TabsTrigger value="overview" className="data-[state=active]:bg-[#E66B2D]">Overview</TabsTrigger>
            <TabsTrigger value="recent" className="data-[state=active]:bg-[#E66B2D]">Recent Checks</TabsTrigger>
            <TabsTrigger value="checker" className="data-[state=active]:bg-[#E66B2D]">AML Checker</TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-[#E66B2D]">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Risk Distribution */}
              <Card className="vdex-card">
                <CardHeader>
                  <CardTitle className="text-white">Risk Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-white">Low Risk</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold">{stats.lowRiskCount}</span>
                        <Badge variant="default">{Math.round((stats.lowRiskCount / stats.totalChecks) * 100)}%</Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-500" />
                        <span className="text-white">Medium Risk</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold">{stats.mediumRiskCount}</span>
                        <Badge variant="secondary">{Math.round((stats.mediumRiskCount / stats.totalChecks) * 100)}%</Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <XCircle className="h-4 w-4 text-red-500" />
                        <span className="text-white">High Risk</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold">{stats.highRiskCount}</span>
                        <Badge variant="destructive">{Math.round((stats.highRiskCount / stats.totalChecks) * 100)}%</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Service Status */}
              <Card className="vdex-card">
                <CardHeader>
                  <CardTitle className="text-white">Service Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-white">AML Service</span>
                      <Badge variant="default" className="bg-green-500">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Online
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white">API Response Time</span>
                      <span className="text-[#B3B3B3]">~250ms</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white">Last Health Check</span>
                      <span className="text-[#B3B3B3]">2 minutes ago</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white">Cache Status</span>
                      <Badge variant="default" className="bg-green-500">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Active
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="recent" className="space-y-6">
            <Card className="vdex-card">
              <CardHeader>
                <CardTitle className="text-white">Recent AML Checks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentChecks.map((check) => (
                    <div key={check.id} className="flex items-center justify-between p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
                      <div className="flex items-center gap-3">
                        {getRiskIcon(check.riskLevel)}
                        <div>
                          <p className="text-white font-medium">{formatAddress(check.address)}</p>
                          <p className="text-[#B3B3B3] text-sm">{formatTime(check.timestamp)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <AMLStatusBadge 
                          riskLevel={check.riskLevel} 
                          riskScore={check.riskScore}
                          showScore={true}
                        />
                        <Badge variant="outline">
                          {check.flags} flags
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="checker" className="space-y-6">
            <AMLChecker 
              showDetails={true}
              className="vdex-card"
            />
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="vdex-card">
              <CardHeader>
                <CardTitle className="text-white">AML Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-white text-sm font-medium">API URL</label>
                    <Input 
                      value={import.meta.env.VITE_AML_API_URL || 'Not configured'}
                      disabled
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm font-medium">API Key</label>
                    <Input 
                      value={import.meta.env.VITE_AML_API_KEY ? '***configured***' : 'Not configured'}
                      disabled
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm font-medium">Timeout (ms)</label>
                    <Input 
                      value={import.meta.env.VITE_AML_TIMEOUT || '5000'}
                      disabled
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-white text-sm font-medium">Retry Attempts</label>
                    <Input 
                      value={import.meta.env.VITE_AML_RETRY_ATTEMPTS || '3'}
                      disabled
                      className="mt-1"
                    />
                  </div>
                </div>
                <Alert>
                  <Settings className="h-4 w-4" />
                  <AlertDescription>
                    To modify AML settings, update the environment variables in your .env file.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AMLAdmin;

