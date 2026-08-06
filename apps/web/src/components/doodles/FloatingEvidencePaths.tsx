import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface FloatingEvidencePathsProps {
  className?: string;
  tone?: 'ink' | 'paper';
  pathCount?: number;
  children?: React.ReactNode;
}

interface DeterministicEvidencePath {
  id: string;
  d: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  duration: number;
  delay: number;
  strokeDasharray?: string | undefined;
}

/**
 * Deterministically generates curved bezier paths simulating converging evidence trails.
 * Strictly avoids Math.random() and Date.now() to ensure deterministic, idempotent renders.
 */
function createDeterministicPaths(
  count: number,
  tone: 'ink' | 'paper',
): DeterministicEvidencePath[] {
  const paths: DeterministicEvidencePath[] = [];
  const safeCount = Math.min(Math.max(count, 12), 32);

  for (let i = 0; i < safeCount; i++) {
    // Generate deterministic coordinates within 1440x900 canvas
    const startX = -80 + ((i * 58) % 360);
    const startY = 40 + ((i * 73) % 780);

    const c1X = 220 + ((i * 97) % 480);
    const c1Y = 20 + ((i * 127) % 860);

    const c2X = 720 + ((i * 83) % 460);
    const c2Y = 60 + ((i * 109) % 820);

    const endX = 1420 + ((i * 43) % 200);
    const endY = 40 + ((i * 113) % 800);

    const d = `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${c1X.toFixed(1)} ${c1Y.toFixed(1)}, ${c2X.toFixed(1)} ${c2Y.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;

    // Restrained palette logic
    let stroke: string;
    let baseOpacity: number;

    if (tone === 'ink') {
      if (i % 8 === 3) {
        // Subtle signal orange highlight
        stroke = 'rgba(217, 94, 31, 1)';
        baseOpacity = 0.12 + (i % 3) * 0.03;
      } else if (i % 8 === 7) {
        // Faint trust blue highlight
        stroke = 'rgba(104, 151, 223, 1)';
        baseOpacity = 0.11 + (i % 3) * 0.025;
      } else {
        // Warm white ivory stroke
        stroke = 'rgba(250, 248, 245, 1)';
        baseOpacity = 0.045 + (i % 6) * 0.022;
      }
    } else {
      // Paper tone (warm ink strokes)
      if (i % 8 === 3) {
        stroke = 'rgba(217, 94, 31, 1)';
        baseOpacity = 0.09 + (i % 3) * 0.02;
      } else {
        stroke = 'rgba(23, 23, 20, 1)';
        baseOpacity = 0.03 + (i % 5) * 0.015;
      }
    }

    const strokeWidth = 0.75 + (i % 4) * 0.25; // 0.75px to 1.5px
    const duration = 22 + (i % 7) * 1.6; // 22s to 31.6s
    const delay = (i * 0.12) % 3;
    const strokeDasharray = i % 4 === 1 ? '8 12' : i % 5 === 2 ? '14 8 4 8' : undefined;

    paths.push({
      id: `evidence-path-${i}`,
      d,
      stroke,
      strokeWidth,
      opacity: Math.min(baseOpacity, 0.22),
      duration,
      delay,
      strokeDasharray,
    });
  }

  return paths;
}

export const FloatingEvidencePaths: React.FC<FloatingEvidencePathsProps> = ({
  className = '',
  tone = 'ink',
  pathCount = 24,
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const paths = useMemo(() => {
    return createDeterministicPaths(pathCount, tone);
  }, [pathCount, tone]);

  return (
    <div
      className={`relative w-full overflow-hidden ${
        tone === 'ink' ? 'bg-[#171714]' : 'bg-[var(--satark-canvas)]'
      } ${className}`}
    >
      {/* Decorative Animated Evidence SVG Paths */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-0"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          {/* Radial Readability Mask */}
          <radialGradient
            id="evidence-path-readability-mask"
            cx="48%"
            cy="46%"
            r="65%"
            fx="48%"
            fy="46%"
          >
            <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="45%" stopColor="#000000" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#000000" stopOpacity="1" />
          </radialGradient>
          <mask id="hero-readability-mask">
            <rect width="1440" height="900" fill="url(#evidence-path-readability-mask)" />
          </mask>
        </defs>

        <g mask="url(#hero-readability-mask)">
          {paths.map((p) => {
            if (prefersReducedMotion) {
              return (
                <path
                  key={p.id}
                  d={p.d}
                  stroke={p.stroke}
                  strokeWidth={p.strokeWidth}
                  strokeOpacity={p.opacity}
                  strokeDasharray={p.strokeDasharray}
                  strokeLinecap="round"
                />
              );
            }

            return (
              <motion.path
                key={p.id}
                d={p.d}
                stroke={p.stroke}
                strokeWidth={p.strokeWidth}
                strokeOpacity={p.opacity}
                strokeDasharray={p.strokeDasharray || '200 400'}
                strokeLinecap="round"
                initial={{ pathOffset: 0 }}
                animate={{
                  pathOffset: [0, 1],
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
            );
          })}
        </g>
      </svg>

      {/* Atmospheric Radial Gradient Overlay for crisp headline legibility */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            tone === 'ink'
              ? 'radial-gradient(ellipse at 42% 40%, rgba(23, 23, 20, 0.88) 0%, rgba(23, 23, 20, 0.65) 55%, rgba(23, 23, 20, 0.3) 100%)'
              : 'radial-gradient(ellipse at 42% 40%, rgba(245, 240, 230, 0.88) 0%, rgba(245, 240, 230, 0.65) 55%, rgba(245, 240, 230, 0.3) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Content slot */}
      {children && <div className="relative z-10">{children}</div>}
    </div>
  );
};
