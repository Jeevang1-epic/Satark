import React from 'react';

interface BadgeProps {
  variant?: 'default' | 'signal' | 'trust' | 'caution' | 'verified' | 'danger' | 'demo';
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'md',
  icon,
  className = '',
  children,
}) => {
  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5 gap-1 font-medium',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
  }[size];

  const variantStyles = {
    default:
      'bg-[var(--satark-paper-muted)] text-[var(--satark-ink)] border border-[var(--satark-border)]',
    signal:
      'bg-[var(--satark-signal-orange-light)] text-[var(--satark-signal-orange)] border border-[var(--satark-signal-orange-border)]',
    trust:
      'bg-[var(--satark-trust-blue-light)] text-[var(--satark-trust-blue)] border border-[var(--satark-trust-blue-border)]',
    caution:
      'bg-[var(--satark-caution-amber-light)] text-[var(--satark-caution-amber)] border border-[var(--satark-caution-amber-border)]',
    verified:
      'bg-[var(--satark-verified-green-light)] text-[var(--satark-verified-green)] border border-[var(--satark-verified-green-border)]',
    danger:
      'bg-[var(--satark-danger-light)] text-[var(--satark-danger)] border border-[var(--satark-danger-border)]',
    demo: 'bg-[#fef3c7] text-[#92400e] border border-[#fde68a] font-mono tracking-tight',
  }[variant];

  return (
    <span
      className={`inline-flex items-center rounded-full select-none ${sizeStyles} ${variantStyles} ${className}`}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
