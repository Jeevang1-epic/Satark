import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import multer from 'multer';
import {
  createSuccessEnvelope,
  createErrorEnvelope,
  CreateCaseInputSchema,
  RegisterEvidenceInputSchema,
  MAX_FILES_PER_CASE,
  MAX_FILE_BYTES,
  MAX_CASE_TOTAL_BYTES,
  EvidenceModality,
  EvidenceItem,
  AllowedMimeTypes,
  AllowedMimeType,
} from '@satark/contracts';
import { requireAuth } from '../../middleware/auth.js';
import { getSupabaseAdminClient } from '../../config/supabase.js';
import { isGeminiConfigured, runGeminiExtraction } from '../../lib/gemini.js';
import { runDeterministicFallbackExtraction } from '../../lib/deterministicExtractor.js';
import { evaluateDeterministicContradictions } from '../../lib/contradictionEngine.js';
import {
  validateFileSignature,
  calculateSha256,
  sanitizeFilename,
} from '../../lib/magicBytes.js';

export const casesRouter = Router();

const ephemeralUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: MAX_FILES_PER_CASE,
    fileSize: MAX_FILE_BYTES,
  },
});

/**
 * Maps MIME type to EvidenceModality.
 */
function getModalityFromMime(mimeType: string, isQr: boolean): EvidenceModality {
  if (isQr) return 'qr';
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType === 'application/pdf') return 'pdf';
  if (mimeType.startsWith('audio/')) return 'audio';
  return 'text';
}

