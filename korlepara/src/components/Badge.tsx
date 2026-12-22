import React from 'react';

export type BadgeVariant = 'blue' | 'navy' | 'green' | 'amber' | 'red' | 'gray';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'blue' }) => {
  return <span className={`badge badge-${variant}`}>{children}</span>;
};
