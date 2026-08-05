import React from 'react';
import { Link } from 'react-router-dom';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'trust';
  size?: 'sm' | 'md' | 'lg';
  to?: string;
  className?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  to,
  className = '',
  icon,
  iconPosition = 'left',
  children,
  ...rest
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none';

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-6 py-3 gap-2.5 font-semibold',
  }[size];

  const variantStyles = {
    primary:
      'bg-[var(--satark-ink)] text-[var(--satark-canvas)] hover:bg-[#282824] shadow-[0_2px_4px_rgba(23,23,20,0.15)] focus-visible:ring-[var(--satark-ink)]',
    secondary:
      'bg-[var(--satark-paper-elevated)] text-[var(--satark-ink)] border border-[var(--satark-border)] hover:bg-[var(--satark-paper-pure)] hover:border-[var(--satark-border-strong)] shadow-[0_1px_3px_rgba(23,23,20,0.05)] focus-visible:ring-[var(--satark-ink)]',
    outline:
      'bg-transparent text-[var(--satark-ink)] border border-[var(--satark-border-strong)] hover:bg-[var(--satark-paper-muted)] focus-visible:ring-[var(--satark-ink)]',
    ghost:
      'bg-transparent text-[var(--satark-ink)] hover:bg-[var(--satark-paper-muted)] focus-visible:ring-[var(--satark-ink)]',
    danger:
      'bg-[var(--satark-danger)] text-white hover:bg-[#a33e33] shadow-[0_2px_4px_rgba(185,75,63,0.25)] focus-visible:ring-[var(--satark-danger)]',
    trust:
      'bg-[var(--satark-trust-blue)] text-white hover:bg-[#2d5aa0] shadow-[0_2px_4px_rgba(53,105,183,0.25)] focus-visible:ring-[var(--satark-trust-blue)]',
  }[variant];

  const content = (
    <>
      {icon && iconPosition === 'left' && <span className="inline-flex shrink-0">{icon}</span>}
      <span>{children}</span>
      {icon && iconPosition === 'right' && <span className="inline-flex shrink-0">{icon}</span>}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`${baseStyles} ${sizeStyles} ${variantStyles} ${className}`}>
        {content}
      </Link>
    );
  }

  return (
    <button className={`${baseStyles} ${sizeStyles} ${variantStyles} ${className}`} {...rest}>
      {content}
    </button>
  );
};
