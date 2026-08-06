import React, { useState } from 'react';
import { Mic, Play, Pause, Volume2, ShieldAlert } from 'lucide-react';
import { RichEvidenceItem } from '../../../demo/fixtures/digitalArrestCase';
import { PaperSurface } from '../../../../components/ui/PaperSurface';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';

interface AudioEvidenceViewProps {
  item: RichEvidenceItem;
}

export const AudioEvidenceView: React.FC<AudioEvidenceViewProps> = ({ item }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const playbackProgress = isPlaying ? 65 : 35;

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="space-y-4">
      {/* Evidence Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--satark-border)]">
        <div className="flex items-center gap-2">
          <Mic className="w-5 h-5 text-[var(--satark-signal-orange)]" />
          <div>
            <h3 className="font-editorial text-lg font-bold text-[var(--satark-ink)]">
              {item.title}
            </h3>
            <span className="font-mono text-[11px] text-[var(--satark-ink-muted)]">
              Claimed Officer: {item.details.sender} &bull; Duration: {item.details.audioDuration}
            </span>
          </div>
        </div>
        <Badge variant="danger" size="sm">
          Secrecy Coercion
        </Badge>
      </div>

      {/* Audio Player Card */}
      <PaperSurface
        variant="sheet"
        padding="lg"
        className="bg-[#FAF8F5] border border-[#E0D8C8] space-y-4"
      >
        {/* Waveform and controls */}
        <div className="p-4 rounded-xl bg-white border border-[#E5E0D4] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                size="sm"
                onClick={togglePlayback}
                icon={
                  isPlaying ? (
                    <Pause className="w-4 h-4 fill-current text-white" />
                  ) : (
                    <Play className="w-4 h-4 fill-current text-[var(--satark-signal-orange)]" />
                  )
                }
              >
                {isPlaying ? 'Pause Audio' : 'Play Voicenote'}
              </Button>
              <span className="font-mono text-xs text-[var(--satark-ink-muted)]">
                {isPlaying ? '0:15 / 0:42' : '0:00 / 0:42'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[var(--satark-ink-muted)]">
              <Volume2 className="w-4 h-4" />
              <span>Voice Note Audio Stream</span>
            </div>
          </div>

          {/* Waveform Bars */}
          <div className="h-12 flex items-center gap-1 px-2 bg-[var(--satark-paper-muted)]/50 rounded-lg overflow-hidden">
            {[
              40, 65, 80, 45, 90, 75, 60, 85, 95, 70, 50, 65, 85, 90, 100, 80, 60, 40, 75, 85, 90,
              65, 50, 70, 80, 95, 85, 60, 45, 55, 70, 85, 60, 40, 30,
            ].map((height, idx) => {
              const isPlayed = idx < (playbackProgress / 100) * 35;
              return (
                <div
                  key={idx}
                  style={{ height: `${height}%` }}
                  className={`flex-1 rounded-full transition-colors duration-150 ${
                    isPlayed
                      ? 'bg-[var(--satark-signal-orange)]'
                      : 'bg-[var(--satark-border-strong)]/60'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Synchronized Transcript */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-[var(--satark-ink-muted)]">
            <span className="font-semibold text-[var(--satark-ink)]">
              Synchronized Speech-to-Text Transcript
            </span>
            <span>Seeded Demonstration Transcript</span>
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#E5E0D4] text-xs sm:text-sm text-[var(--satark-ink)] leading-relaxed space-y-2 font-mono">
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
          </div>
        </div>
      </PaperSurface>

      {/* Observation Insight */}
      <div className="p-3.5 rounded-lg bg-[var(--satark-danger-light)] border border-[var(--satark-danger-border)] flex items-start gap-2.5 text-xs text-[var(--satark-ink)]">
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
