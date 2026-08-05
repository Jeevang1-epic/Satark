import type { ApiResponseEnvelope, HealthData } from '@satark/contracts';

const API_BASE = '/api/v1';

export async function fetchHealth(): Promise<HealthData> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) {
    throw new Error(`API health check failed with HTTP ${res.status}`);
  }
  const json: ApiResponseEnvelope<HealthData> = await res.json();
  return json.data;
}
