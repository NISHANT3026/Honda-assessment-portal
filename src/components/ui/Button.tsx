import React, { ButtonHTMLAttributes } from 'react';
import { classNames } from '../../lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center rounded-sm font-bold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E31837] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-white';
    
    const variants = {
      primary: 'bg-[#E31837] text-white hover:bg-red-700 shadow-sm',
      secondary: 'bg-gray-900 text-white hover:bg-gray-800',
      outline: 'border-2 border-gray-200 bg-transparent hover:bg-gray-50 text-gray-700',
      ghost: 'hover:bg-gray-100 text-gray-700 hover:text-gray-900',
    };

    const sizes = {
      sm: 'h-9 px-3 text-xs',
      md: 'h-10 py-2 px-6 text-sm',
      lg: 'h-12 px-8 text-sm',
    };

    return (
      <button
        ref={ref}
        className={classNames(
          baseStyles,
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
