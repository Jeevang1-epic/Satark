import { useState, useEffect, useRef, useCallback } from 'react';

export type SpeechPlaybackStatus =
  'ready' | 'speaking' | 'paused' | 'complete' | 'unavailable' | 'error';

export const STATUS_LABELS: Record<SpeechPlaybackStatus, string> = {
  ready: 'Ready',
  speaking: 'Speaking',
  paused: 'Paused',
  complete: 'Complete',
  unavailable: 'Unavailable',
  error: 'Playback error',
};

export interface UseSpeechSynthesisOptions {
  text: string;
  langPreference?: string;
  onStatusChange?: (status: SpeechPlaybackStatus) => void;
}

export interface UseSpeechSynthesisResult {
  status: SpeechPlaybackStatus;
  statusLabel: string;
  isAvailable: boolean;
  activeCharIndex: number | null;
  activeCharLength: number | null;
  play: () => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  stop: () => void;
  cancel: () => void;
}

export function useSpeechSynthesis({
  text,
  langPreference = 'en-IN',
  onStatusChange,
}: UseSpeechSynthesisOptions): UseSpeechSynthesisResult {
  const [isAvailable, setIsAvailable] = useState<boolean>(() => {
    return (
      typeof window !== 'undefined' &&
      Boolean(window.speechSynthesis) &&
      Boolean(window.SpeechSynthesisUtterance)
    );
  });

  const [status, setStatusState] = useState<SpeechPlaybackStatus>(() => {
    return typeof window !== 'undefined' &&
      Boolean(window.speechSynthesis) &&
      Boolean(window.SpeechSynthesisUtterance)
      ? 'ready'
      : 'unavailable';
  });

  const [activeCharIndex, setActiveCharIndex] = useState<number | null>(null);
  const [activeCharLength, setActiveCharLength] = useState<number | null>(null);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const isIntentionalCancelRef = useRef<boolean>(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  const setStatus = useCallback(
    (newStatus: SpeechPlaybackStatus) => {
      setStatusState(newStatus);
      onStatusChange?.(newStatus);
    },
    [onStatusChange],
  );

  // Load and cache voices, handling voiceschanged
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setIsAvailable(false);
      setStatus('unavailable');
      return;
    }

    const synth = window.speechSynthesis;

    const updateVoices = () => {
      try {
        const availableVoices = synth.getVoices();
        voicesRef.current = availableVoices;
      } catch {
        // Voice loading failure handled gracefully
      }
    };

    updateVoices();

    if ('onvoiceschanged' in synth) {
      synth.onvoiceschanged = updateVoices;
    }

    return () => {
      if (synth && 'onvoiceschanged' in synth) {
        synth.onvoiceschanged = null;
      }
    };
  }, [setStatus]);

  // Helper to pick appropriate voice
  const selectVoice = useCallback((): SpeechSynthesisVoice | null => {
    const voices =
      voicesRef.current.length > 0
        ? voicesRef.current
        : typeof window !== 'undefined' && 'speechSynthesis' in window
          ? window.speechSynthesis.getVoices()
          : [];

    if (!voices || voices.length === 0) {
      return null;
    }

    // 1. Preferred language (e.g. en-IN)
    const preferred = voices.find(
      (v) =>
        v.lang.toLowerCase() === langPreference.toLowerCase() ||
        v.lang.toLowerCase().replace('_', '-').startsWith(langPreference.toLowerCase()),
    );
    if (preferred) return preferred;

    // 2. Any English voice
    const anyEnglish = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (anyEnglish) return anyEnglish;

    // 3. Default voice or first available
    const defaultVoice = voices.find((v) => v.default);
    return defaultVoice || voices[0] || null;
  }, [langPreference]);

  // Cancel any active utterance safely
  const cancelUtterance = useCallback((isIntentional = true) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    isIntentionalCancelRef.current = isIntentional;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancellation failures
    }
    utteranceRef.current = null;
    setActiveCharIndex(null);
    setActiveCharLength(null);
  }, []);

  // Cleanup on unmount or when text changes
  useEffect(() => {
    return () => {
      cancelUtterance(true);
    };
  }, [text, cancelUtterance]);

  const play = useCallback(() => {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      !('SpeechSynthesisUtterance' in window)
    ) {
      setStatus('unavailable');
      return;
    }

    // Cancel existing utterance before starting new one
    cancelUtterance(true);
    isIntentionalCancelRef.current = false;

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = selectVoice();
      if (voice) {
        utterance.voice = voice;
      }
      utterance.rate = 0.95; // Sturdy, clear cadence for legal notice inspection
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        setStatus('speaking');
      };

      utterance.onpause = () => {
        setStatus('paused');
      };

      utterance.onresume = () => {
        setStatus('speaking');
      };

      utterance.onend = () => {
        utteranceRef.current = null;
        setActiveCharIndex(null);
        setActiveCharLength(null);
        setStatus('complete');
      };

      utterance.onerror = (event: SpeechSynthesisErrorEvent) => {
        utteranceRef.current = null;
        setActiveCharIndex(null);
        setActiveCharLength(null);

        // If interrupted or canceled intentionally, treat as controlled transition
        if (
          isIntentionalCancelRef.current ||
          event.error === 'interrupted' ||
          event.error === 'canceled'
        ) {
          setStatus('ready');
          return;
        }

        setStatus('error');
      };

      // Progressive enhancement: boundary event for word highlight (optional)
      utterance.onboundary = (event: SpeechSynthesisEvent) => {
        if (typeof event.charIndex === 'number') {
          setActiveCharIndex(event.charIndex);
          if (typeof event.charLength === 'number' && event.charLength > 0) {
            setActiveCharLength(event.charLength);
          } else {
            setActiveCharLength(null);
          }
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch {
      setStatus('error');
    }
  }, [text, selectVoice, cancelUtterance, setStatus]);

  const pause = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.pause();
      setStatus('paused');
    } catch {
      setStatus('error');
    }
  }, [setStatus]);

  const resume = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setStatus('speaking');
      } else {
        // If not paused, restart
        play();
      }
    } catch {
      setStatus('error');
    }
  }, [play, setStatus]);

  const stop = useCallback(() => {
    cancelUtterance(true);
    setStatus('ready');
  }, [cancelUtterance, setStatus]);

  const restart = useCallback(() => {
    cancelUtterance(true);
    play();
  }, [cancelUtterance, play]);

  return {
    status,
    statusLabel: STATUS_LABELS[status],
    isAvailable,
    activeCharIndex,
    activeCharLength,
    play,
    pause,
    resume,
    restart,
    stop,
    cancel: stop,
  };
}
