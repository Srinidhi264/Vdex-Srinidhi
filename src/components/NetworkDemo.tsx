import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useNetworkManager } from '@/hooks/useNetworkManager';
import NetworkSelector from '@/components/NetworkSelector';
import NetworkStatus from '@/components/NetworkStatus';
import { Globe, Zap, Shield } from 'lucide-react';

/**
 * Demo component showing how to use the new extended network system
 * This can be used as a reference for implementing network features
 */
export const NetworkDemo: React.FC = () => {
  const {
    selectedNetwork,
    availableNetworks,
    currentNetwork,
    switchNetwork,
    getNetworkSymbol,
    getNetworkColor,
    getNetworksByCategory
  } = useNetworkManager('ethereum');

  const mainnets = getNetworksByCategory('mainnets');
  const testnets = getNetworksByCategory('testnets');
  const l2s = getNetworksByCategory('l2s');

  return (
    <div className="space-y-6">
      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#E66B2D]" />
            Network Management Demo
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Current Network Status */}
          <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
            <h3 className="text-white font-semibold mb-3">Current Network</h3>
            <NetworkStatus
              networkId={selectedNetwork}
              isConnected={true}
              blockNumber={12345678}
              lastUpdate={new Date()}
            />
          </div>

          {/* Network Selector */}
          <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
            <h3 className="text-white font-semibold mb-3">Switch Network</h3>
            <NetworkSelector
              selectedNetwork={selectedNetwork}
              onNetworkChange={switchNetwork}
              showTestnets={true}
              showMainnets={true}
              showL2s={true}
              className="w-full"
            />
          </div>

          {/* Network Categories */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Mainnets */}
            <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
              <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-400" />
                Mainnets ({mainnets.length})
              </h4>
              <div className="space-y-2">
                {mainnets.map((network) => (
                  <div
                    key={network.id}
                    className="flex items-center justify-between p-2 bg-[rgba(25,25,25,0.5)] rounded"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${network.color}`}></div>
                      <span className="text-white text-sm">{network.name}</span>
                    </div>
                    <Badge variant="outline" className="text-xs border-green-500/30 text-green-400">
                      {network.symbol}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Testnets */}
            <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
              <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-orange-400" />
                Testnets ({testnets.length})
              </h4>
              <div className="space-y-2">
                {testnets.map((network) => (
                  <div
                    key={network.id}
                    className="flex items-center justify-between p-2 bg-[rgba(25,25,25,0.5)] rounded"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${network.color}`}></div>
                      <span className="text-white text-sm">{network.name}</span>
                    </div>
                    <Badge variant="outline" className="text-xs border-orange-500/30 text-orange-400">
                      {network.symbol}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* L2s */}
            <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
              <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-400" />
                L2s ({l2s.length})
              </h4>
              <div className="space-y-2">
                {l2s.map((network) => (
                  <div
                    key={network.id}
                    className="flex items-center justify-between p-2 bg-[rgba(25,25,25,0.5)] rounded"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${network.color}`}></div>
                      <span className="text-white text-sm">{network.name}</span>
                    </div>
                    <Badge variant="outline" className="text-xs border-blue-500/30 text-blue-400">
                      {network.symbol}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Network Features */}
          {currentNetwork && (
            <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
              <h4 className="text-white font-semibold mb-3">Network Features</h4>
              <div className="flex flex-wrap gap-2">
                {currentNetwork.features?.map((feature, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="text-xs border-[rgba(230,107,45,0.3)] text-[#E66B2D]"
                  >
                    {feature}
                  </Badge>
                ))}
              </div>
              <p className="text-[#B3B3B3] text-sm mt-2">
                {currentNetwork.description}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default NetworkDemo;