// -----------------------------------------------------------------------------
// POST /api/v1/cases/analyze-ephemeral - Zero-retention live multimodal analysis
// No Supabase dependency; files stay strictly in request RAM and are never stored.
// -----------------------------------------------------------------------------
casesRouter.post(
  '/analyze-ephemeral',
  (req: Request, res: Response, next) => {
    ephemeralUpload.array('files', MAX_FILES_PER_CASE)(req, res, (err: unknown) => {
      if (err) {
        const message =
          err instanceof multer.MulterError
            ? err.code === 'LIMIT_FILE_SIZE'
              ? 'File size exceeds maximum allowed of 10MB.'
              : err.code === 'LIMIT_FILE_COUNT'
                ? `Maximum of ${MAX_FILES_PER_CASE} evidence files allowed per case.`
                : err.message
            : err instanceof Error
              ? err.message
              : 'File upload parsing failed.';
        res.status(400).json(createErrorEnvelope('VALIDATION_ERROR', message));
        return;
      }
      next();
    });
  },
  async (req: Request, res: Response): Promise<void> => {
    const rawTitle = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const title = rawTitle.length >= 3 ? rawTitle.slice(0, 120) : 'Zero-Retention Evidence Check';

    const uploadedFiles = (req.files as Express.Multer.File[] | undefined) || [];
    if (uploadedFiles.length === 0) {
      res
        .status(400)
        .json(
          createErrorEnvelope(
            'VALIDATION_ERROR',
            'Upload at least one evidence artifact to run analysis.',
          ),
        );
      return;
    }

    if (uploadedFiles.length > MAX_FILES_PER_CASE) {
      res
        .status(400)
        .json(
          createErrorEnvelope(
            'LIMIT_EXCEEDED',
            `Maximum of ${MAX_FILES_PER_CASE} evidence items allowed per case.`,
          ),
        );
      return;
    }

    const totalBytes = uploadedFiles.reduce((sum, f) => sum + f.size, 0);
    if (totalBytes > MAX_CASE_TOTAL_BYTES) {
      res
        .status(400)
        .json(
          createErrorEnvelope(
            'LIMIT_EXCEEDED',
            'Total case size limit exceeded (maximum 25MB total per case).',
          ),
        );
      return;
    }

    // Parse optional clientQrPayloads JSON array aligned with file order
    let clientQrPayloads: Array<string | null> = [];
    if (typeof req.body?.qrPayloads === 'string' && req.body.qrPayloads.trim().length > 0) {
      try {
        const parsed = JSON.parse(req.body.qrPayloads);
        if (Array.isArray(parsed)) {
          clientQrPayloads = parsed.map((v) => (typeof v === 'string' && v.trim() ? v.trim() : null));
        }
      } catch {
        // Ignore malformed optional metadata rather than crashing valid files
      }
    }

    const caseId = crypto.randomUUID();
    const ownerId = crypto.randomUUID();
    const now = new Date().toISOString();

    const evidenceItems: EvidenceItem[] = [];
    const evidencePayloads = [];

    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i]!;
      const declaredMime = file.mimetype || 'application/octet-stream';

      if (!AllowedMimeTypes.includes(declaredMime as AllowedMimeType)) {
        res
          .status(400)
          .json(
            createErrorEnvelope(
              'UNSUPPORTED_MEDIA_TYPE',
              `Unsupported file type (${declaredMime}) for "${file.originalname}".`,
            ),
          );
        return;
      }

      const sigCheck = validateFileSignature(file.buffer, declaredMime);
      if (!sigCheck.valid || !sigCheck.detectedMimeType) {
        res
          .status(400)
          .json(
            createErrorEnvelope(
              'VALIDATION_ERROR',
              `File "${file.originalname}" failed signature check: ${sigCheck.error || 'invalid format'}`,
            ),
          );
        return;
      }

      const qrPayload = clientQrPayloads[i] ?? null;
      const isQr = Boolean(qrPayload && qrPayload.length > 0);
      const modality = getModalityFromMime(sigCheck.detectedMimeType, isQr);
      const evidenceId = crypto.randomUUID();
      const sha256 = calculateSha256(file.buffer);
      const safeName = sanitizeFilename(file.originalname || `artifact_${i + 1}`);

      evidenceItems.push({
        id: evidenceId,
        caseId,
        ownerId,
        kind: modality,
        modality,
        originalName: safeName,
        mimeType: sigCheck.detectedMimeType,
        byteSize: file.size,
        sizeBytes: file.size,
        sha256,
        storagePath: null,
        clientQrPayload: qrPayload,
        status: 'analyzed',
        createdAt: now,
      });

      evidencePayloads.push({
        id: evidenceId,
        modality,
        mimeType: sigCheck.detectedMimeType,
        buffer: file.buffer,
        originalName: safeName,
        clientQrPayload: qrPayload,
      });
    }

    let executionMode: 'ephemeral_gemini' | 'ephemeral_deterministic' = 'ephemeral_gemini';
    let extractionResult;

    if (isGeminiConfigured()) {
      try {
        extractionResult = await runGeminiExtraction(evidencePayloads, caseId);
      } catch (geminiErr) {
        const errMsg = geminiErr instanceof Error ? geminiErr.message : 'Gemini call failed';
        executionMode = 'ephemeral_deterministic';
        extractionResult = runDeterministicFallbackExtraction(
          evidencePayloads,
          caseId,
          `Multimodal AI extraction unavailable (${errMsg.slice(0, 120)}); verified with deterministic text & UPI rules.`,
        );
      }
    } else {
      executionMode = 'ephemeral_deterministic';
      extractionResult = runDeterministicFallbackExtraction(
        evidencePayloads,
        caseId,
        'GEMINI_API_KEY not configured on server; ran deterministic text & UPI protocol extraction only.',
      );
    }

    const contradictions = evaluateDeterministicContradictions(
      extractionResult.extracted,
      evidenceItems,
    );

    // Build per-evidence excerpt lookup for UI viewers (text files always keep verbatim UTF-8)
    const excerptMap: Record<string, string> = {};
    for (const ex of extractionResult.extracted.artifactExcerpts || []) {
      if (ex.evidenceId && ex.excerpt) {
        excerptMap[ex.evidenceId] = ex.excerpt;
      }
    }
    for (const payload of evidencePayloads) {
      if (payload.modality === 'text') {
        excerptMap[payload.id] = payload.buffer.toString('utf8').slice(0, 4000);
      }
    }

    res.status(200).json(
      createSuccessEnvelope({
        executionMode,
        case: {
          id: caseId,
          ownerId,
          title,
          mode: 'live' as const,
          status: 'completed' as const,
          createdAt: now,
          updatedAt: now,
        },
        evidenceItems,
        analysis: {
          id: crypto.randomUUID(),
          caseId,
          ownerId,
          status: 'completed' as const,
          model: extractionResult.modelName,
          findings: extractionResult.rawFindings,
          contradictions,
          unknowns: extractionResult.extracted.unknowns,
          createdAt: now,
        },
        extracted: extractionResult.extracted,
        artifactExcerpts: excerptMap,
      }),
    );
  },
);

