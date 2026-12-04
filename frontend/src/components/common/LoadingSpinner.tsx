import React from 'react';

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', label, message }) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-3',
  };

  const displayText = label || message;

  return (
    <div className="flex flex-col items-center justify-center p-8 gap-3">
      <div
        className={`${sizeClasses[size]} border-luxora-gold/20 border-t-luxora-gold rounded-full animate-spin`}
      />
      {displayText && <p className="text-xs uppercase tracking-widest text-luxora-gold">{displayText}</p>}
    </div>
  );
};

export default LoadingSpinner;
