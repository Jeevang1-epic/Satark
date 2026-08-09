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
} from 'lucide-react';
import {
  AllowedMimeTypes,
  MAX_FILES_PER_CASE,
  MAX_FILE_BYTES,
  MAX_CASE_TOTAL_BYTES,
} from '@satark/contracts';

import { PaperSurface } from '../components/ui/PaperSurface.js';
import { Button } from '../components/ui/Button.js';
import { Badge } from '../components/ui/Badge.js';
import { decodeQrFromImageFile, type QrDecodeResult } from '../lib/qrDecoder.js';
import { createLiveCase, uploadEvidenceFile, triggerLiveAnalysis } from '../lib/api.js';
import { getOrCreateAnonymousSession, isSupabaseClientConfigured } from '../lib/supabase.js';

interface QueuedEvidenceItem {
  id: string;
  file: File;
  qrResult: QrDecodeResult | null;
  status: 'pending' | 'uploading' | 'uploaded' | 'error';
  errorMessage?: string | undefined;
}

export function CheckPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form & Workflow States
  const [caseTitle, setCaseTitle] = useState('Urgent Police Verification Case');
  const [evidenceQueue, setEvidenceQueue] = useState<QueuedEvidenceItem[]>([]);
  const [currentStep, setCurrentStep] = useState<string>('');
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Pipeline State
  type PipelineState = 'idle' | 'creating_case' | 'uploading' | 'analyzing' | 'completed' | 'failed';
  const [pipelineState, setPipelineState] = useState<PipelineState>('idle');
  const [createdCaseId, setCreatedCaseId] = useState<string | null>(null);
  const [uploadedEvidenceIds, setUploadedEvidenceIds] = useState<Set<string>>(new Set());

  // Auth / Session State
  const [sessionStatus, setSessionStatus] = useState<
    'checking' | 'ready' | 'unconfigured' | 'error'
  >('checking');
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    async function initSession() {
      if (!isSupabaseClientConfigured()) {
        setSessionStatus('unconfigured');
        return;
      }

      const res = await getOrCreateAnonymousSession();
      if (res.error) {
        setSessionStatus('error');
        setGlobalError(`Authentication initialization: ${res.error}`);
      } else if (res.userId) {
        setUserId(res.userId);
        setSessionStatus('ready');
      }
    }

    void initSession();
  }, []);

  // Calculate queue statistics
  const totalBytes = evidenceQueue.reduce((sum, item) => sum + item.file.size, 0);
  const isCountExceeded = evidenceQueue.length > MAX_FILES_PER_CASE;
  const isTotalBytesExceeded = totalBytes > MAX_CASE_TOTAL_BYTES;
  const hasInvalidFiles = evidenceQueue.some((item) => item.file.size > MAX_FILE_BYTES);

  const isProcessing = ['creating_case', 'uploading', 'analyzing'].includes(pipelineState);

  const canAnalyze =
    sessionStatus === 'ready' &&
    userId !== null &&
    caseTitle.trim().length >= 3 &&
    evidenceQueue.length > 0 &&
    !isCountExceeded &&
    !isTotalBytesExceeded &&
    !hasInvalidFiles &&
    !isProcessing;

  // Handle file addition
  const handleFilesAdded = useCallback(async (files: FileList | File[]) => {
    if (createdCaseId) {
      setGlobalError('Cannot modify files after case creation has started.');
      return;
    }

    setGlobalError(null);
    const newItems: QueuedEvidenceItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file) continue;

      // Check MIME type
      const isAllowed = (AllowedMimeTypes as readonly string[]).includes(file.type);
      if (!isAllowed) {
        setGlobalError(`File "${file.name}" has unsupported type (${file.type || 'unknown'}).`);
        continue;
      }

      const itemId = crypto.randomUUID();
      let qrResult: QrDecodeResult | null = null;

      // Deterministic client-side QR decode if image
      if (file.type.startsWith('image/')) {
        qrResult = await decodeQrFromImageFile(file);
      }

      newItems.push({
        id: itemId,
        file,
        qrResult,
        status: 'pending',
      });
    }

    setEvidenceQueue((prev) => {
      const combined = [...prev, ...newItems];
      return combined.slice(0, MAX_FILES_PER_CASE + 2); // keep bounded
    });
  }, [createdCaseId]);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (createdCaseId) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void handleFilesAdded(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleRemoveItem = (id: string) => {
    if (createdCaseId) return;
    setEvidenceQueue((prev) => prev.filter((item) => item.id !== id));
  };

  // Submit and analyze workflow
  const handleSubmitAndAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAnalyze) return;

    setGlobalError(null);

    try {
      let activeCaseId = createdCaseId;

      // 1. Create Case
      if (!activeCaseId) {
        setPipelineState('creating_case');
        setCurrentStep('1. Creating persisted case record...');
        const createdCase = await createLiveCase(caseTitle.trim());
        activeCaseId = createdCase.id;
        setCreatedCaseId(activeCaseId);
      }

      // 2. Upload Evidence Items
      setPipelineState('uploading');
      setCurrentStep(`2. Ingesting and storing evidence items...`);
      for (let i = 0; i < evidenceQueue.length; i++) {
        const item = evidenceQueue[i];
        if (!item || uploadedEvidenceIds.has(item.id)) continue;
        
        setCurrentStep(`2. Ingesting (${i + 1}/${evidenceQueue.length}): ${item.file.name}...`);
        await uploadEvidenceFile(activeCaseId, item.file, item.qrResult?.rawPayload ?? null);
        
        setUploadedEvidenceIds((prev) => new Set(prev).add(item.id));
      }

      // 3. Trigger Gemini & Contradiction Analysis
      setPipelineState('analyzing');
      setCurrentStep(
        '3. Running multimodal Gemini extraction & deterministic contradiction engine...',
      );
      await triggerLiveAnalysis(activeCaseId);

      // 4. Redirect to Live Workspace
      setPipelineState('completed');
      setCurrentStep('4. Analysis complete. Launching Evidence OS workspace...');
      navigate(`/cases/${activeCaseId}`);
    } catch (err) {
      setPipelineState('failed');
      setCurrentStep('');
      setGlobalError(
        err instanceof Error
          ? err.message
          : 'Live case analysis failed. Check backend and AI configuration.',
      );
    }
  };

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 md:py-12">
        {/* Header Title */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="signal">Live Case Ingestion</Badge>
            {sessionStatus === 'ready' && (
              <span className="text-xs font-mono text-[var(--satark-ink-muted)] flex items-center gap-1">
                <Key className="w-3 h-3 text-[var(--satark-signal-orange)]" />
                Anon ID: {userId?.substring(0, 8)}...
              </span>
            )}
            {sessionStatus === 'unconfigured' && (
              <Badge variant="caution">Supabase Demo / Unconfigured</Badge>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-editorial font-bold text-[var(--satark-ink)] tracking-tight">
            Ingest Private Evidence &amp; Check Contradictions
          </h1>
          <p className="text-[var(--satark-ink-secondary)] mt-2 text-base max-w-2xl">
            Upload up to 4 real evidence artifacts (WhatsApp summons, audio threats, documents, or
            payment QRs). Satark extracts verified claims via Gemini and runs deterministic identity
            checks.
          </p>
        </div>

        {/* Session Status & Error Banners */}
        {sessionStatus === 'checking' && (
          <div className="mb-6 p-4 rounded-lg bg-[var(--satark-paper-muted)] border border-[var(--satark-border)] flex items-start gap-3">
            <Loader2 className="w-5 h-5 flex-shrink-0 animate-spin text-[var(--satark-ink-muted)] mt-0.5" />
            <div className="text-sm text-[var(--satark-ink-secondary)]">
              <strong className="font-semibold">Initializing Secure Session:</strong> Establishing anonymous authenticated connection...
            </div>
          </div>
        )}
        {sessionStatus === 'unconfigured' && (
          <div className="mb-6 p-4 rounded-lg bg-[var(--satark-danger-light)] border border-[var(--satark-danger-border)] text-[var(--satark-danger)] flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <strong className="font-semibold">Configuration Error:</strong> Supabase is not configured. Live analysis is disabled.
            </div>
          </div>
        )}
        {globalError && (
          <div className="mb-6 p-4 rounded-lg bg-[var(--satark-danger-light)] border border-[var(--satark-danger-border)] text-[var(--satark-danger)] flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <strong className="font-semibold">Analysis Ingestion Notice:</strong> {globalError}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmitAndAnalyze} className="space-y-6">
          {/* Case Information Card */}
          <PaperSurface className="p-6">
            <label className="block text-xs font-mono uppercase tracking-wider text-[var(--satark-ink-muted)] mb-2 font-semibold">
              Case Title / Incident Reference
            </label>
            <input
              type="text"
              required
              value={caseTitle}
              onChange={(e) => setCaseTitle(e.target.value)}
              disabled={isProcessing || createdCaseId !== null}
              placeholder="e.g. Telecom Verification & Digital Arrest Threat"
              className="w-full px-4 py-2.5 rounded-lg border border-[var(--satark-border)] bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--satark-signal-orange)] font-medium text-base"
            />
          </PaperSurface>

          {/* Evidence Dropzone */}
          <PaperSurface className="p-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-base font-semibold text-[var(--satark-ink)]">
                  Evidence Artifacts ({evidenceQueue.length}/{MAX_FILES_PER_CASE})
                </h2>
                <p className="text-xs text-[var(--satark-ink-muted)] mt-0.5">
                  Allowed: PNG, JPEG, WebP, PDF, Audio (WAV, MP3, OGG), Plain Text (UTF-8). Max 10MB
                  per file.
                </p>
              </div>
              <span
                className={`text-xs font-mono font-semibold ${
                  isTotalBytesExceeded
                    ? 'text-[var(--satark-danger)]'
                    : 'text-[var(--satark-ink-muted)]'
                }`}
              >
                {(totalBytes / (1024 * 1024)).toFixed(2)} MB / 25 MB
              </span>
            </div>

            {/* Drop Zone Box */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                isCountExceeded || isTotalBytesExceeded
                  ? 'border-red-400 bg-red-50/20'
                  : 'border-[var(--satark-border)] hover:border-[var(--satark-signal-orange)] hover:bg-[var(--satark-signal-orange-light)]/20'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".png,.jpg,.jpeg,.webp,.pdf,.wav,.mp3,.ogg,.txt,text/plain,image/png,image/jpeg,image/webp,application/pdf,audio/wav,audio/mpeg,audio/ogg"
                onChange={(e) => {
                  if (e.target.files) void handleFilesAdded(e.target.files);
                }}
                disabled={isProcessing || createdCaseId !== null}
                className="hidden"
              />
              <Upload className="w-8 h-8 text-[var(--satark-signal-orange)] mx-auto mb-3 opacity-80" />
              <p className="text-sm font-medium text-[var(--satark-ink)]">
                Click to browse files or drag and drop here
              </p>
              <p className="text-xs text-[var(--satark-ink-muted)] mt-1">
                Client-side QR reading runs instantly on selected images
              </p>
            </div>

            {/* Evidence List */}
            {evidenceQueue.length > 0 && (
              <div className="mt-6 space-y-3">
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
                          ? 'border-[var(--satark-verified-green)] bg-[var(--satark-paper-muted)] opacity-80' 
                          : 'border-[var(--satark-border)] bg-[var(--satark-paper-pure)]'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="p-2 rounded-md bg-[var(--satark-paper-muted)] border border-[var(--satark-border)] text-[var(--satark-signal-orange)] flex-shrink-0">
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
                            <span className="text-xs font-mono text-[var(--satark-ink-muted)]">
                              {(item.file.size / 1024).toFixed(1)} KB
                            </span>
                            <span className="text-xs font-mono text-[var(--satark-ink-muted)]">
                              {item.file.type || 'text/plain'}
                            </span>
                            {item.qrResult?.status === 'decoded' && (
                              <Badge variant="verified">
                                {item.qrResult.upiPayload?.pa
                                  ? `UPI: ${item.qrResult.upiPayload.pa}`
                                  : 'QR Payload Decoded'}
                              </Badge>
                            )}
                            {item.qrResult?.status === 'no_qr_found' && isImage && (
                              <span className="text-xs text-[var(--satark-ink-muted)] italic">
                                QR payload could not be decoded
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          disabled={isProcessing || createdCaseId !== null}
                          aria-label={`Remove ${item.file.name}`}
                          className="p-1.5 rounded text-[var(--satark-ink-muted)] hover:text-red-600 hover:bg-red-50 transition-colors"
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[var(--satark-border)]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[var(--satark-verified-green)]" />
              <p className="text-xs text-[var(--satark-ink-secondary)]">
                Files are stored privately in encrypted Supabase storage with strict user isolation.
              </p>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={!canAnalyze}
              className="w-full sm:w-auto px-8 py-3 flex items-center justify-center gap-2 text-base font-semibold"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span>{createdCaseId ? 'Retry Analysis' : 'Run Multimodal Analysis'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>

          {/* Processing Progress Status */}
          {isProcessing && (
            <div className="p-4 rounded-xl border border-[var(--satark-signal-orange-border)] bg-[var(--satark-signal-orange-light)] flex items-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-[var(--satark-signal-orange)] flex-shrink-0" />
              <div className="text-sm font-mono text-[var(--satark-ink)]">{currentStep}</div>
            </div>
          )}
        </form>
    </div>
  );
}
