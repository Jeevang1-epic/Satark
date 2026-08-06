import { useState, useCallback } from 'react';

export type RevealStage = 1 | 2 | 3;

export interface RevealStageInfo {
  stage: RevealStage;
  title: string;
  shortLabel: string;
  description: string;
}

export const REVEAL_STAGES: Record<RevealStage, RevealStageInfo> = {
  1: {
    stage: 1,
    title: 'Claimed Authority',
    shortLabel: 'Authority Claim',
    description:
      'Sender claims jurisdiction as National Security Services & Cyber Investigation Cell.',
  },
  2: {
    stage: 2,
    title: 'Seeded Payment Beneficiary Extraction',
    shortLabel: 'Beneficiary Extraction',
    description: 'Decoded QR payload routes ₹18,500 directly to private personal UPI handle.',
  },
  3: {
    stage: 3,
    title: 'Identity Mismatch & Protective Conclusion',
    shortLabel: 'Identity Contradiction',
    description:
      'The claimed authority and payment beneficiary do not match. High risk — pause before paying.',
  },
};

export interface UseContradictionRevealResult {
  isRevealed: boolean;
  stage: RevealStage;
  stageInfo: RevealStageInfo;
  isCompleteComparison: boolean;
  canGoNext: boolean;
  canGoPrev: boolean;
  startReveal: () => void;
  nextStage: () => void;
  prevStage: () => void;
  goToStage: (targetStage: RevealStage) => void;
  showCompleteComparison: () => void;
  replay: () => void;
  reset: () => void;
}

export function useContradictionReveal(initialRevealed = false): UseContradictionRevealResult {
  const [isRevealed, setIsRevealed] = useState<boolean>(initialRevealed);
  const [stage, setStage] = useState<RevealStage>(1);
  const [isCompleteComparison, setIsCompleteComparison] = useState<boolean>(false);

  const startReveal = useCallback(() => {
    setIsRevealed(true);
    setStage(1);
    setIsCompleteComparison(false);
  }, []);

  const nextStage = useCallback(() => {
    setStage((prev) => {
      if (prev === 1) return 2;
      if (prev === 2) return 3;
      return 3;
    });
  }, []);

  const prevStage = useCallback(() => {
    setStage((prev) => {
      if (prev === 3) return 2;
      if (prev === 2) return 1;
      return 1;
    });
  }, []);

  const goToStage = useCallback((targetStage: RevealStage) => {
    setIsRevealed(true);
    setStage(targetStage);
    setIsCompleteComparison(false);
  }, []);

  const showCompleteComparison = useCallback(() => {
    setIsRevealed(true);
    setIsCompleteComparison(true);
  }, []);

  const replay = useCallback(() => {
    setIsRevealed(true);
    setStage(1);
    setIsCompleteComparison(false);
  }, []);

  const reset = useCallback(() => {
    setIsRevealed(false);
    setStage(1);
    setIsCompleteComparison(false);
  }, []);

  return {
    isRevealed,
    stage,
    stageInfo: REVEAL_STAGES[stage],
    isCompleteComparison,
    canGoNext: stage < 3,
    canGoPrev: stage > 1,
    startReveal,
    nextStage,
    prevStage,
    goToStage,
    showCompleteComparison,
    replay,
    reset,
  };
}
