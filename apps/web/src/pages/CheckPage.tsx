import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Music,
  AlertTriangle,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Loader2,
  Key,
  Camera,
  ClipboardPaste,
  Sparkles,
  RotateCcw,
  CloudOff,
  CheckCircle2,
  Database,
} from 'lucide-react';
import {
  AllowedMimeTypes,
  MAX_FILES_PER_CASE,
  MAX_FILE_BYTES,
  MAX_CASE_TOTAL_BYTES,
  parseUpiUri,
} from '@satark/contracts';

import { PaperSurface } from '../components/ui/PaperSurface.js';
import { Button } from '../components/ui/Button.js';
import { Badge } from '../components/ui/Badge.js';
import { decodeQrFromImageFile, type QrDecodeResult } from '../lib/qrDecoder.js';
import {
  createLiveCase,
  uploadEvidenceFile,
  triggerLiveAnalysis,
  analyzeEphemeralCase,
} from '../lib/api.js';
import { getOrCreateAnonymousSession, isSupabaseClientConfigured } from '../lib/supabase.js';
import { saveEphemeralCase } from '../lib/ephemeralStore.js';
import {
  runLocalDeterministicCaseAnalysis,
  buildSampleScamEvidenceFiles,
} from '../lib/localForensicFallback.js';

interface QueuedEvidenceItem {
  id: string;
  file: File;
  qrResult: QrDecodeResult | null;
  status: 'pending' | 'uploading' | 'uploaded' | 'error';
  errorMessage?: string | undefined;
}

type IngestionMode = 'ephemeral' | 'vault';

const ACCEPT_STRING =
  '.png,.jpg,.jpeg,.webp,.pdf,.wav,.mp3,.ogg,.txt,text/plain,image/png,image/jpeg,image/webp,application/pdf,audio/wav,audio/mpeg,audio/ogg';

