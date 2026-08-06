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
import { RichEvidenceItem } from '../../../demo/fixtures/digitalArrestCase';
import { PaperSurface } from '../../../../components/ui/PaperSurface';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import { useSpeechSynthesis, SpeechPlaybackStatus } from '../../../../hooks/useSpeechSynthesis';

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
  const { status, statusLabel, isAvailable, activeCharIndex, play, pause, resume, restart, stop } =
    useSpeechSynthesis({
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
        return 'default';
      case 'ready':
      default:
        return 'default';
    }
  };

  return (
    <div className="space-y-4">
      {/* Evidence Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--satark-border)]">
        <div className="flex items-center gap-2">
          <Mic className="w-5 h-5 text-[var(--satark-signal-orange)] shrink-0" />
          <div>
            <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)]">
              {item.title}
            </h3>
            <span className="font-mono text-[11px] text-[var(--satark-ink-muted)]">
              Claimed Officer: {item.details.sender} &bull; Expected Duration:{' '}
              {item.details.audioDuration}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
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
        <div className="p-2.5 rounded-lg bg-[var(--satark-signal-orange-light)] border border-[var(--satark-signal-orange-border)] flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-mono text-[var(--satark-signal-orange-dark)]">
            <Sparkles className="w-4 h-4 text-[var(--satark-signal-orange)]" />
            <span className="font-semibold">
              Linked Source Anchor: Secrecy &amp; Immediate Arrest Threat
            </span>
          </div>
          <button
            onClick={onReturnToContradiction}
            className="px-2.5 py-1 rounded bg-white text-[var(--satark-ink)] border border-[var(--satark-border-strong)] hover:bg-[var(--satark-paper-muted)] font-mono text-[11px] font-semibold transition-colors cursor-pointer"
          >
            &larr; Return to Mismatch
          </button>
        </div>
      )}

      {/* Audio Player Card */}
      <PaperSurface
        variant="sheet"
        padding="lg"
        className="bg-[#FAF8F5] border border-[#E0D8C8] space-y-4"
      >
        {/* Transparent Voice Notice */}
        <div className="p-2.5 rounded-lg bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)] flex items-center justify-between text-xs text-[var(--satark-ink-secondary)]">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-[var(--satark-signal-orange)] shrink-0" />
            <span className="font-mono text-[11px]">
              <strong>Synthetic seeded demo voice:</strong> Synthesized browser speech demonstration
              of seeded scam transcript.
            </span>
          </div>
          <span className="hidden sm:inline-block font-mono text-[10px] text-[var(--satark-ink-muted)] uppercase">
            Web Speech API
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

        {/* Controls and Decorative Waveform Indicator */}
        {isAvailable && (
          <div className="p-4 rounded-xl bg-white border border-[#E5E0D4] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Semantic Action Buttons */}
              <div className="flex items-center gap-2">
                {(status === 'ready' || status === 'complete') && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={play}
                    aria-label="Play synthetic demonstration voice note"
                    icon={<Play className="w-4 h-4 fill-current text-white" />}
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
                      icon={<Pause className="w-4 h-4" />}
                    >
                      Pause
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={stop}
                      aria-label="Stop playback"
                      icon={<Square className="w-3.5 h-3.5 fill-current" />}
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
                      icon={<Play className="w-4 h-4 fill-current text-white" />}
                    >
                      Resume
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={stop}
                      aria-label="Stop playback"
                      icon={<Square className="w-3.5 h-3.5 fill-current" />}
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

              {/* Accessible Status Announcement (aria-live region) */}
              <div className="flex items-center gap-2">
                <span
                  role="status"
                  aria-live="polite"
                  className="font-mono text-xs font-semibold text-[var(--satark-ink-secondary)]"
                >
                  Status: {statusLabel}
                </span>
              </div>
            </div>

            {/* Decorative Visual Playback Indicator (Qualitative only, not precise progress) */}
            <div
              role="img"
              aria-label="Visual playback indicator"
              title="Visual playback indicator (Qualitative state display)"
              className="h-10 flex items-center gap-1 px-3 bg-[var(--satark-paper-muted)]/50 rounded-lg overflow-hidden border border-[var(--satark-border-subtle)]"
            >
              {[
                35, 50, 75, 40, 85, 70, 55, 80, 95, 65, 45, 60, 80, 90, 100, 75, 55, 35, 70, 80, 90,
                60, 45, 65, 75, 90, 80, 55, 40, 50, 65, 80, 55, 35, 25,
              ].map((height, idx) => {
                const isSpeaking = status === 'speaking';
                const isPaused = status === 'paused';
                return (
                  <div
                    key={idx}
                    style={{ height: `${height}%` }}
                    className={`flex-1 rounded-full transition-all duration-300 ${
                      isSpeaking
                        ? 'bg-[var(--satark-signal-orange)] opacity-90'
                        : isPaused
                          ? 'bg-[var(--satark-caution-amber)] opacity-60'
                          : 'bg-[var(--satark-border-strong)]/40'
                    }`}
                  />
                );
              })}
            </div>
            <div className="text-[10px] font-mono text-[var(--satark-ink-muted)] text-right">
              Qualitative playback indicator &bull; Does not imply raw audio waveform
            </div>
          </div>
        )}

        {/* Synchronized Transcript */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-[var(--satark-ink-muted)]">
            <span className="font-semibold text-[var(--satark-ink)]">Full Evidence Transcript</span>
            <span>Verified Seeded Transcript</span>
          </div>

          <div
            tabIndex={0}
            aria-label="Transcript of audio evidence note"
            className={`p-4 rounded-xl bg-white border text-xs sm:text-sm text-[var(--satark-ink)] leading-relaxed space-y-2 font-mono transition-all ${
              isFieldHighlighted
                ? 'border-2 border-[var(--satark-signal-orange)] bg-[var(--satark-signal-orange-light)]/20 shadow-sm'
                : 'border-[#E5E0D4]'
            }`}
          >
            <p>
              "Listen carefully. I am{' '}
              <span className="paper-highlight font-bold">
                DSP Sharma from National Security Services
              </span>{' '}
              Cyber Investigation Cell. Your telecom identifier was traced in illegal financial
              transactions."
            </p>
            <p>
              "
              <span className="bg-[var(--satark-danger-light)] text-[var(--satark-danger)] font-bold px-1 rounded">
                You are strictly prohibited from disconnecting this call or informing any family
                member or local police.
              </span>
              "
            </p>
            <p>
              "You must clear the security bond of eighteen thousand five hundred rupees immediately
              on the government payment QR sent to your chat. If you disconnect,{' '}
              <span className="bg-[var(--satark-signal-orange-light)] text-[var(--satark-signal-orange)] font-bold px-1 rounded">
                local patrol units will arrive in thirty minutes.
              </span>
              "
            </p>

            {/* Progressive speech highlight marker (if boundary events triggered) */}
            {activeCharIndex !== null && status === 'speaking' && (
              <div className="pt-2 text-[10px] text-[var(--satark-signal-orange)] font-mono flex items-center gap-1 border-t border-[var(--satark-border-subtle)]">
                <Volume2 className="w-3 h-3 animate-pulse" />
                <span>Active speech reading in progress...</span>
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
            : 'bg-[var(--satark-danger-light)] border-[var(--satark-danger-border)]'
        }`}
      >
        <ShieldAlert className="w-4 h-4 text-[var(--satark-danger)] shrink-0 mt-0.5" />
        <p>
          <strong>Critical Coercion Pattern:</strong> Call isolation order ("Do not disconnect or
          tell family") is the hallmark signature of Digital Arrest scams, engineered to prevent the
          victim from seeking outside counsel.
        </p>
      </div>
    </div>
  );
};
