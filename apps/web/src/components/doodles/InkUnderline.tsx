import React from 'react';

interface InkUnderlineProps {
  color?: string;
  className?: string;
  variant?: 'straight' | 'wavy' | 'double';
}

export const InkUnderline: React.FC<InkUnderlineProps> = ({
  color = 'var(--satark-signal-orange)',
  className = '',
  variant = 'straight',
}) => {
  if (variant === 'wavy') {
    return (
      <svg
        viewBox="0 0 200 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-3 overflow-visible pointer-events-none ${className}`}
        aria-hidden="true"
      >
        <path
          d="M2 7C30 3 50 10 80 6C110 2 130 9 160 5C180 2 195 7 198 6"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (variant === 'double') {
    return (
      <svg
        viewBox="0 0 200 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-3.5 overflow-visible pointer-events-none ${className}`}
        aria-hidden="true"
      >
        <path
          d="M3 5C45 3.5 120 4.5 197 4"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M8 10C55 8.5 135 9.5 192 9"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 200 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-2.5 overflow-visible pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M2 5.5C35 4.5 75 6.5 110 5C145 3.5 180 5.5 198 4.5"
        stroke={color}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
};
