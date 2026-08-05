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
      'bg-[var(--satark-paper-pure)] border border-[var(--satark-border-subtle)] shadow-[0_2px_8px_rgba(23,23,20,0.04),0_12px_24px_rgba(23,23,20,0.02)]',
    elevated:
      'bg-[var(--satark-paper-elevated)] border border-[var(--satark-border)] shadow-[0_4px_16px_rgba(23,23,20,0.06),0_16px_36px_rgba(23,23,20,0.03)]',
    dossier:
      'bg-[var(--satark-paper-pure)] border-2 border-[var(--satark-ink)] shadow-[4px_4px_0px_rgba(23,23,20,0.9)]',
    subtle: 'bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)]',
  }[variant];

  const paddingStyles = {
    none: 'p-0',
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-7',
    xl: 'p-9',
  }[padding];

  const interactiveStyles = interactive
    ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(23,23,20,0.08)] cursor-pointer active:translate-y-0'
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
