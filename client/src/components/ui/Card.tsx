import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const cardVariants = cva('rounded-xl2 overflow-hidden transition-all duration-300', {
  variants: {
    variant: {
      glass: 'glass-card',
      'glass-strong': 'glass-card-strong',
      hero: 'glass-hero',
      float: 'glass-float',
      skill: 'card-skill',
      mentor: 'card-mentor',
    },
    hoverable: {
      true: 'hover:shadow-glass-lg hover:-translate-y-1 cursor-pointer',
    },
  },
  defaultVariants: {
    variant: 'glass',
  },
});

export interface CardProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardVariants> {
  children: React.ReactNode;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, hoverable, children, ...props }, ref) => {
    return (
      <div ref={ref} className={cn(cardVariants({ variant, hoverable }), className)} {...props}>
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-5 pb-3', className)} {...props} />
  )
);

CardHeader.displayName = 'CardHeader';

export const CardBody = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn('p-5 pt-0', className)} {...props} />
);

CardBody.displayName = 'CardBody';

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-5 pt-3 border-t border-ink/10', className)} {...props} />
  )
);

CardFooter.displayName = 'CardFooter';
