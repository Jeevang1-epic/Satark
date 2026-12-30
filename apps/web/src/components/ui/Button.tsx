import React from 'react';
import { Link } from 'react-router-dom';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'trust';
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
    'inline-flex items-center justify-center whitespace-nowrap font-medium rounded-lg transition-all duration-150 select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--satark-canvas)] active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none';

  const sizeStyles = {
    sm: 'text-xs h-9 px-3.5 gap-1.5',
    md: 'text-sm h-10 px-4 gap-2',
    lg: 'text-sm sm:text-base h-11 px-6 gap-2 font-semibold',
  }[size];

  const variantStyles = {
    primary:
      'bg-[var(--satark-ink)] text-[#FAF7F0] hover:bg-[#2a2824] shadow-[0_1px_2px_rgba(23,22,20,0.18)] focus-visible:ring-[var(--satark-ink)]',
    accent:
      'bg-[var(--satark-signal-orange)] text-white hover:bg-[var(--satark-signal-orange-dark)] shadow-[0_1px_3px_rgba(200,75,26,0.28)] focus-visible:ring-[var(--satark-signal-orange)]',
    secondary:
      'bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] border border-[var(--satark-border)] hover:bg-[var(--satark-paper-elevated)] hover:border-[var(--satark-border-strong)] shadow-[0_1px_2px_rgba(23,22,20,0.04)] focus-visible:ring-[var(--satark-ink)]',
    outline:
      'bg-transparent text-[var(--satark-ink)] border border-[var(--satark-border-strong)] hover:bg-[var(--satark-paper-muted)] focus-visible:ring-[var(--satark-ink)]',
    ghost:
      'bg-transparent text-[var(--satark-ink-secondary)] hover:text-[var(--satark-ink)] hover:bg-[var(--satark-paper-muted)] focus-visible:ring-[var(--satark-ink)]',
    danger:
      'bg-[var(--satark-danger)] text-white hover:bg-[#993229] shadow-[0_1px_3px_rgba(180,60,50,0.25)] focus-visible:ring-[var(--satark-danger)]',
    trust:
      'bg-[var(--satark-trust-blue)] text-white hover:bg-[#244e8c] shadow-[0_1px_3px_rgba(46,95,168,0.25)] focus-visible:ring-[var(--satark-trust-blue)]',
  }[variant];

  const content = (
    <>
      {icon && iconPosition === 'left' && <span className="inline-flex shrink-0 items-center">{icon}</span>}
      <span className="inline-flex items-center gap-2">{children}</span>
      {icon && iconPosition === 'right' && <span className="inline-flex shrink-0 items-center">{icon}</span>}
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
