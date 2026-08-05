import { z } from 'zod';

export const RedactionProfileSchema = z.object({
  maskPhone: z.boolean().default(true),
  maskUPI: z.boolean().default(true),
  maskAccount: z.boolean().default(true),
  maskNames: z.boolean().default(false),
});

export type RedactionProfile = z.infer<typeof RedactionProfileSchema>;

export const ReportSectionSchema = z.object({
  title: z.string(),
  summary: z.string(),
  body: z.string(),
});

export type ReportSection = z.infer<typeof ReportSectionSchema>;

export const ReportSchema = z.object({
  id: z.string().uuid(),
  caseId: z.string().uuid(),
  version: z.number().int().positive(),
  redactionProfile: RedactionProfileSchema,
  sections: z.array(ReportSectionSchema),
  createdAt: z.string().datetime(),
});

export type Report = z.infer<typeof ReportSchema>;