export function CheckPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Form & Queue States
  const [caseTitle, setCaseTitle] = useState('Urgent Police Verification Case');
  const [evidenceQueue, setEvidenceQueue] = useState<QueuedEvidenceItem[]>([]);
  const [currentStep, setCurrentStep] = useState<string>('');
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Inline Message / Transcript Composer
  const [showTextComposer, setShowTextComposer] = useState(false);
  const [pastedMessageText, setPastedMessageText] = useState('');

  // Pipeline State
  type PipelineState = 'idle' | 'creating_case' | 'uploading' | 'analyzing' | 'completed' | 'failed';
  const [pipelineState, setPipelineState] = useState<PipelineState>('idle');
  const [createdCaseId, setCreatedCaseId] = useState<string | null>(null);
  const [uploadedEvidenceIds, setUploadedEvidenceIds] = useState<Set<string>>(new Set());

  // Storage / Auth Mode (Zero-Retention Ephemeral works immediately without pinging Supabase on mount)
  const [ingestionMode, setIngestionMode] = useState<IngestionMode>('ephemeral');
  const [vaultStatus, setVaultStatus] = useState<'idle' | 'checking' | 'ready' | 'unavailable'>('idle');
  const [vaultReason, setVaultReason] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const checkVaultSession = useCallback(async () => {
    if (!isSupabaseClientConfigured()) {
      setVaultStatus('unavailable');
      setVaultReason('Supabase vault credentials not configured; zero-retention ephemeral mode is active.');
      return;
    }

    setVaultStatus('checking');
    setVaultReason(null);

    const res = await getOrCreateAnonymousSession();
    if (res.error || !res.userId) {
      setVaultStatus('unavailable');
      setVaultReason(
        `Private vault unavailable (${res.error || 'connection failed'}). Zero-retention ephemeral analysis is ready immediately.`,
      );
      setIngestionMode('ephemeral');
    } else {
      setUserId(res.userId);
      setVaultStatus('ready');
      setIngestionMode('vault');
    }
  }, []);

  // Queue statistics
  const totalBytes = evidenceQueue.reduce((sum, item) => sum + item.file.size, 0);
  const isCountExceeded = evidenceQueue.length > MAX_FILES_PER_CASE;
  const isTotalBytesExceeded = totalBytes > MAX_CASE_TOTAL_BYTES;
  const hasInvalidFiles = evidenceQueue.some((item) => item.file.size > MAX_FILE_BYTES);
  const isProcessing = ['creating_case', 'uploading', 'analyzing'].includes(pipelineState);

  const modeReady = ingestionMode === 'ephemeral' || (vaultStatus === 'ready' && userId !== null);

  const canAnalyze =
    modeReady &&
    caseTitle.trim().length >= 3 &&
    evidenceQueue.length > 0 &&
    !isCountExceeded &&
    !isTotalBytesExceeded &&
    !hasInvalidFiles &&
    !isProcessing;

  const handleFilesAdded = useCallback(
    async (
      files: FileList | File[],
      presetPayloads?: Array<string | null>,
    ) => {
      if (createdCaseId) {
        setGlobalError('Reset the case to add or change evidence files.');
        return;
      }

      setGlobalError(null);
      const newItems: QueuedEvidenceItem[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file) continue;

        const effectiveType = file.type || (file.name.endsWith('.txt') ? 'text/plain' : '');
        const isAllowed = (AllowedMimeTypes as readonly string[]).includes(effectiveType);
        if (!isAllowed) {
          setGlobalError(`File "${file.name}" has unsupported type (${effectiveType || 'unknown'}).`);
          continue;
        }

        const itemId = crypto.randomUUID();
        let qrResult: QrDecodeResult | null = null;
        const presetPayload = presetPayloads?.[i] ?? null;

        if (presetPayload) {
          qrResult = {
            rawPayload: presetPayload,
            upiPayload: parseUpiUri(presetPayload),
            status: 'decoded',
          };
        } else if (effectiveType.startsWith('image/')) {
          qrResult = await decodeQrFromImageFile(file);
        }

        newItems.push({
          id: itemId,
          file,
          qrResult,
          status: 'pending',
        });
      }

      if (newItems.length === 0) return;

      setEvidenceQueue((prev) => {
        const combined = [...prev, ...newItems];
        if (combined.length > MAX_FILES_PER_CASE) {
          setGlobalError(`Maximum ${MAX_FILES_PER_CASE} evidence artifacts per case.`);
        }
        return combined.slice(0, MAX_FILES_PER_CASE);
      });
    },
    [createdCaseId],
  );

  // Global clipboard screenshot paste support (Ctrl+V)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (isProcessing || createdCaseId) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      const pastedImages: File[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item && item.kind === 'file' && item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            const ext = item.type.split('/')[1] || 'png';
            const named = new File([blob], `Clipboard_Screenshot_${Date.now()}.${ext}`, {
              type: item.type,
            });
            pastedImages.push(named);
          }
        }
      }
      if (pastedImages.length > 0) {
        void handleFilesAdded(pastedImages);
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFilesAdded, isProcessing, createdCaseId]);

  const handleAttachPastedText = () => {
    const trimmed = pastedMessageText.trim();
    if (trimmed.length < 10) {
      setGlobalError('Paste at least 10 characters of the suspicious message or transcript.');
      return;
    }
    const textFile = new File(
      [trimmed],
      `Pasted_Message_${new Date().toISOString().slice(11, 19).replace(/:/g, '-')}.txt`,
      { type: 'text/plain' },
    );
    void handleFilesAdded([textFile]);
    setPastedMessageText('');
    setShowTextComposer(false);
  };

  const handleLoadSamplePack = async () => {
    if (isProcessing) return;
    setCreatedCaseId(null);
    setUploadedEvidenceIds(new Set());
    setEvidenceQueue([]);
    setGlobalError(null);
    setCaseTitle('Suspected Digital Arrest & Bail QR Check');

    const samples = await buildSampleScamEvidenceFiles();
    await handleFilesAdded(
      samples.map((s) => s.file),
      samples.map((s) => s.presetQrPayload),
    );
  };

  const handleResetForm = () => {
    setCreatedCaseId(null);
    setUploadedEvidenceIds(new Set());
    setEvidenceQueue([]);
    setGlobalError(null);
    setCurrentStep('');
    setPipelineState('idle');
    setShowTextComposer(false);
    setPastedMessageText('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (createdCaseId || isProcessing) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void handleFilesAdded(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleRemoveItem = (id: string) => {
    if (createdCaseId || isProcessing) return;
    setEvidenceQueue((prev) => prev.filter((item) => item.id !== id));
    setGlobalError(null);
  };

  const handleSubmitAndAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAnalyze) return;

    setGlobalError(null);

    // -------------------------------------------------------------------------
    // Mode 1: Zero-Retention Ephemeral Analysis (Default — Works Immediately)
    // -------------------------------------------------------------------------
    if (ingestionMode === 'ephemeral') {
      try {
        setPipelineState('analyzing');
        setCurrentStep(
          '1. Validating file signatures, extracting multimodal claims & cross-checking contradictions...',
        );

        const files = evidenceQueue.map((item) => item.file);
        const qrPayloads = evidenceQueue.map((item) => item.qrResult?.rawPayload ?? null);

        let result;
        try {
          const apiResp = await analyzeEphemeralCase(caseTitle.trim(), files, qrPayloads);

          // Build local object URLs so uploaded images, audio, and PDFs render immediately in viewers
          const previewUrls: Record<string, string> = {};
          apiResp.evidenceItems.forEach((ev, idx) => {
            const localFile = files[idx];
            if (
              localFile &&
              typeof URL !== 'undefined' &&
              typeof URL.createObjectURL === 'function'
            ) {
              previewUrls[ev.id] = URL.createObjectURL(localFile);
            }
          });

          result = {
            executionMode: apiResp.executionMode,
            case: apiResp.case,
            evidenceItems: apiResp.evidenceItems,
            analysis: apiResp.analysis,
            extracted: apiResp.extracted,
            artifactExcerpts: apiResp.artifactExcerpts,
            previewUrls,
          };
        } catch {
          // Honest offline fallback when API server is unreachable
          setCurrentStep(
            '2. API unreachable — running on-device deterministic UPI & text forensics...',
          );
          result = await runLocalDeterministicCaseAnalysis(
            caseTitle.trim(),
            evidenceQueue.map((item) => ({
              file: item.file,
              qrPayload: item.qrResult?.rawPayload ?? null,
            })),
          );
        }

        saveEphemeralCase(result);
        setPipelineState('completed');
        setCurrentStep('Analysis complete. Launching Evidence Desk...');
        navigate(`/cases/${result.case.id}`);
      } catch (err) {
        setPipelineState('failed');
        setCurrentStep('');
        setGlobalError(
          err instanceof Error ? err.message : 'Ephemeral evidence analysis failed.',
        );
      }
      return;
    }

    // -------------------------------------------------------------------------
    // Mode 2: Persisted Encrypted Supabase Vault
    // -------------------------------------------------------------------------
    try {
      let activeCaseId = createdCaseId;

      if (!activeCaseId) {
        setPipelineState('creating_case');
        setCurrentStep('1. Creating persisted private case record...');
        const createdCase = await createLiveCase(caseTitle.trim());
        activeCaseId = createdCase.id;
        setCreatedCaseId(activeCaseId);
      }

      setPipelineState('uploading');
      setCurrentStep('2. Uploading evidence artifacts to private encrypted storage...');
      for (let i = 0; i < evidenceQueue.length; i++) {
        const item = evidenceQueue[i];
        if (!item || uploadedEvidenceIds.has(item.id)) continue;

        setCurrentStep(`2. Uploading (${i + 1}/${evidenceQueue.length}): ${item.file.name}...`);
        await uploadEvidenceFile(activeCaseId, item.file, item.qrResult?.rawPayload ?? null);

        setUploadedEvidenceIds((prev) => new Set(prev).add(item.id));
      }

      setPipelineState('analyzing');
      setCurrentStep(
        '3. Running multimodal Gemini extraction & deterministic contradiction rules...',
      );
      await triggerLiveAnalysis(activeCaseId);

      setPipelineState('completed');
      setCurrentStep('4. Analysis complete. Launching Evidence Desk...');
      navigate(`/cases/${activeCaseId}`);
    } catch (err) {
      setPipelineState('failed');
      setCurrentStep('');
      setGlobalError(
        err instanceof Error
          ? err.message
          : 'Vault analysis failed. Try switching to Zero-Retention Ephemeral mode.',
      );
    }
  };

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header Title */}
      <div className="mb-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="signal" size="sm">
            Live Case Ingestion
          </Badge>
          {ingestionMode === 'ephemeral' ? (
            <Badge variant="verified" size="sm" icon={<ShieldCheck className="w-3 h-3" />}>
              Zero-Retention Ephemeral Ready
            </Badge>
          ) : (
            <span className="text-xs font-mono text-[var(--satark-ink-muted)] inline-flex items-center gap-1">
              <Key className="w-3 h-3 text-[var(--satark-signal-orange)]" />
              Vault ID: {userId?.substring(0, 8)}&hellip;
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl font-editorial font-bold text-[var(--satark-ink)] tracking-tight leading-[1.15]">
          Ingest Private Evidence &amp; Check Contradictions
        </h1>
        <p className="text-[var(--satark-ink-secondary)] text-sm sm:text-base max-w-2xl leading-relaxed">
          Upload, capture, or paste up to 4 evidence artifacts (WhatsApp summons, screenshots, audio
          threats, PDF notices, or payment QRs). Satark extracts grounded claims and runs
          deterministic identity mismatch rules.
        </p>
      </div>

      {/* Mode Switcher Bar (Never Deadlocks When Supabase Is Paused/Offline) */}
      <PaperSurface variant="elevated" padding="md" className="mb-6 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold text-[var(--satark-ink)]">
              Storage &amp; Privacy Mode
            </span>
            <p className="text-xs text-[var(--satark-ink-secondary)]">
              {ingestionMode === 'ephemeral'
                ? 'Files are processed strictly in RAM for instant analysis — zero cloud storage retention.'
                : 'Files are saved privately in encrypted Supabase Storage with user-scoped RLS.'}
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-[var(--satark-border)] bg-[var(--satark-canvas)] p-1 shrink-0 self-start sm:self-center">
            <button
              type="button"
              onClick={() => {
                setIngestionMode('ephemeral');
                setGlobalError(null);
              }}
              disabled={isProcessing}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                ingestionMode === 'ephemeral'
                  ? 'bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] shadow-xs border border-[var(--satark-border)]'
                  : 'text-[var(--satark-ink-muted)] hover:text-[var(--satark-ink)]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--satark-verified-green)]" />
              <span>Zero-Retention</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (vaultStatus === 'ready') {
                  setIngestionMode('vault');
                  setGlobalError(null);
                } else {
                  void checkVaultSession();
                }
              }}
              disabled={isProcessing || vaultStatus === 'checking'}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap inline-flex items-center gap-1.5 ${
                ingestionMode === 'vault'
                  ? 'bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] shadow-xs border border-[var(--satark-border)] cursor-pointer'
                  : 'text-[var(--satark-ink-muted)] hover:text-[var(--satark-ink)] cursor-pointer'
              }`}
            >
              {vaultStatus === 'checking' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Database className="w-3.5 h-3.5" />
              )}
              <span>{vaultStatus === 'checking' ? 'Connecting...' : 'Private Vault'}</span>
            </button>
          </div>
        </div>

        {vaultStatus === 'unavailable' && vaultReason && (
          <div className="pt-2.5 border-t border-[var(--satark-border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--satark-ink-muted)]">
            <div className="flex items-start gap-2 min-w-0 flex-1">
              <CloudOff className="w-3.5 h-3.5 text-[var(--satark-caution-amber)] shrink-0 mt-0.5" />
              <span className="leading-snug">{vaultReason}</span>
            </div>
            <button
              type="button"
              onClick={() => void checkVaultSession()}
              className="font-mono text-[11px] font-semibold text-[var(--satark-trust-blue)] hover:underline whitespace-nowrap cursor-pointer"
            >
              Retry Vault
            </button>
          </div>
        )}
      </PaperSurface>

      {/* Global Error Notice */}
      {globalError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-[var(--satark-danger-light)] border border-[var(--satark-danger-border)] text-[var(--satark-danger)] flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-sm">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold">Analysis Ingestion Notice:</strong> {globalError}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setGlobalError(null)}
            className="text-xs font-mono underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <form onSubmit={handleSubmitAndAnalyze} className="space-y-6">
        {/* Case Reference Input */}
        <PaperSurface variant="sheet" padding="md" className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="satark-case-title"
              className="block text-xs font-mono uppercase tracking-wider text-[var(--satark-ink-muted)] font-semibold"
            >
              Case Title / Incident Reference
            </label>
            {(evidenceQueue.length > 0 || createdCaseId) && (
              <button
                type="button"
                onClick={handleResetForm}
                disabled={isProcessing}
                className="inline-flex items-center gap-1 text-xs font-mono text-[var(--satark-ink-muted)] hover:text-[var(--satark-ink)] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear Case</span>
              </button>
            )}
          </div>
          <input
            id="satark-case-title"
            type="text"
            required
            value={caseTitle}
            onChange={(e) => setCaseTitle(e.target.value)}
            disabled={isProcessing || createdCaseId !== null}
            placeholder="e.g. Telecom Verification & Digital Arrest Threat"
            className="w-full px-4 py-2.5 rounded-lg border border-[var(--satark-border)] bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--satark-signal-orange)] font-medium text-sm sm:text-base"
          />
        </PaperSurface>

        {/* Evidence Capture & Dropzone Card */}
        <PaperSurface variant="sheet" padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-[var(--satark-ink)]">
                Evidence Artifacts ({evidenceQueue.length}/{MAX_FILES_PER_CASE})
              </h2>
              <p className="text-xs text-[var(--satark-ink-muted)] mt-0.5">
                PNG, JPEG, WebP, PDF, Audio (WAV, MP3, OGG), Plain Text (UTF-8). Max 10 MB per file.
              </p>
            </div>
            <span
              className={`text-xs font-mono font-semibold whitespace-nowrap shrink-0 tabular-nums px-2.5 py-1 rounded-md bg-[var(--satark-paper-muted)] border border-[var(--satark-border-subtle)] ${
                isTotalBytesExceeded
                  ? 'text-[var(--satark-danger)] border-[var(--satark-danger-border)]'
                  : 'text-[var(--satark-ink-secondary)]'
              }`}
            >
              {(totalBytes / (1024 * 1024)).toFixed(2)} MB / 25 MB
            </span>
          </div>

          {/* Quick Multi-Modal Capture Action Strip */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isProcessing || createdCaseId !== null || evidenceQueue.length >= MAX_FILES_PER_CASE}
              onClick={() => fileInputRef.current?.click()}
              icon={<Upload className="w-3.5 h-3.5 text-[var(--satark-signal-orange)]" />}
            >
              Browse Files
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isProcessing || createdCaseId !== null || evidenceQueue.length >= MAX_FILES_PER_CASE}
              onClick={() => cameraInputRef.current?.click()}
              icon={<Camera className="w-3.5 h-3.5 text-[var(--satark-trust-blue)]" />}
            >
              Capture Photo / QR
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isProcessing || createdCaseId !== null || evidenceQueue.length >= MAX_FILES_PER_CASE}
              onClick={() => setShowTextComposer((prev) => !prev)}
              icon={<ClipboardPaste className="w-3.5 h-3.5 text-[var(--satark-caution-amber)]" />}
            >
              {showTextComposer ? 'Hide Text Box' : 'Paste Message Text'}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isProcessing}
              onClick={() => void handleLoadSamplePack()}
              icon={<Sparkles className="w-3.5 h-3.5 text-[var(--satark-signal-orange)]" />}
              className="ml-auto"
            >
              Load Sample Scam Pack
            </Button>
          </div>

          {/* Inline Paste Message Composer */}
          {showTextComposer && (
            <div className="p-4 rounded-xl bg-[var(--satark-paper-elevated)] border border-[var(--satark-border-strong)] space-y-3">
              <label
                htmlFor="satark-paste-text"
                className="block text-xs font-mono font-semibold text-[var(--satark-ink)]"
              >
                Paste Suspicious WhatsApp / SMS / Email Message
              </label>
              <textarea
                id="satark-paste-text"
                rows={4}
                value={pastedMessageText}
                onChange={(e) => setPastedMessageText(e.target.value)}
                placeholder="Paste the exact text message, arrest claim, or payment instruction here..."
                className="w-full p-3 rounded-lg border border-[var(--satark-border)] bg-white text-sm text-[var(--satark-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--satark-signal-orange)]"
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTextComposer(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleAttachPastedText}
                >
                  Attach as Text Evidence
                </Button>
              </div>
            </div>
          )}

          {/* Hidden File & Camera Capture Inputs */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={ACCEPT_STRING}
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                void handleFilesAdded(e.target.files);
                e.target.value = '';
              }
            }}
            disabled={isProcessing || createdCaseId !== null}
            className="hidden"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            capture="environment"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                void handleFilesAdded(e.target.files);
                e.target.value = '';
              }
            }}
            disabled={isProcessing || createdCaseId !== null}
            className="hidden"
          />

          {/* Interactive Drop Zone Box */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Click to browse files or drag and drop evidence here"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`border-2 border-dashed rounded-xl p-7 sm:p-9 text-center cursor-pointer transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--satark-ink)] ${
              isCountExceeded || isTotalBytesExceeded
                ? 'border-[var(--satark-danger)] bg-[var(--satark-danger-light)]/40'
                : isDragging
                  ? 'border-[var(--satark-signal-orange)] bg-[var(--satark-signal-orange-light)]/40'
                  : 'border-[var(--satark-border-strong)] bg-[var(--satark-paper-elevated)]/60 hover:border-[var(--satark-signal-orange)] hover:bg-[var(--satark-signal-orange-light)]/20'
            }`}
          >
            <Upload className="w-7 h-7 text-[var(--satark-signal-orange)] mx-auto mb-2.5" />
            <p className="text-sm font-semibold text-[var(--satark-ink)]">
              Click to browse, drag &amp; drop files, or press Ctrl+V to paste a screenshot
            </p>
            <p className="text-xs text-[var(--satark-ink-muted)] mt-1">
              On-device deterministic QR / UPI decoding runs instantly on selected images
            </p>
          </div>

          {/* Evidence Queue List */}
          {evidenceQueue.length > 0 && (
            <div className="space-y-2.5">
              {evidenceQueue.map((item) => {
                const isImage = item.file.type.startsWith('image/');
                const isAudio = item.file.type.startsWith('audio/');
                const isPdf = item.file.type === 'application/pdf';
                const isUploaded = uploadedEvidenceIds.has(item.id);

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-lg border gap-3 ${
                      isUploaded
                        ? 'border-[var(--satark-verified-green)] bg-[var(--satark-verified-green-light)]/40'
                        : 'border-[var(--satark-border)] bg-[var(--satark-paper-elevated)]'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="p-2 rounded-md bg-white border border-[var(--satark-border)] text-[var(--satark-signal-orange)] shrink-0">
                        {isImage && <ImageIcon className="w-4 h-4" />}
                        {isAudio && <Music className="w-4 h-4" />}
                        {isPdf && <FileText className="w-4 h-4" />}
                        {!isImage && !isAudio && !isPdf && <FileText className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--satark-ink)] truncate">
                          {item.file.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="text-xs font-mono text-[var(--satark-ink-muted)] tabular-nums">
                            {(item.file.size / 1024).toFixed(1)} KB
                          </span>
                          <span className="text-xs font-mono text-[var(--satark-ink-muted)]">
                            {item.file.type || 'text/plain'}
                          </span>
                          {item.qrResult?.status === 'decoded' && (
                            <Badge variant="verified" size="sm">
                              {item.qrResult.upiPayload?.pa
                                ? `UPI: ${item.qrResult.upiPayload.pa}`
                                : 'QR Payload Decoded'}
                            </Badge>
                          )}
                          {item.qrResult?.status === 'no_qr_found' && isImage && (
                            <span className="text-xs text-[var(--satark-ink-muted)] italic">
                              Standard screenshot (no QR detected)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        disabled={isProcessing || createdCaseId !== null}
                        aria-label={`Remove ${item.file.name}`}
                        className="p-2 rounded-lg text-[var(--satark-ink-muted)] hover:text-[var(--satark-danger)] hover:bg-[var(--satark-danger-light)] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </PaperSurface>

        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[var(--satark-border)]">
          <div className="flex items-center gap-2 text-xs text-[var(--satark-ink-secondary)]">
            <ShieldCheck className="w-4 h-4 text-[var(--satark-verified-green)] shrink-0" />
            <span>
              {ingestionMode === 'ephemeral'
                ? 'Zero-retention mode: artifacts stay in memory and are never stored in the cloud.'
                : 'Files are stored privately in encrypted Supabase storage with strict user isolation.'}
            </span>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={!canAnalyze}
            icon={
              isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4 text-[var(--satark-signal-orange)]" />
              )
            }
            iconPosition="right"
            className="w-full sm:w-auto shrink-0"
          >
            {isProcessing
              ? 'Processing...'
              : createdCaseId
                ? 'Retry Analysis'
                : 'Run Multimodal Analysis'}
          </Button>
        </div>

        {/* Processing Progress Status */}
        {isProcessing && (
          <div className="p-4 rounded-xl border border-[var(--satark-signal-orange-border)] bg-[var(--satark-signal-orange-light)] flex items-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-[var(--satark-signal-orange)] shrink-0" />
            <div className="text-sm font-mono text-[var(--satark-ink)]">{currentStep}</div>
          </div>
        )}
      </form>
    </div>
  );
}
