import { z } from 'zod';

export const ApiResponseMetaSchema = z.object({
  requestId: z.string(),
  timestamp: z.string().datetime(),
});

export type ApiResponseMeta = z.infer<typeof ApiResponseMetaSchema>;

export const createApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    data: dataSchema,
    meta: ApiResponseMetaSchema,
  });

export interface ApiResponseEnvelope<T> {
  data: T;
  meta: ApiResponseMeta;
}

export function createSuccessEnvelope<T>(
  data: T,
  requestId = 'req_' + globalThis.crypto.randomUUID(),
): ApiResponseEnvelope<T> {
  return {
    data,
    meta: {
      requestId,
      timestamp: new Date().toISOString(),
    },
  };
}
