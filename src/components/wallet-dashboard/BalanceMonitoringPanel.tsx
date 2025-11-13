import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Activity, 
  Play, 
  Pause, 
  RefreshCw, 
  Trash2, 
  Network,
  Clock,
  Database
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface BalanceMonitoringPanelProps {
  monitoringStatus: {
    isActive: boolean;
    monitoredNetworks: string[];
    cacheSize: number;
  };
  onStartMonitoring: () => void;
  onStopMonitoring: () => void;
  onForceRefresh: () => void;
  onClearCache: () => void;
}

export const BalanceMonitoringPanel: React.FC<BalanceMonitoringPanelProps> = ({
  monitoringStatus,
  onStartMonitoring,
  onStopMonitoring,
  onForceRefresh,
  onClearCache
}) => {
  const { toast } = useToast();

  const handleForceRefresh = () => {
    onForceRefresh();
    toast({
      title: "Refreshing Balances",
      description: "Force refreshing all wallet balances...",
    });
  };

  const handleClearCache = () => {
    onClearCache();
    toast({
      title: "Cache Cleared",
      description: "Balance cache has been cleared",
    });
  };

  return (
    <Card className="vdex-card">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#E66B2D]" />
            <h3 className="text-white font-semibold">Balance Monitoring</h3>
            <Badge 
              variant="secondary" 
              className={`text-xs ${
                monitoringStatus.isActive 
                  ? 'bg-green-500/20 text-green-400' 
                  : 'bg-gray-500/20 text-gray-400'
              }`}
            >
              {monitoringStatus.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            {monitoringStatus.isActive ? (
              <Button
                variant="outline"
                size="sm"
                onClick={onStopMonitoring}
                className="border-red-500/20 text-red-400 hover:text-white hover:bg-red-500/10"
              >
                <Pause className="w-4 h-4 mr-2" />
                Stop
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={onStartMonitoring}
                className="border-green-500/20 text-green-400 hover:text-white hover:bg-green-500/10"
              >
                <Play className="w-4 h-4 mr-2" />
                Start
              </Button>
            )}
          </div>
        </div>

        {/* Monitoring Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="flex items-center gap-3 p-3 bg-[rgba(25,25,25,0.3)] rounded-lg">
            <Network className="w-4 h-4 text-[#E66B2D]" />
            <div>
              <div className="text-white text-sm font-medium">
                {monitoringStatus.monitoredNetworks.length} Networks
              </div>
              <div className="text-[#B3B3B3] text-xs">
                {monitoringStatus.monitoredNetworks.join(', ') || 'None'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-[rgba(25,25,25,0.3)] rounded-lg">
            <Database className="w-4 h-4 text-[#E66B2D]" />
            <div>
              <div className="text-white text-sm font-medium">
                {monitoringStatus.cacheSize} Cached
              </div>
              <div className="text-[#B3B3B3] text-xs">Balance entries</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-[rgba(25,25,25,0.3)] rounded-lg">
            <Clock className="w-4 h-4 text-[#E66B2D]" />
            <div>
              <div className="text-white text-sm font-medium">
                {monitoringStatus.isActive ? '20s' : 'Off'}
              </div>
              <div className="text-[#B3B3B3] text-xs">
                {monitoringStatus.isActive ? 'EVM Polling' : 'Monitoring'}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleForceRefresh}
            className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)]"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Force Refresh
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearCache}
            className="border-red-500/20 text-red-400 hover:text-white hover:bg-red-500/10"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear Cache
          </Button>
        </div>

        {/* MetaMask-style Info */}
        <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-4 h-4 text-blue-400" />
            <span className="text-blue-400 font-semibold text-sm">MetaMask-style Monitoring</span>
          </div>
          <p className="text-blue-300 text-xs">
            Real-time balance updates with 20-second polling for EVM networks and 60-second polling for Bitcoin networks. 
            Balances are cached for 2 minutes to reduce API calls.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
