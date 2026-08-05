import React from 'react';

interface DoodleArrowProps {
  direction?: 'down-right' | 'right' | 'curved-down' | 'curved-up';
  color?: string;
  className?: string;
}

export const DoodleArrow: React.FC<DoodleArrowProps> = ({
  direction = 'down-right',
  color = 'var(--satark-signal-orange)',
  className = '',
}) => {
  if (direction === 'curved-down') {
    return (
      <svg
        viewBox="0 0 60 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-12 h-8 overflow-visible pointer-events-none ${className}`}
        aria-hidden="true"
      >
        <path d="M5 8C20 4 45 12 48 30" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        <path
          d="M38 27L48 31L51 21"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (direction === 'curved-up') {
    return (
      <svg
        viewBox="0 0 60 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-12 h-8 overflow-visible pointer-events-none ${className}`}
        aria-hidden="true"
      >
        <path d="M5 32C20 36 45 28 48 10" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        <path
          d="M38 13L48 9L51 19"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (direction === 'right') {
    return (
      <svg
        viewBox="0 0 60 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-14 h-5 overflow-visible pointer-events-none ${className}`}
        aria-hidden="true"
      >
        <path d="M3 10C22 9 40 10.5 54 10" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        <path
          d="M45 4L55 10L45 16"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 50 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-10 h-10 overflow-visible pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <path d="M8 8C16 18 28 32 40 40" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M28 40L41 41L40 28"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
