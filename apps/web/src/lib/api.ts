import type {
  ApiResponseEnvelope,
  ApiErrorEnvelope,
  HealthData,
  Case,
  EvidenceItem,
  Analysis,
  StructuredExtractedEvidence,
} from '@satark/contracts';
import { getOrCreateAnonymousSession, getSupabaseClient } from './supabase.js';

const API_BASE = '/api/v1';

export interface EphemeralAnalysisResponse {
  executionMode: 'ephemeral_gemini' | 'ephemeral_deterministic';
  case: Case;
  evidenceItems: EvidenceItem[];
  analysis: Analysis;
  extracted: StructuredExtractedEvidence;
  artifactExcerpts: Record<string, string>;
}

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
  } catch {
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

  const url = endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${accessToken}`);

  if (options.body && typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res = await fetch(url, {
    ...options,
    headers,
  });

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

/**
 * Zero-Retention Ephemeral Multimodal Analysis.
 * Sends artifacts directly to the stateless API route (never persisted in cloud DB/storage).
 */
export async function analyzeEphemeralCase(
  title: string,
  files: File[],
  qrPayloads: Array<string | null>,
): Promise<EphemeralAnalysisResponse> {
  const formData = new FormData();
  formData.append('title', title);
  formData.append('qrPayloads', JSON.stringify(qrPayloads));

  for (const file of files) {
    formData.append('files', file, file.name);
  }

  const res = await fetch(`${API_BASE}/cases/analyze-ephemeral`, {
    method: 'POST',
    body: formData,
    signal:
      typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal
        ? AbortSignal.timeout(28_000)
        : null,
  });

  return handleResponse<EphemeralAnalysisResponse>(res);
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
