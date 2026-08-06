import { Router, Request, Response } from 'express';
import { createSuccessEnvelope, createErrorEnvelope } from '@satark/contracts';
import { requireAuth } from '../../middleware/auth.js';
import { getSupabaseAdminClient } from '../../config/supabase.js';

export const evidenceRouter = Router();

// -----------------------------------------------------------------------------
// GET /api/v1/evidence/:evidenceId/access-url - Generate signed access URL
// -----------------------------------------------------------------------------
evidenceRouter.get(
  '/:evidenceId/access-url',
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
