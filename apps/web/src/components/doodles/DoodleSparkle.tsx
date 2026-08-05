import React from 'react';

interface DoodleSparkleProps {
  color?: string;
  className?: string;
  size?: number;
}

export const DoodleSparkle: React.FC<DoodleSparkleProps> = ({
  color = 'var(--satark-signal-orange)',
  className = '',
  size = 24,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block overflow-visible pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z"
        fill={color}
      />
    </svg>
  );
};
