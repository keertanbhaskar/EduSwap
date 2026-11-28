import React from 'react';
import { cn } from '../../lib/utils';

export interface BentoGridProps {
  children: React.ReactNode;
  className?: string;
  featured?: boolean;
}

/**
 * Bento Grid Container - Premium grid layout system
 */
export const BentoGrid: React.FC<BentoGridProps> = ({ children, className, featured = false }) => {
  return (
    <div className={cn(featured ? 'bento-grid-featured' : 'bento-grid', className)}>
      {children}
    </div>
  );
};

export interface BentoItemProps {
  children: React.ReactNode;
  className?: string;
  size?: 'small' | 'medium' | 'large';
  span?: number;
}

/**
 * Bento Grid Item - Individual grid cell
 */
export const BentoItem: React.FC<BentoItemProps> = ({ children, className, size = 'medium', span }) => {
  const sizeClass = span
    ? `col-span-${span}`
    : size === 'large'
    ? 'bento-item-large'
    : size === 'medium'
    ? 'bento-item-medium'
    : 'bento-item-small';

  return <div className={cn(sizeClass, className)}>{children}</div>;
};

export interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'glass' | 'hero' | 'float' | 'skill';
  hoverable?: boolean;
  onClick?: () => void;
}

/**
 * Bento Card - Pre-styled card for Bento Grid
 */
export const BentoCard: React.FC<BentoCardProps> = ({
  children,
  className,
  variant = 'glass',
  hoverable = false,
  onClick,
}) => {
  const variantClass =
    variant === 'hero'
      ? 'glass-hero'
      : variant === 'float'
      ? 'glass-float'
      : variant === 'skill'
      ? 'card-skill'
      : 'glass-card';

  return (
    <div
      className={cn(
        variantClass,
        'rounded-xl3 p-6',
        hoverable && 'cursor-pointer hover:shadow-glass-lg hover:-translate-y-1 transition-all duration-300',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
};
