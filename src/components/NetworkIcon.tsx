import React from 'react';
import { 
  EthIcon, 
  PolygonIcon, 
  BscIcon, 
  ArbitrumIcon, 
  OptimismIcon, 
  BaseIcon, 
  BtcIcon 
} from 'crypto-icons-svg';

interface NetworkIconProps {
  networkId: string;
  size?: number;
  className?: string;
}

export const NetworkIcon: React.FC<NetworkIconProps> = ({ 
  networkId, 
  size = 24, 
  className = '' 
}) => {
  const iconProps = {
    width: size,
    height: size,
    className: className
  };

  // Handle different network IDs
  switch (networkId) {
    // Ethereum networks
    case 'ethereum':
    case 'ethereum-sepolia':
    case 'ethereum-goerli':
      return <EthIcon {...iconProps} />;
    
    // Polygon networks
    case 'polygon':
    case 'polygon-amoy':
      return <PolygonIcon {...iconProps} />;
    
    // BSC networks
    case 'bsc':
    case 'bsc-testnet':
      return <BscIcon {...iconProps} />;
    
    // Arbitrum networks
    case 'arbitrum':
    case 'arbitrum-sepolia':
      return <ArbitrumIcon {...iconProps} />;
    
    // Optimism networks
    case 'optimism':
    case 'optimism-sepolia':
      return <OptimismIcon {...iconProps} />;
    
    // Base networks
    case 'base':
    case 'base-sepolia':
      return <BaseIcon {...iconProps} />;
    
    // Bitcoin networks
    case 'bitcoin-mainnet':
    case 'bitcoin-testnet':
      return <BtcIcon {...iconProps} />;
    
    // Fallback for unknown networks
    default:
      return (
        <div 
          className={`rounded-full bg-gray-500 flex items-center justify-center text-white text-xs font-bold ${className}`}
          style={{ width: size, height: size }}
        >
          ?
        </div>
      );
  }
};

export default NetworkIcon;