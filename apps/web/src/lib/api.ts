import type {
  ApiResponseEnvelope,
  ApiErrorEnvelope,
  HealthData,
  Case,
  EvidenceItem,
  Analysis,
} from '@satark/contracts';
import { getOrCreateAnonymousSession } from './supabase.js';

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
  const json = await res.json();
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
  const authHeaders = await getAuthHeader();
  const formData = new FormData();
  formData.append('file', file);
  if (clientQrPayload) {
    formData.append('clientQrPayload', clientQrPayload);
  }

  const res = await fetch(`${API_BASE}/cases/${caseId}/evidence`, {
    method: 'POST',
    headers: {
      ...authHeaders,
    },
    body: formData,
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
