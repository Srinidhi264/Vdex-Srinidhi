/**
 * AML Status Badge Component
 * @fileoverview Compact status badge for displaying AML risk levels
 */

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Shield, ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

interface AMLStatusBadgeProps {
  riskLevel: 'low' | 'medium' | 'high';
  riskScore?: number;
  showIcon?: boolean;
  showScore?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const AMLStatusBadge: React.FC<AMLStatusBadgeProps> = ({
  riskLevel,
  riskScore,
  showIcon = true,
  showScore = false,
  size = 'md',
  className = '',
}) => {
  const getRiskIcon = () => {
    switch (riskLevel) {
      case 'low':
        return <ShieldCheck className="h-3 w-3" />;
      case 'medium':
        return <Shield className="h-3 w-3" />;
      case 'high':
        return <ShieldAlert className="h-3 w-3" />;
      default:
        return <AlertTriangle className="h-3 w-3" />;
    }
  };

  const getRiskVariant = () => {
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

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'text-xs px-2 py-1';
      case 'lg':
        return 'text-sm px-3 py-1.5';
      default:
        return 'text-xs px-2.5 py-1';
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'sm':
        return 'h-3 w-3';
      case 'lg':
        return 'h-4 w-4';
      default:
        return 'h-3 w-3';
    }
  };

  return (
    <Badge 
      variant={getRiskVariant()} 
      className={`${getSizeClasses()} ${className}`}
    >
      {showIcon && (
        <span className="mr-1">
          {getRiskIcon()}
        </span>
      )}
      <span className="uppercase font-medium">
        {riskLevel}
      </span>
      {showScore && riskScore !== undefined && (
        <span className="ml-1 font-normal">
          ({riskScore})
        </span>
      )}
    </Badge>
  );
};

export default AMLStatusBadge;

