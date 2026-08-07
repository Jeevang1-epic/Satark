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

async function getAuthHeader(): Promise<Record<string, string>> {
  const sessionResult = await getOrCreateAnonymousSession();
  if (sessionResult.accessToken) {
    return {
      Authorization: `Bearer ${sessionResult.accessToken}`,
    };
  }
  return {};
}

async function handleResponse<T>(res: Response): Promise<T> {
  let json;
  let text = '';
  try {
    text = await res.text();
    json = JSON.parse(text);
  } catch (err) {
    if (!res.ok) {
      throw new Error(`Request failed with HTTP status ${res.status}: ${text.slice(0, 100)}...`);
    }
    throw new Error('Failed to parse server response as JSON');
  }

  if (!res.ok) {
    const errorJson = json as ApiErrorEnvelope;
    const errorMsg = errorJson?.error?.message || `Request failed with HTTP status ${res.status}`;
    throw new Error(errorMsg);
  }
  return (json as ApiResponseEnvelope<T>).data;
}

export async function fetchHealth(): Promise<HealthData> {
  const res = await fetch(`${API_BASE}/health`);
  return handleResponse<HealthData>(res);
}

export async function createLiveCase(title: string): Promise<Case> {
  const authHeaders = await getAuthHeader();
  const res = await fetch(`${API_BASE}/cases`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
    },
    body: JSON.stringify({ title }),
  });

  return handleResponse<Case>(res);
}

export async function fetchLiveCase(caseId: string): Promise<{
  case: Case;
  evidenceItems: EvidenceItem[];
  analysis?: Analysis | undefined;
}> {
  const authHeaders = await getAuthHeader();
  const res = await fetch(`${API_BASE}/cases/${caseId}`, {
    headers: {
      ...authHeaders,
    },
  });

  return handleResponse<{
    case: Case;
    evidenceItems: EvidenceItem[];
    analysis?: Analysis | undefined;
  }>(res);
}

export async function uploadEvidenceFile(
  caseId: string,
  file: File,
  clientQrPayload?: string | null,
): Promise<EvidenceItem> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase client not configured');

  const authHeaders = await getAuthHeader();
  const sessionResult = await getOrCreateAnonymousSession();
  const userId = sessionResult.userId;
  if (!userId) throw new Error('Not authenticated');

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
    throw new Error(`Upload failed: ${uploadError.message}`);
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

  const res = await fetch(`${API_BASE}/cases/${caseId}/evidence`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
    },
    body: JSON.stringify(payload),
  });

  return handleResponse<EvidenceItem>(res);
}

export async function triggerLiveAnalysis(caseId: string): Promise<Analysis> {
  const authHeaders = await getAuthHeader();
  const res = await fetch(`${API_BASE}/cases/${caseId}/analyze`, {
    method: 'POST',
    headers: {
      ...authHeaders,
    },
  });

  return handleResponse<Analysis>(res);
}

export async function getEvidenceAccessUrl(evidenceId: string): Promise<{
  signedUrl: string;
  expiresInSeconds: number;
}> {
  const authHeaders = await getAuthHeader();
  const res = await fetch(`${API_BASE}/evidence/${evidenceId}/access-url`, {
    headers: {
      ...authHeaders,
    },
  });

  return handleResponse<{ signedUrl: string; expiresInSeconds: number }>(res);
}
