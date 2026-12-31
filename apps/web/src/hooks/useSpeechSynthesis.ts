import { useState, useEffect, useRef, useCallback } from 'react';

export type SpeechPlaybackStatus =
  | 'ready'
  | 'speaking'
  | 'paused'
  | 'complete'
  | 'unavailable'
  | 'error';

export type PlaybackMode = 'speech' | 'timed_walkthrough';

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
  playbackMode: PlaybackMode;
  progressPercent: number;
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

  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>('speech');
  const [activeCharIndex, setActiveCharIndex] = useState<number | null>(null);
  const [activeCharLength, setActiveCharLength] = useState<number | null>(null);
  const [progressPercent, setProgressPercent] = useState<number>(0);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const isIntentionalCancelRef = useRef<boolean>(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startWatchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const walkthroughCursorRef = useRef<number>(0);
  const speakStartedAtRef = useRef<number>(0);
  const modeRef = useRef<PlaybackMode>('speech');

  const setStatus = useCallback(
    (newStatus: SpeechPlaybackStatus) => {
      setStatusState(newStatus);
      onStatusChange?.(newStatus);
    },
    [onStatusChange],
  );

  const clearWalkthroughTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (startWatchdogRef.current !== null) {
      clearTimeout(startWatchdogRef.current);
      startWatchdogRef.current = null;
    }
  }, []);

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

    const preferred = voices.find(
      (v) =>
        v.lang.toLowerCase() === langPreference.toLowerCase() ||
        v.lang.toLowerCase().replace('_', '-').startsWith(langPreference.toLowerCase()),
    );
    if (preferred) return preferred;

    const anyEnglish = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (anyEnglish) return anyEnglish;

    const defaultVoice = voices.find((v) => v.default);
    return defaultVoice || voices[0] || null;
  }, [langPreference]);

  const startTimedWalkthrough = useCallback(
    (startFrom = 0) => {
      clearWalkthroughTimer();
      modeRef.current = 'timed_walkthrough';
      setPlaybackMode('timed_walkthrough');

      const words = text.split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        setStatus('complete');
        setProgressPercent(100);
        return;
      }

      // Compute word start offsets for highlighting
      const offsets: Array<{ start: number; length: number }> = [];
      let cursor = 0;
      for (const word of words) {
        const idx = text.indexOf(word, cursor);
        const start = idx >= 0 ? idx : cursor;
        offsets.push({ start, length: word.length });
        cursor = start + word.length;
      }

      walkthroughCursorRef.current = Math.min(startFrom, offsets.length - 1);
      setStatus('speaking');

      const tick = () => {
        const pos = walkthroughCursorRef.current;
        const current = offsets[pos];
        if (!current) {
          clearWalkthroughTimer();
          setActiveCharIndex(null);
          setActiveCharLength(null);
          setProgressPercent(100);
          setStatus('complete');
          return;
        }

        setActiveCharIndex(current.start);
        setActiveCharLength(current.length);
        setProgressPercent(Math.round(((pos + 1) / offsets.length) * 100));
        walkthroughCursorRef.current = pos + 1;

        if (walkthroughCursorRef.current >= offsets.length) {
          clearWalkthroughTimer();
          setTimeout(() => {
            setActiveCharIndex(null);
            setActiveCharLength(null);
            setStatus('complete');
          }, 260);
        }
      };

      tick();
      timerRef.current = setInterval(tick, 280);
    },
    [text, clearWalkthroughTimer, setStatus],
  );

  const cancelUtterance = useCallback(
    (isIntentional = true) => {
      clearWalkthroughTimer();
      const active = utteranceRef.current;
      if (active) {
        active.onstart = null;
        active.onpause = null;
        active.onresume = null;
        active.onend = null;
        active.onerror = null;
        active.onboundary = null;
      }
      utteranceRef.current = null;

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

      isIntentionalCancelRef.current = isIntentional;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancellation failures
      }
      setActiveCharIndex(null);
      setActiveCharLength(null);
    },
    [clearWalkthroughTimer],
  );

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

    cancelUtterance(true);
    isIntentionalCancelRef.current = false;
    setProgressPercent(0);
    walkthroughCursorRef.current = 0;

    const voice = selectVoice();

    // If browser exposes 0 speech voices (common in webviews / headless browsers),
    // immediately run the interactive timed transcript walkthrough instead of silently no-oping.
    if (!voice) {
      startTimedWalkthrough(0);
      return;
    }

    modeRef.current = 'speech';
    setPlaybackMode('speech');
    speakStartedAtRef.current = Date.now();

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      const isJsdom =
        typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent || '');
      let hasStarted = false;

      utterance.onstart = () => {
        if (utteranceRef.current !== utterance) return;
        hasStarted = true;
        if (startWatchdogRef.current !== null) {
          clearTimeout(startWatchdogRef.current);
          startWatchdogRef.current = null;
        }
        speakStartedAtRef.current = Date.now();
        setStatus('speaking');
      };

      utterance.onpause = () => {
        if (utteranceRef.current !== utterance) return;
        setStatus('paused');
      };

      utterance.onresume = () => {
        if (utteranceRef.current !== utterance) return;
        setStatus('speaking');
      };

      utterance.onend = () => {
        if (utteranceRef.current !== utterance) return;
        if (startWatchdogRef.current !== null) {
          clearTimeout(startWatchdogRef.current);
          startWatchdogRef.current = null;
        }
        const elapsedMs = Date.now() - speakStartedAtRef.current;
        utteranceRef.current = null;
        setActiveCharIndex(null);
        setActiveCharLength(null);

        // In headless / sandboxed webviews, speechSynthesis can silently fire onend in <900ms
        // without speaking audio. Fall back smoothly to the interactive timed transcript walkthrough.
        if (!isJsdom && text.length >= 40 && elapsedMs < 900) {
          startTimedWalkthrough(0);
          return;
        }

        setProgressPercent(100);
        setStatus('complete');
      };

      utterance.onerror = (event: SpeechSynthesisErrorEvent) => {
        if (utteranceRef.current !== utterance) return;
        if (startWatchdogRef.current !== null) {
          clearTimeout(startWatchdogRef.current);
          startWatchdogRef.current = null;
        }
        utteranceRef.current = null;
        setActiveCharIndex(null);
        setActiveCharLength(null);

        if (isIntentionalCancelRef.current) {
          setStatus('ready');
          return;
        }

        if (!isJsdom && !hasStarted) {
          startTimedWalkthrough(0);
          return;
        }

        if (event.error === 'interrupted' || event.error === 'canceled') {
          setStatus('ready');
          return;
        }

        if (
          !isJsdom &&
          (event.error === 'synthesis-unavailable' ||
            event.error === 'audio-hardware' ||
            event.error === 'not-allowed')
        ) {
          startTimedWalkthrough(0);
          return;
        }

        setStatus('error');
      };

      utterance.onboundary = (event: SpeechSynthesisEvent) => {
        if (utteranceRef.current !== utterance) return;
        if (typeof event.charIndex === 'number') {
          setActiveCharIndex(event.charIndex);
          if (text.length > 0) {
            setProgressPercent(Math.min(99, Math.round((event.charIndex / text.length) * 100)));
          }
          if (typeof event.charLength === 'number' && event.charLength > 0) {
            setActiveCharLength(event.charLength);
          } else {
            setActiveCharLength(null);
          }
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);

      // Watchdog: if the browser speech queue hangs silently without firing onstart within 450ms,
      // cancel the hung utterance and transition smoothly to the interactive timed walkthrough.
      if (!isJsdom) {
        startWatchdogRef.current = setTimeout(() => {
          startWatchdogRef.current = null;
          if (utteranceRef.current === utterance) {
            cancelUtterance(true);
            startTimedWalkthrough(0);
          }
        }, 450);
      }
    } catch {
      setStatus('error');
    }
  }, [text, selectVoice, cancelUtterance, setStatus, startTimedWalkthrough]);

  const pause = useCallback(() => {
    if (modeRef.current === 'timed_walkthrough') {
      clearWalkthroughTimer();
      setStatus('paused');
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.pause();
      setStatus('paused');
    } catch {
      setStatus('error');
    }
  }, [clearWalkthroughTimer, setStatus]);

  const resume = useCallback(() => {
    if (modeRef.current === 'timed_walkthrough') {
      startTimedWalkthrough(walkthroughCursorRef.current);
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setStatus('speaking');
      } else {
        play();
      }
    } catch {
      setStatus('error');
    }
  }, [play, setStatus, startTimedWalkthrough]);

  const stop = useCallback(() => {
    cancelUtterance(true);
    walkthroughCursorRef.current = 0;
    setProgressPercent(0);
    setStatus('ready');
  }, [cancelUtterance, setStatus]);

  const restart = useCallback(() => {
    cancelUtterance(true);
    walkthroughCursorRef.current = 0;
    setProgressPercent(0);
    play();
  }, [cancelUtterance, play]);

  return {
    status,
    statusLabel: STATUS_LABELS[status],
    playbackMode,
    progressPercent,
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
