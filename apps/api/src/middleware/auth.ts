import { Request, Response, NextFunction } from 'express';
import { createErrorEnvelope } from '@satark/contracts';
import { getSupabaseAdminClient, isSupabaseConfigured } from '../config/supabase.js';

export interface AuthenticatedUser {
  id: string;
  email?: string | undefined;
  isAnonymous?: boolean | undefined;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res
      .status(401)
      .json(
        createErrorEnvelope('UNAUTHORIZED', 'Missing or malformed Authorization bearer header.'),
      );
    return;
  }

  const token = authHeader.substring(7).trim();
  if (!token) {
    res
      .status(401)
      .json(createErrorEnvelope('UNAUTHORIZED', 'Authorization bearer token is empty.'));
    return;
  }

  if (!isSupabaseConfigured()) {
    res
      .status(503)
      .json(
        createErrorEnvelope(
          'SERVICE_UNAVAILABLE',
          'Authentication service is unconfigured. Missing Supabase credentials.',
        ),
      );
    return;
  }

  try {
    const supabase = getSupabaseAdminClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) {
      res
        .status(401)
        .json(
          createErrorEnvelope('UNAUTHORIZED', 'Invalid, revoked, or expired authentication token.'),
        );
      return;
    }

    req.user = {
      id: user.id,
      email: user.email ?? undefined,
      isAnonymous: user.is_anonymous ?? undefined,
    };

    next();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Authentication verification failed';
    res.status(401).json(createErrorEnvelope('UNAUTHORIZED', message));
  }
}