// -----------------------------------------------------------------------------
// POST /api/v1/cases - Create a new live case
// -----------------------------------------------------------------------------
casesRouter.post('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const parseResult = CreateCaseInputSchema.safeParse(req.body);
  if (!parseResult.success) {
    res
      .status(400)
      .json(
        createErrorEnvelope(
          'VALIDATION_ERROR',
          'Invalid case input data.',
          parseResult.error.format(),
        ),
      );
    return;
  }

  const userId = req.user!.id;
  const { title } = parseResult.data;

  try {
    const supabase = getSupabaseAdminClient();
    const caseId = crypto.randomUUID();
    const now = new Date().toISOString();

    const { data: newCase, error } = await supabase
      .from('cases')
      .insert({
        id: caseId,
        owner_id: userId,
        title,
        mode: 'live',
        status: 'draft',
        created_at: now,
        updated_at: now,
      })
      .select('*')
      .single();

    if (error || !newCase) {
      res
        .status(500)
        .json(
          createErrorEnvelope(
            'INTERNAL_ERROR',
            error?.message || 'Failed to create case in database.',
          ),
        );
      return;
    }

    res.status(201).json(
      createSuccessEnvelope({
        id: newCase.id,
        ownerId: newCase.owner_id,
        title: newCase.title,
        mode: newCase.mode,
        status: newCase.status,
        createdAt: newCase.created_at,
        updatedAt: newCase.updated_at,
      }),
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Case creation failed';
    res.status(500).json(createErrorEnvelope('INTERNAL_ERROR', message));
  }
});

// -----------------------------------------------------------------------------
// GET /api/v1/cases/:caseId - Fetch live case details, evidence items, and analysis
// -----------------------------------------------------------------------------
casesRouter.get('/:caseId', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const { caseId } = req.params;
  const userId = req.user!.id;

  try {
    const supabase = getSupabaseAdminClient();

    // 1. Fetch Case (verifying ownership)
    const { data: caseRecord, error: caseError } = await supabase
      .from('cases')
      .select('*')
      .eq('id', caseId)
      .eq('owner_id', userId)
      .single();

    if (caseError || !caseRecord) {
      res
        .status(404)
        .json(
          createErrorEnvelope(
            'NOT_FOUND',
            `Case ${caseId} not found or you do not have permission.`,
          ),
        );
      return;
    }

    // 2. Fetch Evidence Items
    const { data: evidenceRecords, error: evidenceError } = await supabase
      .from('evidence_items')
      .select('*')
      .eq('case_id', caseId)
      .eq('owner_id', userId)
      .order('created_at', { ascending: true });

    if (evidenceError) {
      res.status(500).json(createErrorEnvelope('INTERNAL_ERROR', evidenceError.message));
      return;
    }

    // 3. Fetch Latest Analysis
    const { data: analysisRecord, error: analysisError } = await supabase
      .from('analyses')
      .select('*')
      .eq('case_id', caseId)
      .eq('owner_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (analysisError) {
      res.status(500).json(createErrorEnvelope('INTERNAL_ERROR', analysisError.message));
      return;
    }

    const transformedCase = {
      id: caseRecord.id,
      ownerId: caseRecord.owner_id,
      title: caseRecord.title,
      mode: caseRecord.mode,
      status: caseRecord.status,
      createdAt: caseRecord.created_at,
      updatedAt: caseRecord.updated_at,
    };

    const transformedEvidence = (evidenceRecords || []).map((e) => ({
      id: e.id,
      caseId: e.case_id,
      ownerId: e.owner_id,
      kind: e.modality,
      modality: e.modality,
      originalName: e.original_name,
      mimeType: e.mime_type,
      byteSize: Number(e.byte_size),
      sha256: e.sha256,
      storagePath: e.storage_path,
      clientQrPayload: e.client_qr_payload,
      createdAt: e.created_at,
    }));

    const transformedAnalysis = analysisRecord
      ? {
          id: analysisRecord.id,
          caseId: analysisRecord.case_id,
          ownerId: analysisRecord.owner_id,
          status: analysisRecord.status,
          model: analysisRecord.model,
          findings: analysisRecord.findings || [],
          contradictions: analysisRecord.contradictions || [],
          unknowns: analysisRecord.unknowns || [],
          createdAt: analysisRecord.created_at,
        }
      : undefined;

    res.status(200).json(
      createSuccessEnvelope({
        case: transformedCase,
        evidenceItems: transformedEvidence,
        analysis: transformedAnalysis,
      }),
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve case';
    res.status(500).json(createErrorEnvelope('INTERNAL_ERROR', message));
  }
});

