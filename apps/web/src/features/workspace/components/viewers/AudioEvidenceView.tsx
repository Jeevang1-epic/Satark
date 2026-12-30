import React from 'react';
import {
  Mic,
  Play,
  Pause,
  RotateCcw,
  Square,
  Volume2,
  ShieldAlert,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { RichEvidenceItem } from '../../../demo/fixtures/digitalArrestCase.js';
import { PaperSurface } from '../../../../components/ui/PaperSurface.js';
import { Badge } from '../../../../components/ui/Badge.js';
import { Button } from '../../../../components/ui/Button.js';
import { useSpeechSynthesis, SpeechPlaybackStatus } from '../../../../hooks/useSpeechSynthesis.js';

interface AudioEvidenceViewProps {
  item: RichEvidenceItem;
  isFieldHighlighted?: boolean | undefined;
  onReturnToContradiction?: (() => void) | undefined;
}

export const AudioEvidenceView: React.FC<AudioEvidenceViewProps> = ({
  item,
  isFieldHighlighted = false,
  onReturnToContradiction,
}) => {
  const transcriptText = item.details.audioTranscript || '';
  const {
    status,
    statusLabel,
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
  } = useSpeechSynthesis({
    text: transcriptText,
    langPreference: 'en-IN',
  });

  const getStatusBadgeVariant = (s: SpeechPlaybackStatus) => {
    switch (s) {
      case 'speaking':
        return 'signal';
      case 'paused':
        return 'caution';
      case 'complete':
        return 'verified';
      case 'error':
        return 'danger';
      case 'unavailable':
      case 'ready':
      default:
        return 'default';
    }
  };

  // Avoid duplicate "(Claimed Officer)" suffix if sender already includes it
  const cleanSender = item.details.sender?.replace(/\s*\(Claimed Officer\)/i, '') || 'Audio Source';

  const renderHighlightedTranscript = () => {
    if (!transcriptText) {
      return 'Audio evidence artifact ingested. No transcript available.';
    }
    if (activeCharIndex === null || status !== 'speaking') {
      return transcriptText;
    }
    const endIdx =
      activeCharLength && activeCharLength > 0
        ? Math.min(transcriptText.length, activeCharIndex + activeCharLength)
        : Math.min(
            transcriptText.length,
            transcriptText.indexOf(' ', activeCharIndex) > activeCharIndex
              ? transcriptText.indexOf(' ', activeCharIndex)
              : activeCharIndex + 12,
          );

    return (
      <>
        {transcriptText.slice(0, activeCharIndex)}
        <mark className="bg-[var(--satark-highlight)] text-[var(--satark-ink)] px-0.5 rounded font-semibold">
          {transcriptText.slice(activeCharIndex, endIdx)}
        </mark>
        {transcriptText.slice(endIdx)}
      </>
    );
  };

  return (
    <div className="space-y-4">
      {/* Evidence Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--satark-border)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[var(--satark-signal-orange-light)] border border-[var(--satark-signal-orange-border)] flex items-center justify-center shrink-0">
            <Mic className="w-4 h-4 text-[var(--satark-signal-orange)]" />
          </div>
          <div className="min-w-0">
            <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)] truncate">
              {item.title}
            </h3>
            <span className="font-mono text-[11px] text-[var(--satark-ink-muted)] block truncate">
              Claimed Officer: {cleanSender}
              {item.details.audioDuration ? ` · Duration: ${item.details.audioDuration}` : ''}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={getStatusBadgeVariant(status)} size="sm">
            {statusLabel}
          </Badge>
          <Badge variant="danger" size="sm">
            Secrecy Coercion
          </Badge>
        </div>
      </div>

      {/* Return to Contradiction Navigation Bar (if highlighted) */}
      {isFieldHighlighted && onReturnToContradiction && (
        <div className="p-2.5 rounded-lg bg-[var(--satark-signal-orange-light)] border border-[var(--satark-signal-orange-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 font-mono text-[var(--satark-signal-orange-dark)]">
            <Sparkles className="w-4 h-4 text-[var(--satark-signal-orange)] shrink-0" />
            <span className="font-semibold">
              Linked Source Anchor: Secrecy &amp; Immediate Arrest Threat
            </span>
          </div>
          <button
            type="button"
            onClick={onReturnToContradiction}
            className="px-2.5 py-1 rounded bg-white text-[var(--satark-ink)] border border-[var(--satark-border-strong)] hover:bg-[var(--satark-paper-muted)] font-mono text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            &larr; Return to Mismatch
          </button>
        </div>
      )}

      {/* Audio Player Card */}
      <PaperSurface
        variant="sheet"
        padding="lg"
        className="bg-[var(--satark-paper-elevated)] space-y-4"
      >
        {/* Real Live Audio Player when actual uploaded audio Blob/Signed URL is present */}
        {item.previewUrl && (
          <div className="p-4 rounded-xl bg-white border border-[var(--satark-border)] space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-[var(--satark-ink-muted)]">
              <span className="font-semibold text-[var(--satark-ink)]">
                Original Uploaded Audio Recording
              </span>
              <span>{item.mimeType}</span>
            </div>
            <audio controls src={item.previewUrl} className="w-full h-10">
              Your browser does not support native audio playback.
            </audio>
          </div>
        )}

        {/* Transparent Voice Notice */}
        <div className="p-3 rounded-lg bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--satark-ink-secondary)]">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Volume2 className="w-4 h-4 text-[var(--satark-signal-orange)] shrink-0" />
            <span className="font-mono text-[11px] leading-snug">
              <strong>Synthetic seeded demo voice:</strong>{' '}
              {playbackMode === 'timed_walkthrough'
                ? 'Browser speech voices unavailable; running synchronized transcript walkthrough.'
                : 'Synthesized browser speech demonstration of transcript.'}
            </span>
          </div>
          <span className="font-mono text-[10px] text-[var(--satark-ink-muted)] uppercase whitespace-nowrap shrink-0 px-2 py-0.5 rounded bg-white border border-[var(--satark-border-subtle)]">
            {playbackMode === 'timed_walkthrough' ? 'Timed Walkthrough' : 'Web Speech API'}
          </span>
        </div>

        {/* Unavailable Banner */}
        {!isAvailable && (
          <div className="p-3.5 rounded-xl bg-[var(--satark-paper-muted)] border border-[var(--satark-border-strong)] flex items-start gap-2.5 text-xs text-[var(--satark-ink)]">
            <AlertCircle className="w-4 h-4 text-[var(--satark-caution-amber)] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[var(--satark-ink)]">
                Synthetic speech is unavailable in this browser. Read the transcript below.
              </p>
              <p className="text-[11px] text-[var(--satark-ink-muted)] mt-0.5">
                The speech synthesis engine is not supported or active in this environment. The full
                verified evidence transcript remains accessible.
              </p>
            </div>
          </div>
        )}

        {/* Controls and Qualitative Waveform */}
        {isAvailable && (
          <div className="p-4 rounded-xl bg-white border border-[var(--satark-border)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(status === 'ready' || status === 'complete') && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={play}
                    aria-label="Play synthetic demonstration voice note"
                    icon={<Play className="w-3.5 h-3.5 fill-current text-[var(--satark-signal-orange)]" />}
                  >
                    Play Voicenote
                  </Button>
                )}

                {status === 'speaking' && (
                  <>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={pause}
                      aria-label="Pause playback"
                      icon={<Pause className="w-3.5 h-3.5" />}
                    >
                      Pause
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={stop}
                      aria-label="Stop playback"
                      icon={<Square className="w-3 h-3 fill-current" />}
                    >
                      Stop
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={restart}
                      aria-label="Restart playback from beginning"
                      icon={<RotateCcw className="w-3.5 h-3.5" />}
                    >
                      Restart
                    </Button>
                  </>
                )}

                {status === 'paused' && (
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={resume}
                      aria-label="Resume playback"
                      icon={<Play className="w-3.5 h-3.5 fill-current text-[var(--satark-signal-orange)]" />}
                    >
                      Resume
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={stop}
                      aria-label="Stop playback"
                      icon={<Square className="w-3 h-3 fill-current" />}
                    >
                      Stop
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={restart}
                      aria-label="Restart playback from beginning"
                      icon={<RotateCcw className="w-3.5 h-3.5" />}
                    >
                      Restart
                    </Button>
                  </>
                )}

                {status === 'error' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={restart}
                    aria-label="Retry synthetic voice playback"
                    icon={<RotateCcw className="w-3.5 h-3.5" />}
                  >
                    Retry Playback
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span
                  role="status"
                  aria-live="polite"
                  className="font-mono text-xs font-semibold text-[var(--satark-ink-secondary)] tabular-nums"
                >
                  Status: {statusLabel}
                  {status === 'speaking' || status === 'paused' ? ` (${progressPercent}%)` : ''}
                </span>
              </div>
            </div>

            {/* Qualitative Waveform Bar Display */}
            <div
              role="img"
              aria-label="Visual playback indicator"
              title="Visual playback indicator"
              className="h-10 flex items-center gap-1 px-3 bg-[var(--satark-paper-muted)]/60 rounded-lg overflow-hidden border border-[var(--satark-border-subtle)]"
            >
              {[
                35, 50, 75, 40, 85, 70, 55, 80, 95, 65, 45, 60, 80, 90, 100, 75, 55, 35, 70, 80, 90,
                60, 45, 65, 75, 90, 80, 55, 40, 50, 65, 80, 55, 35, 25,
              ].map((height, idx, arr) => {
                const barPct = ((idx + 1) / arr.length) * 100;
                const isActive = status === 'speaking' && barPct <= Math.max(progressPercent, 8);
                const isPaused = status === 'paused' && barPct <= Math.max(progressPercent, 8);
                return (
                  <div
                    key={idx}
                    style={{ height: `${height}%` }}
                    className={`flex-1 rounded-full transition-colors duration-200 ${
                      isActive
                        ? 'bg-[var(--satark-signal-orange)]'
                        : isPaused
                          ? 'bg-[var(--satark-caution-amber)]'
                          : 'bg-[var(--satark-border-strong)]/45'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Synchronized Transcript */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-[var(--satark-ink-muted)]">
            <span className="font-semibold text-[var(--satark-ink)]">Full Evidence Transcript</span>
            <span>Extracted Transcript</span>
          </div>

          <div
            tabIndex={0}
            aria-label="Transcript of audio evidence note"
            className={`p-4 rounded-xl bg-white border text-xs sm:text-sm text-[var(--satark-ink)] leading-relaxed space-y-2 font-mono transition-all ${
              isFieldHighlighted
                ? 'border-2 border-[var(--satark-signal-orange)] bg-[var(--satark-signal-orange-light)]/20'
                : 'border-[var(--satark-border)]'
            }`}
          >
            <p className="whitespace-pre-wrap">{renderHighlightedTranscript()}</p>

            {activeCharIndex !== null && status === 'speaking' && (
              <div className="pt-2 text-[10px] text-[var(--satark-signal-orange-dark)] font-mono flex items-center gap-1.5 border-t border-[var(--satark-border-subtle)]">
                <Volume2 className="w-3 h-3 animate-pulse" />
                <span>Active reading walkthrough in progress&hellip;</span>
              </div>
            )}
          </div>
        </div>
      </PaperSurface>

      {/* Observation Insight */}
      <div
        className={`p-3.5 rounded-lg border flex items-start gap-2.5 text-xs text-[var(--satark-ink)] transition-all ${
          isFieldHighlighted
            ? 'bg-[var(--satark-danger-light)] border-2 border-[var(--satark-danger)]'
            : 'bg-[var(--satark-danger-light)]/80 border-[var(--satark-danger-border)]'
        }`}
      >
        <ShieldAlert className="w-4 h-4 text-[var(--satark-danger)] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Coercion Signal:</strong> Demanding continuous call isolation (&ldquo;Do not
          disconnect or inform family&rdquo;) is a classic Digital Arrest pressure tactic designed
          to prevent independent verification.
        </p>
      </div>
    </div>
  );
};
