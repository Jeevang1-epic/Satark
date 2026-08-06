import { z } from 'zod';

export const CaseStatusSchema = z.enum(['draft', 'ready', 'analyzing', 'completed', 'failed']);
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

export const CreateCaseInputSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title cannot exceed 120 characters'),
});

export type CreateCaseInput = z.infer<typeof CreateCaseInputSchema>;