// -----------------------------------------------------------------------------
// POST /api/v1/cases/:caseId/evidence - Register evidence item metadata
// -----------------------------------------------------------------------------
casesRouter.post(
  '/:caseId/evidence',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    const { caseId } = req.params;
    const userId = req.user!.id;

    const parseResult = RegisterEvidenceInputSchema.safeParse(req.body);
    if (!parseResult.success) {
      res
        .status(400)
        .json(
          createErrorEnvelope(
            'VALIDATION_ERROR',
            'Invalid evidence metadata.',
            parseResult.error.format(),
          ),
        );
      return;
    }

    const { evidenceId, originalName, mimeType, byteSize, sha256, storagePath, clientQrPayload } =
      parseResult.data;

    try {
      const supabase = getSupabaseAdminClient();

      // 1. Verify Case Ownership
      const { data: caseRecord, error: caseError } = await supabase
        .from('cases')
        .select('*')
        .eq('id', caseId)
        .eq('owner_id', userId)
        .single();

      if (caseError || !caseRecord) {
        res
          .status(404)
          .json(createErrorEnvelope('NOT_FOUND', `Case ${caseId} not found or permission denied.`));
        return;
      }

      // 2. Check Existing Evidence Count and Total Byte Size
      const { data: existingEvidence, error: countError } = await supabase
        .from('evidence_items')
        .select('byte_size')
        .eq('case_id', caseId)
        .eq('owner_id', userId);

      if (countError) {
        res.status(500).json(createErrorEnvelope('INTERNAL_ERROR', countError.message));
        return;
      }

      if ((existingEvidence || []).length >= MAX_FILES_PER_CASE) {
        res
          .status(400)
          .json(
            createErrorEnvelope(
              'LIMIT_EXCEEDED',
              `Case limit reached: maximum of ${MAX_FILES_PER_CASE} evidence items allowed per case.`,
            ),
          );
        return;
      }

      const totalCurrentBytes = (existingEvidence || []).reduce(
        (sum, item) => sum + Number(item.byte_size),
        0,
      );

      if (totalCurrentBytes + byteSize > MAX_CASE_TOTAL_BYTES) {
        res
          .status(400)
          .json(
            createErrorEnvelope(
              'LIMIT_EXCEEDED',
              `Total case size limit exceeded (maximum 25MB total per case).`,
            ),
          );
        return;
      }

      if (byteSize > MAX_FILE_BYTES) {
        res
          .status(400)
          .json(
            createErrorEnvelope('LIMIT_EXCEEDED', `File size exceeds maximum allowed of 10MB.`),
          );
        return;
      }

      if (!AllowedMimeTypes.includes(mimeType as AllowedMimeType)) {
        res
          .status(400)
          .json(
            createErrorEnvelope('UNSUPPORTED_MEDIA_TYPE', `Unsupported file type: ${mimeType}`),
          );
        return;
      }

      // 3. Verify File Exists in Storage and Path Ownership
      const expectedPrefix = `${userId}/${caseId}/`;
      if (!storagePath.startsWith(expectedPrefix)) {
        res
          .status(400)
          .json(
            createErrorEnvelope(
              'VALIDATION_ERROR',
              `Invalid storage path. Must belong to the current user and case.`,
            ),
          );
        return;
      }

      const folderPath = `${userId}/${caseId}/${evidenceId}`;
      const pathParts = storagePath.split('/');
      const fileName = pathParts.slice(3).join('/');

      const { data: listData, error: listError } = await supabase.storage
        .from('case-evidence')
        .list(folderPath, { search: fileName });

      if (listError || !listData || listData.length === 0) {
        res
          .status(404)
          .json(
            createErrorEnvelope(
              'NOT_FOUND',
              `Evidence file not found in storage at path: ${storagePath}`,
            ),
          );
        return;
      }

      const fileMeta = listData.find((f) => f.name === fileName);
      if (!fileMeta) {
        res
          .status(404)
          .json(
            createErrorEnvelope(
              'NOT_FOUND',
              `Evidence file not found in storage at path: ${storagePath}`,
            ),
          );
        return;
      }

      const isQr = Boolean(clientQrPayload && clientQrPayload.length > 0);
      const modality = getModalityFromMime(mimeType, isQr);

      // 5. Persist Evidence Item Metadata
      const now = new Date().toISOString();
      const { data: evidenceRecord, error: insertError } = await supabase
        .from('evidence_items')
        .insert({
          id: evidenceId,
          case_id: caseId,
          owner_id: userId,
          modality,
          original_name: originalName,
          mime_type: mimeType,
          byte_size: byteSize,
          storage_path: storagePath,
          sha256,
          client_qr_payload: clientQrPayload,
          created_at: now,
        })
        .select('*')
        .single();

      if (insertError || !evidenceRecord) {
        res
          .status(500)
          .json(
            createErrorEnvelope(
              'INTERNAL_ERROR',
              insertError?.message || 'Failed to record evidence item metadata.',
            ),
          );
        return;
      }

      // 6. Update Case Status to 'ready' if draft
      if (caseRecord.status === 'draft') {
        await supabase.from('cases').update({ status: 'ready', updated_at: now }).eq('id', caseId);
      }

      res.status(201).json(
        createSuccessEnvelope({
          id: evidenceRecord.id,
          caseId: evidenceRecord.case_id,
          ownerId: evidenceRecord.owner_id,
          kind: evidenceRecord.modality,
          modality: evidenceRecord.modality,
          originalName: evidenceRecord.original_name,
          mimeType: evidenceRecord.mime_type,
          byteSize: Number(evidenceRecord.byte_size),
          sha256: evidenceRecord.sha256,
          storagePath: evidenceRecord.storage_path,
          clientQrPayload: evidenceRecord.client_qr_payload,
          createdAt: evidenceRecord.created_at,
        }),
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Evidence upload failed';
      res.status(500).json(createErrorEnvelope('INTERNAL_ERROR', message));
    }
  },
);

