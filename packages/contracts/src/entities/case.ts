import { z } from 'zod';

export const CaseStatusSchema = z.enum(['draft', 'analyzing', 'completed', 'failed']);
export type CaseStatus = z.infer<typeof CaseStatusSchema>;

export const CaseModeSchema = z.enum(['demo', 'live']);
export type CaseMode = z.infer<typeof CaseModeSchema>;

export const CaseSchema = z.object({
  id: z.string().uuid(),
  ownerId: z.string().uuid(),
  title: z.string().min(1),
  mode: CaseModeSchema,
  status: CaseStatusSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Case = z.infer<typeof CaseSchema>;
