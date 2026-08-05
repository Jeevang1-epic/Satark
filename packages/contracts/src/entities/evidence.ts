import { z } from 'zod';

export const EvidenceKindSchema = z.enum(['image', 'pdf', 'audio', 'text', 'qr']);
export type EvidenceKind = z.infer<typeof EvidenceKindSchema>;

export const EvidenceStatusSchema = z.enum(['uploaded', 'processing', 'analyzed', 'failed']);
export type EvidenceStatus = z.infer<typeof EvidenceStatusSchema>;

export const EvidenceItemSchema = z.object({
  id: z.string().uuid(),
  caseId: z.string().uuid(),
  kind: EvidenceKindSchema,
  originalName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number().int().nonnegative(),
  sha256: z.string(),
  storagePath: z.string(),
  status: EvidenceStatusSchema,
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.string().datetime(),
});

export type EvidenceItem = z.infer<typeof EvidenceItemSchema>;
