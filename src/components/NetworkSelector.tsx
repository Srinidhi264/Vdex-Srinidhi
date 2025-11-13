import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { EXTENDED_NETWORKS, getNetworkById } from '@/config/networks-extended';

interface NetworkSelectorProps {
  selectedNetwork: string;
  onNetworkChange: (networkId: string) => void;
  showTestnets?: boolean;
  showMainnets?: boolean;
  showL2s?: boolean;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

export const NetworkSelector: React.FC<NetworkSelectorProps> = ({
  selectedNetwork,
  onNetworkChange,
  showTestnets = true,
  showMainnets = true,
  showL2s = true,
  className = '',
  placeholder = 'Select network',
  disabled = false
}) => {
  // Filter networks based on props
  const filteredNetworks = EXTENDED_NETWORKS.filter(network => {
    if (network.isTestnet && !showTestnets) return false;
    if (!network.isTestnet && !showMainnets) return false;
    if (showL2s && ['optimism', 'optimism-sepolia', 'base', 'base-sepolia', 'arbitrum', 'arbitrum-sepolia'].includes(network.id)) return true;
    if (!showL2s && ['optimism', 'optimism-sepolia', 'base', 'base-sepolia', 'arbitrum', 'arbitrum-sepolia'].includes(network.id)) return false;
    return true;
  });

  // Group networks by type
  const mainnets = filteredNetworks.filter(network => !network.isTestnet);
  const testnets = filteredNetworks.filter(network => network.isTestnet);

  const getNetworkDisplayName = (networkId: string) => {
    const network = getNetworkById(networkId);
    if (!network) return networkId;
    
    return (
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${network.color}`}></div>
        <span>{network.name}</span>
        {network.isTestnet && (
          <Badge variant="secondary" className="text-xs bg-orange-500/20 text-orange-400">
            Testnet
          </Badge>
        )}
      </div>
    );
  };

  return (
    <Select
      value={selectedNetwork}
      onValueChange={onNetworkChange}
      disabled={disabled}
    >
      <SelectTrigger className={`w-full bg-[rgba(25,25,25,0.5)] border border-[rgba(230,107,45,0.2)] text-white ${className}`}>
        <SelectValue placeholder={placeholder}>
          {selectedNetwork && getNetworkDisplayName(selectedNetwork)}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="bg-[rgba(25,25,25,0.95)] border border-[rgba(230,107,45,0.2)]" side="bottom" sideOffset={5}>
        {/* Mainnets */}
        {mainnets.length > 0 && (
          <>
            <div className="px-2 py-1 text-xs text-[#E66B2D] font-medium">
              Mainnets
            </div>
            {mainnets.map((network) => (
              <SelectItem
                key={network.id}
                value={network.id}
                className="text-white hover:bg-[rgba(230,107,45,0.1)]"
              >
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${network.color}`}></div>
                  <span>{network.name}</span>
                  <span className="text-[#B3B3B3] text-xs">({network.symbol})</span>
                </div>
              </SelectItem>
            ))}
          </>
        )}

        {/* Testnets */}
        {testnets.length > 0 && (
          <>
            <div className="px-2 py-1 text-xs text-[#E66B2D] font-medium mt-2">
              Testnets
            </div>
            {testnets.map((network) => (
              <SelectItem
                key={network.id}
                value={network.id}
                className="text-white hover:bg-[rgba(230,107,45,0.1)]"
              >
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${network.color}`}></div>
                  <span>{network.name}</span>
                  <span className="text-[#B3B3B3] text-xs">({network.symbol})</span>
                  <Badge variant="secondary" className="text-xs bg-orange-500/20 text-orange-400">
                    Testnet
                  </Badge>
                </div>
              </SelectItem>
            ))}
          </>
        )}
      </SelectContent>
    </Select>
  );
};

export default NetworkSelector;
