import { z } from 'zod';

export const ExtractionMethodSchema = z.enum(['deterministic', 'ai']);
export type ExtractionMethod = z.infer<typeof ExtractionMethodSchema>;

export const QualityLabelSchema = z.enum(['verified', 'high_confidence', 'unverified']);
export type QualityLabel = z.infer<typeof QualityLabelSchema>;

export const BoundingBoxSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
});

export type BoundingBox = z.infer<typeof BoundingBoxSchema>;

export const TextRangeSchema = z.object({
  start: z.number().int().nonnegative(),
  end: z.number().int().nonnegative(),
  text: z.string(),
});

export type TextRange = z.infer<typeof TextRangeSchema>;

export const EvidenceFieldAnchorSchema = z.enum([
  'claimedAgency',
  'amount',
  'deadline',
  'audioCoercion',
  'noticeHeader',
  'custodyOrder',
  'sealStatus',
  'beneficiaryName',
  'vpa',
  'paymentAmount',
]);

export type EvidenceFieldAnchor = z.infer<typeof EvidenceFieldAnchorSchema>;

export const SourceRefSchema = z.object({
  evidenceId: z.string().uuid(),
  sourceType: z.enum(['image', 'audio', 'pdf', 'text', 'qr']),
  fieldAnchor: EvidenceFieldAnchorSchema.optional(),
  accessibleLabel: z.string().optional(),
  pageOrTimestamp: z.string().optional(),
  boundingBox: BoundingBoxSchema.optional(),
  textRange: TextRangeSchema.optional(),
  extractionMethod: ExtractionMethodSchema,
  qualityLabel: QualityLabelSchema,
});

export type SourceRef = z.infer<typeof SourceRefSchema>;

export const FindingBasisSchema = z.enum(['deterministic', 'ai', 'hybrid']);
export type FindingBasis = z.infer<typeof FindingBasisSchema>;

export const FindingSeveritySchema = z.enum(['low', 'medium', 'high', 'critical']);
export type FindingSeverity = z.infer<typeof FindingSeveritySchema>;

export const FindingSchema = z.object({
  id: z.string().uuid(),
  caseId: z.string().uuid(),
  category: z.string(),
  title: z.string(),
  detail: z.string(),
  basis: FindingBasisSchema,
  severity: FindingSeveritySchema,
  sourceRefs: z.array(SourceRefSchema),
  createdAt: z.string().datetime(),
});

export type Finding = z.infer<typeof FindingSchema>;
