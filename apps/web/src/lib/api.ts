import type {
  ApiResponseEnvelope,
  ApiErrorEnvelope,
  HealthData,
  Case,
  EvidenceItem,
  Analysis,
} from '@satark/contracts';
import { getOrCreateAnonymousSession, getSupabaseClient } from './supabase.js';

const API_BASE = '/api/v1';

/**
 * Retrieves a guaranteed valid Supabase session token or throws a truthful error.
 */
async function getRequiredAuthSession(): Promise<{ accessToken: string; userId: string }> {
  const sessionResult = await getOrCreateAnonymousSession();
  if (sessionResult.error || !sessionResult.accessToken || !sessionResult.userId) {
    throw new Error(
      `Authentication required: ${sessionResult.error || 'Unable to establish an anonymous session.'}`,
    );
  }
  return {
    accessToken: sessionResult.accessToken,
    userId: sessionResult.userId,
  };
}

/**
 * Handles JSON parsing and API envelope extraction.
 */
async function handleResponse<T>(res: Response): Promise<T> {
  let json: ApiResponseEnvelope<T> | ApiErrorEnvelope | null = null;
  let text = '';
  try {
    text = await res.text();
    json = JSON.parse(text);
  } catch (_err) {
    if (!res.ok) {
      throw new Error(`Server returned HTTP ${res.status}: ${text.slice(0, 150)}`);
    }
    throw new Error('Failed to parse server response as JSON');
  }

  if (!res.ok) {
    const errorEnvelope = json as ApiErrorEnvelope;
    const errorMsg =
      errorEnvelope?.error?.message || `Request failed with HTTP status ${res.status}`;
    throw new Error(errorMsg);
  }

  return (json as ApiResponseEnvelope<T>).data;
}

/**
 * Central authenticated request handler.
 * Automatically attaches Bearer token, handles content types, and retries once on 401.
 */
export async function authenticatedFetch<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const { accessToken } = await getRequiredAuthSession();

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${accessToken}`);

  // Default to JSON if body is a string and Content-Type is not explicitly set
  if (options.body && typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res = await fetch(url, {
    ...options,
    headers,
  });

  // If unauthorized (e.g. token expired mid-session), attempt one token refresh and retry
  if (res.status === 401) {
    const client = getSupabaseClient();
    if (client) {
      const { data: refreshData, error: refreshError } = await client.auth.refreshSession();
      const newSession = refreshData.session;
      if (!refreshError && newSession?.access_token) {
        headers.set('Authorization', `Bearer ${newSession.access_token}`);
        res = await fetch(url, {
          ...options,
          headers,
        });
      }
    }
  }

  return handleResponse<T>(res);
}

// -----------------------------------------------------------------------------
// Public Typed API Endpoints
// -----------------------------------------------------------------------------

export async function fetchHealth(): Promise<HealthData> {
  const res = await fetch(`${API_BASE}/health`);
  return handleResponse<HealthData>(res);
}

export async function createLiveCase(title: string): Promise<Case> {
  return authenticatedFetch<Case>('/cases', {
    method: 'POST',
    body: JSON.stringify({ title }),
  });
}

export async function fetchLiveCase(caseId: string): Promise<{
  case: Case;
  evidenceItems: EvidenceItem[];
  analysis?: Analysis | undefined;
}> {
  return authenticatedFetch<{
    case: Case;
    evidenceItems: EvidenceItem[];
    analysis?: Analysis | undefined;
  }>(`/cases/${caseId}`);
}

export async function uploadEvidenceFile(
  caseId: string,
  file: File,
  clientQrPayload?: string | null,
): Promise<EvidenceItem> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase client is not configured. Cannot upload evidence.');
  }

  const { userId } = await getRequiredAuthSession();

  // Compute SHA-256 client-side
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const sha256 = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');

  const evidenceId = globalThis.crypto.randomUUID();
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const storagePath = `${userId}/${caseId}/${evidenceId}/${sanitizedName}`;

  const { error: uploadError } = await supabase.storage
    .from('case-evidence')
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Evidence upload failed: ${uploadError.message}`);
  }

  const payload = {
    evidenceId,
    originalName: file.name,
    mimeType: file.type,
    byteSize: file.size,
    sha256,
    storagePath,
    clientQrPayload: clientQrPayload || null,
  };

  return authenticatedFetch<EvidenceItem>(`/cases/${caseId}/evidence`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function triggerLiveAnalysis(caseId: string): Promise<Analysis> {
  return authenticatedFetch<Analysis>(`/cases/${caseId}/analyze`, {
    method: 'POST',
  });
}

export async function getEvidenceAccessUrl(evidenceId: string): Promise<{
  signedUrl: string;
  expiresInSeconds: number;
}> {
  return authenticatedFetch<{ signedUrl: string; expiresInSeconds: number }>(
    `/evidence/${evidenceId}/access-url`,
  );
}
