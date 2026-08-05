import React from 'react';

interface DoodleCircleProps {
  color?: string;
  className?: string;
  children?: React.ReactNode;
}

export const DoodleCircle: React.FC<DoodleCircleProps> = ({
  color = 'var(--satark-signal-orange)',
  className = '',
  children,
}) => {
  return (
    <span className={`relative inline-flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 120 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full -m-1 overflow-visible pointer-events-none scale-110"
        aria-hidden="true"
      >
        <path
          d="M10 25C8 12 30 4 60 4C95 4 114 12 114 26C114 40 85 46 55 46C20 46 4 36 6 22"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="relative z-10">{children}</span>
    </span>
  );
};
