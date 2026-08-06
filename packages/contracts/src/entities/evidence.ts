import { z } from 'zod';

export const EvidenceModalitySchema = z.enum(['image', 'pdf', 'audio', 'text', 'qr']);
export type EvidenceModality = z.infer<typeof EvidenceModalitySchema>;

export const EvidenceKindSchema = EvidenceModalitySchema;
export type EvidenceKind = EvidenceModality;

export const EvidenceStatusSchema = z.enum(['uploaded', 'processing', 'analyzed', 'failed']);
export type EvidenceStatus = z.infer<typeof EvidenceStatusSchema>;

export const AllowedMimeTypes = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
  'audio/wav',
  'audio/mpeg',
  'audio/ogg',
  'text/plain',
] as const;

export type AllowedMimeType = (typeof AllowedMimeTypes)[number];

export const MAX_FILES_PER_CASE = 4;
export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_CASE_TOTAL_BYTES = 25 * 1024 * 1024; // 25 MB

export const EvidenceItemSchema = z.object({
  id: z.string().uuid(),
  caseId: z.string().uuid(),
  ownerId: z.string().uuid().optional(),
  kind: EvidenceKindSchema,
  modality: EvidenceModalitySchema.optional(),
  originalName: z.string(),
  mimeType: z.string(),
  byteSize: z.number().int().nonnegative().optional(),
  sizeBytes: z.number().int().nonnegative().optional(),
  sha256: z.string(),
  storagePath: z.string().nullable().optional(),
  clientQrPayload: z.string().nullable().optional(),
  status: EvidenceStatusSchema.optional(),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.string().datetime(),
});

export type EvidenceItem = z.infer<typeof EvidenceItemSchema>;

export const RegisterEvidenceInputSchema = z.object({
  evidenceId: z.string().uuid(),
  originalName: z.string(),
  mimeType: z.string(),
  byteSize: z.number().int().nonnegative(),
  sha256: z.string(),
  storagePath: z.string(),
  clientQrPayload: z.string().nullable().optional(),
});
