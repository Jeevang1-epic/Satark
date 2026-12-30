import React from 'react';

interface PaperSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'canvas' | 'sheet' | 'elevated' | 'dossier' | 'subtle';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  interactive?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const PaperSurface: React.FC<PaperSurfaceProps> = ({
  variant = 'sheet',
  padding = 'md',
  interactive = false,
  className = '',
  children,
  ...rest
}) => {
  const variantStyles = {
    canvas: 'bg-[var(--satark-canvas)] border border-[var(--satark-border)]',
    sheet:
      'bg-[var(--satark-paper-pure)] border border-[var(--satark-border)] shadow-[0_1px_3px_rgba(23,22,20,0.04),0_8px_24px_rgba(23,22,20,0.025)]',
    elevated:
      'bg-[var(--satark-paper-elevated)] border border-[var(--satark-border)] shadow-[0_2px_8px_rgba(23,22,20,0.05),0_14px_32px_rgba(23,22,20,0.03)]',
    dossier:
      'bg-[var(--satark-paper-pure)] border border-[var(--satark-border-strong)] shadow-[0_4px_16px_rgba(23,22,20,0.07),0_1px_2px_rgba(23,22,20,0.06)]',
    subtle: 'bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)]',
  }[variant];

  const paddingStyles = {
    none: 'p-0',
    sm: 'p-3.5',
    md: 'p-5',
    lg: 'p-6 sm:p-7',
    xl: 'p-7 sm:p-9',
  }[padding];

  const interactiveStyles = interactive
    ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--satark-border-strong)] hover:shadow-[0_6px_20px_rgba(23,22,20,0.07)] cursor-pointer active:translate-y-0'
    : '';

  return (
    <div
      className={`rounded-xl ${variantStyles} ${paddingStyles} ${interactiveStyles} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};
