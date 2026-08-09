import { Router, Request, Response } from 'express';
import crypto from 'crypto';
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
import { runGeminiExtraction } from '../../lib/gemini.js';
import { evaluateDeterministicContradictions } from '../../lib/contradictionEngine.js';

export const casesRouter = Router();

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
// POST /api/v1/cases/:caseId/evidence - Upload evidence file to private Storage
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
        geminiResult = await runGeminiExtraction(evidencePayloads);
      } catch (geminiErr) {
        const errMsg = geminiErr instanceof Error ? geminiErr.message : 'Gemini analysis failed';

        // Persist failed analysis record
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
      } catch (_) {}
      res.status(500).json(createErrorEnvelope('INTERNAL_ERROR', message));
    }
  },
);

// -----------------------------------------------------------------------------
// GET /api/v1/evidence/:evidenceId/access-url - Generate signed access URL for private evidence
// -----------------------------------------------------------------------------
casesRouter.get(
  '/evidence/:evidenceId/access-url',
  requireAuth,
  async (req: Request, res: Response): Promise<void> => {
    const { evidenceId } = req.params;
    const userId = req.user!.id;

    try {
      const supabase = getSupabaseAdminClient();

      const { data: evidenceRecord, error: evidenceError } = await supabase
        .from('evidence_items')
        .select('*')
        .eq('id', evidenceId)
        .eq('owner_id', userId)
        .single();

      if (evidenceError || !evidenceRecord || !evidenceRecord.storage_path) {
        res
          .status(404)
          .json(
            createErrorEnvelope(
              'NOT_FOUND',
              `Evidence item ${evidenceId} not found or permission denied.`,
            ),
          );
        return;
      }

      const expiresInSeconds = 900; // 15 minutes
      const { data: signedData, error: signError } = await supabase.storage
        .from('case-evidence')
        .createSignedUrl(evidenceRecord.storage_path, expiresInSeconds);

      if (signError || !signedData?.signedUrl) {
        res
          .status(500)
          .json(
            createErrorEnvelope(
              'STORAGE_ERROR',
              signError?.message || 'Failed to generate signed URL.',
            ),
          );
        return;
      }

      res.status(200).json(
        createSuccessEnvelope({
          evidenceId,
          signedUrl: signedData.signedUrl,
          expiresInSeconds,
        }),
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Signed URL generation failed';
      res.status(500).json(createErrorEnvelope('INTERNAL_ERROR', message));
    }
  },
);
