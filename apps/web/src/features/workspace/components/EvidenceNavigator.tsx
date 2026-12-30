import React from 'react';
import {
  MessageSquare,
  Mic,
  FileText,
  QrCode,
  Image as ImageIcon,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { RichEvidenceItem } from '../../demo/fixtures/digitalArrestCase.js';

interface EvidenceNavigatorProps {
  items: RichEvidenceItem[];
  selectedId: string;
  onSelectItem: (id: string) => void;
}

export const EvidenceNavigator: React.FC<EvidenceNavigatorProps> = ({
  items,
  selectedId,
  onSelectItem,
}) => {
  const uniqueModalityCount = new Set(items.map((i) => i.kind)).size;

  const getKindIcon = (kind: RichEvidenceItem['kind']) => {
    switch (kind) {
      case 'text':
        return <MessageSquare className="w-4 h-4 text-[#1E9E50]" />;
      case 'audio':
        return <Mic className="w-4 h-4 text-[var(--satark-signal-orange)]" />;
      case 'pdf':
        return <FileText className="w-4 h-4 text-[var(--satark-trust-blue)]" />;
      case 'qr':
        return <QrCode className="w-4 h-4 text-[var(--satark-signal-orange)]" />;
      case 'image':
        return <ImageIcon className="w-4 h-4 text-[var(--satark-trust-blue)]" />;
      default:
        return <FileText className="w-4 h-4 text-[var(--satark-ink-muted)]" />;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowDown' && index < items.length - 1) {
      const nextItem = items[index + 1];
      if (nextItem) {
        e.preventDefault();
        onSelectItem(nextItem.id);
      }
    } else if (e.key === 'ArrowUp' && index > 0) {
      const prevItem = items[index - 1];
      if (prevItem) {
        e.preventDefault();
        onSelectItem(prevItem.id);
      }
    }
  };

  return (
    <div className="space-y-3" role="tablist" aria-label="Evidence Items Navigator">
      <div className="flex items-center justify-between gap-2 px-1">
        <h2 className="font-editorial text-base font-bold text-[var(--satark-ink)]">
          Collected Evidence ({items.length})
        </h2>
        <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--satark-ink-muted)] whitespace-nowrap">
          {uniqueModalityCount} {uniqueModalityCount === 1 ? 'Modality' : 'Modalities'}
        </span>
      </div>

      <div className="space-y-2">
        {items.map((item, index) => {
          const isSelected = item.id === selectedId;

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelectItem(item.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all duration-150 flex items-start gap-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--satark-ink)] ${
                isSelected
                  ? 'bg-[var(--satark-paper-pure)] border-[var(--satark-ink)] shadow-[0_3px_12px_rgba(23,22,20,0.08)] ring-1 ring-[var(--satark-ink)]/15'
                  : 'bg-[var(--satark-paper-elevated)] border-[var(--satark-border)] hover:bg-[var(--satark-paper-pure)] hover:border-[var(--satark-border-strong)]'
              }`}
            >
              <div
                className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                  isSelected
                    ? 'bg-[var(--satark-paper-muted)] border border-[var(--satark-border)]'
                    : 'bg-white border border-[var(--satark-border-subtle)]'
                }`}
              >
                {getKindIcon(item.kind)}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-start justify-between gap-1.5">
                  <span
                    title={item.title}
                    className="text-xs font-semibold text-[var(--satark-ink)] leading-snug truncate"
                  >
                    {item.title}
                  </span>
                  {isSelected && (
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--satark-ink)] shrink-0 mt-0.5" />
                  )}
                </div>

                <p className="text-[11px] text-[var(--satark-ink-secondary)] truncate">
                  {item.subtitle}
                </p>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-mono">
                  <span className="text-[var(--satark-ink-muted)] truncate">{item.sourceLabel}</span>
                  <span className="inline-flex items-center gap-1 text-[var(--satark-verified-green)] shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Grounded</span>
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
