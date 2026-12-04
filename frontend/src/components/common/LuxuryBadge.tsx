import React from 'react';
import { getStatusColor } from '../../utils/formatters';

export interface LuxuryBadgeProps {
  status?: string;
  variant?: string;
  showDot?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const LuxuryBadge: React.FC<LuxuryBadgeProps> = ({
  status,
  variant,
  showDot = true,
  className = '',
  children,
}) => {
  const actualStatus = status || variant || (typeof children === 'string' ? children : 'pending');
  const colors = getStatusColor(actualStatus);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border uppercase tracking-wider ${colors.bg} ${colors.text} ${colors.border} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />}
      {children || actualStatus}
    </span>
  );
};

export default LuxuryBadge;