// -----------------------------------------------------------------------------
// POST /api/v1/cases/:caseId/analyze - Perform real multimodal Gemini & deterministic analysis
// -----------------------------------------------------------------------------
casesRouter.post(
  '/:caseId/analyze',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    const { caseId } = req.params;
    const userId = req.user!.id;

    try {
      const supabase = getSupabaseAdminClient();

      // 1. Verify Case Ownership
      const { data: caseRecord, error: caseError } = await supabase
        .from('cases')
        .select('*')
        .eq('id', caseId)
        .eq('owner_id', userId)
        .single();

      if (caseError || !caseRecord) {
        res
          .status(404)
          .json(createErrorEnvelope('NOT_FOUND', `Case ${caseId} not found or permission denied.`));
        return;
      }

      // 2. Fetch Evidence Items
      const { data: evidenceRecords, error: evidenceError } = await supabase
        .from('evidence_items')
        .select('*')
        .eq('case_id', caseId)
        .eq('owner_id', userId);

      if (evidenceError || !evidenceRecords || evidenceRecords.length === 0) {
        res
          .status(400)
          .json(
            createErrorEnvelope(
              'VALIDATION_ERROR',
              'Cannot analyze a case with no uploaded evidence items.',
            ),
          );
        return;
      }

      // 3. Mark Case as 'analyzing'
      await supabase
        .from('cases')
        .update({ status: 'analyzing', updated_at: new Date().toISOString() })
        .eq('id', caseId);

      // 4. Download Evidence Files from Storage
      const evidencePayloads = [];
      for (const item of evidenceRecords) {
        if (!item.storage_path) continue;

        const { data: fileData, error: downloadError } = await supabase.storage
          .from('case-evidence')
          .download(item.storage_path);

        if (downloadError || !fileData) {
          throw new Error(
            `Failed to download evidence file ${item.original_name}: ${downloadError?.message}`,
          );
        }

        const buffer = Buffer.from(await fileData.arrayBuffer());
        evidencePayloads.push({
          id: item.id,
          modality: item.modality as EvidenceModality,
          mimeType: item.mime_type,
          buffer,
          originalName: item.original_name,
          clientQrPayload: item.client_qr_payload,
        });
      }

      // 5. Run Gemini Multimodal Extraction
      let geminiResult;
      try {
        geminiResult = await runGeminiExtraction(evidencePayloads, caseId);
      } catch (geminiErr) {
        const errMsg = geminiErr instanceof Error ? geminiErr.message : 'Gemini analysis failed';

        const failedAnalysisId = crypto.randomUUID();
        const now = new Date().toISOString();

        await supabase.from('analyses').insert({
          id: failedAnalysisId,
          case_id: caseId,
          owner_id: userId,
          status: 'failed',
          model: null,
          findings: [],
          contradictions: [],
          unknowns: [errMsg],
          created_at: now,
        });

        await supabase
          .from('cases')
          .update({ status: 'failed', updated_at: now })
          .eq('id', caseId);

        res
          .status(500)
          .json(createErrorEnvelope('ANALYSIS_FAILED', `Multimodal analysis failed: ${errMsg}`));
        return;
      }

      // 6. Run Deterministic Contradiction Engine
      const typedEvidenceItems: EvidenceItem[] = evidenceRecords.map((e) => ({
        id: e.id,
        caseId: e.case_id,
        ownerId: e.owner_id,
        kind: e.modality as EvidenceModality,
        modality: e.modality as EvidenceModality,
        originalName: e.original_name,
        mimeType: e.mime_type,
        byteSize: Number(e.byte_size),
        sha256: e.sha256,
        storagePath: e.storage_path,
        clientQrPayload: e.client_qr_payload,
        createdAt: e.created_at,
      }));

      const contradictions = evaluateDeterministicContradictions(
        geminiResult.extracted,
        typedEvidenceItems,
      );

      // 7. Persist Completed Analysis Record
      const analysisId = crypto.randomUUID();
      const now = new Date().toISOString();

      const { data: analysisRecord, error: analysisInsertError } = await supabase
        .from('analyses')
        .insert({
          id: analysisId,
          case_id: caseId,
          owner_id: userId,
          status: 'completed',
          model: geminiResult.modelName,
          findings: geminiResult.rawFindings,
          contradictions,
          unknowns: geminiResult.extracted.unknowns,
          created_at: now,
        })
        .select('*')
        .single();

      if (analysisInsertError || !analysisRecord) {
        throw new Error(`Failed to persist analysis record: ${analysisInsertError?.message}`);
      }

      // 8. Update Case Status to 'completed'
      await supabase
        .from('cases')
        .update({ status: 'completed', updated_at: now })
        .eq('id', caseId);

      res.status(200).json(
        createSuccessEnvelope({
          id: analysisRecord.id,
          caseId: analysisRecord.case_id,
          ownerId: analysisRecord.owner_id,
          status: analysisRecord.status,
          model: analysisRecord.model,
          findings: analysisRecord.findings,
          contradictions: analysisRecord.contradictions,
          unknowns: analysisRecord.unknowns,
          createdAt: analysisRecord.created_at,
        }),
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Analysis failed';
      try {
        const supabase = getSupabaseAdminClient();
        await supabase
          .from('cases')
          .update({ status: 'failed', updated_at: new Date().toISOString() })
          .eq('id', caseId);
      } catch {
        // ignore status rollback error
      }
      res.status(500).json(createErrorEnvelope('INTERNAL_ERROR', message));
    }
  },
);
