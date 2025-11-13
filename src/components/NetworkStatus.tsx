import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Globe, Zap, Shield, Activity } from 'lucide-react';
import { getNetworkById } from '@/config/networks-extended';

interface NetworkStatusProps {
  networkId: string;
  isConnected?: boolean;
  blockNumber?: number;
  lastUpdate?: Date;
  className?: string;
}

export const NetworkStatus: React.FC<NetworkStatusProps> = ({
  networkId,
  isConnected = true,
  blockNumber,
  lastUpdate,
  className = ''
}) => {
  const network = getNetworkById(networkId);
  
  if (!network) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="w-2 h-2 rounded-full bg-red-500"></div>
        <span className="text-red-400 text-sm">Unknown Network</span>
      </div>
    );
  }

  const getStatusColor = () => {
    if (!isConnected) return 'bg-red-500';
    if (lastUpdate && Date.now() - lastUpdate.getTime() > 60000) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStatusText = () => {
    if (!isConnected) return 'Disconnected';
    if (lastUpdate && Date.now() - lastUpdate.getTime() > 60000) return 'Slow';
    return 'Connected';
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Network Indicator */}
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${network.color}`}></div>
        <span className="text-white font-medium">{network.name}</span>
        {network.isTestnet && (
          <Badge variant="secondary" className="text-xs bg-orange-500/20 text-orange-400">
            Testnet
          </Badge>
        )}
      </div>

      {/* Connection Status */}
      <div className="flex items-center gap-1">
        <div className={`w-2 h-2 rounded-full ${getStatusColor()} ${isConnected ? 'animate-pulse' : ''}`}></div>
        <span className="text-xs text-[#B3B3B3]">{getStatusText()}</span>
      </div>

      {/* Block Number */}
      {blockNumber && (
        <div className="flex items-center gap-1">
          <Activity className="w-3 h-3 text-[#B3B3B3]" />
          <span className="text-xs text-[#B3B3B3]">#{blockNumber.toLocaleString()}</span>
        </div>
      )}

      {/* Network Features */}
      <div className="flex items-center gap-1">
        {network.features?.includes('EIP-1559') && (
          <Badge variant="outline" className="text-xs border-green-500/30 text-green-400">
            EIP-1559
          </Badge>
        )}
        {network.features?.includes('Optimistic Rollup') && (
          <Badge variant="outline" className="text-xs border-blue-500/30 text-blue-400">
            Rollup
          </Badge>
        )}
        {network.features?.includes('OP Stack') && (
          <Badge variant="outline" className="text-xs border-purple-500/30 text-purple-400">
            OP Stack
          </Badge>
        )}
      </div>

      {/* Last Update */}
      {lastUpdate && (
        <div className="text-xs text-[#B3B3B3]">
          {lastUpdate.toLocaleTimeString()}
        </div>
      )}
    </div>
  );
};

export default NetworkStatus;
