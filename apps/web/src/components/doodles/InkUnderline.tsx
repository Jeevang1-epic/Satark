import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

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
  const prefersReducedMotion = useReducedMotion();

  const wrapperMotion = prefersReducedMotion
    ? {}
    : {
        initial: { scaleX: 0, opacity: 0.4 },
        animate: { scaleX: 1, opacity: 1 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
      };

  const svgBody =
    variant === 'wavy' ? (
      <svg
        viewBox="0 0 200 12"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-[0.22em] overflow-visible block"
        aria-hidden="true"
      >
        <path
          d="M2 7C32 3 58 10 92 6C126 2 156 9 198 5.5"
          stroke={color}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ) : variant === 'double' ? (
      <svg
        viewBox="0 0 200 14"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-[0.26em] overflow-visible block"
        aria-hidden="true"
      >
        <path
          d="M2 4.5C55 3 135 3.8 198 3.5"
          stroke={color}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M6 10.5C65 9 145 9.8 194 9.5"
          stroke={color}
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.78"
        />
      </svg>
    ) : (
      <svg
        viewBox="0 0 200 10"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-[0.18em] overflow-visible block"
        aria-hidden="true"
      >
        <path
          d="M2 6C50 4.2 135 5.6 198 4.6"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );

  return (
    <motion.span
      style={{ transformOrigin: 'left center' }}
      className={`block w-full pointer-events-none select-none ${className}`}
      aria-hidden="true"
      {...wrapperMotion}
    >
      {svgBody}
    </motion.span>
  );
};
