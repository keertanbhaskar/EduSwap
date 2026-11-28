import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide whitespace-nowrap',
  {
    variants: {
      variant: {
        primary: 'badge-primary',
        sage: 'badge-sage',
        verified: 'badge-verified',
        success: 'bg-green-100 text-green-700 border border-green-200',
        warning: 'bg-amber-100 text-amber-700 border border-amber-200',
        danger: 'bg-red-100 text-red-700 border border-red-200',
        neutral: 'bg-ink/10 text-ink/70 border border-ink/15',
      },
      size: {
        sm: 'px-2 py-0.5 text-[10px]',
        md: 'px-3 py-1 text-xs',
        lg: 'px-4 py-1.5 text-sm',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, size, children, icon, ...props }, ref) => {
    return (
      <span ref={ref} className={cn(badgeVariants({ variant, size }), className)} {...props}>
        {icon && <span className="inline-flex">{icon}</span>}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

/**
 * Verified Badge Component - Shows verification status with checkmark
 */
export const VerifiedBadge: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <Badge variant="verified" className={className} icon={<CheckIcon />}>
      Verified
    </Badge>
  );
};

/**
 * Most Requested Badge - For skill cards
 */
export const MostRequestedBadge: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <Badge variant="primary" className={className} icon={<FireIcon />}>
      Most Requested
    </Badge>
  );
};

// Icons
const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M10 3L4.5 8.5L2 6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const FireIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M6 1.5C6 1.5 4.5 3 4.5 4.5C4.5 5.328 5.172 6 6 6C6.828 6 7.5 5.328 7.5 4.5C7.5 3 6 1.5 6 1.5Z"
      fill="currentColor"
    />
    <path
      d="M6 6C4.343 6 3 7.343 3 9C3 10.657 4.343 12 6 12C7.657 12 9 10.657 9 9C9 7.343 7.657 6 6 6Z"
      fill="currentColor"
    />
  </svg>
);
