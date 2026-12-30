import type {
  Case,
  EvidenceItem,
  Analysis,
  StructuredExtractedEvidence,
} from '@satark/contracts';

export interface StoredEphemeralCase {
  executionMode: 'ephemeral_gemini' | 'ephemeral_deterministic' | 'local_deterministic';
  case: Case;
  evidenceItems: EvidenceItem[];
  analysis: Analysis;
  extracted?: StructuredExtractedEvidence | undefined;
  artifactExcerpts: Record<string, string>;
  /** Local object URLs for instant image/audio/PDF preview during the session */
  previewUrls: Record<string, string>;
}

const STORAGE_PREFIX = 'satark:ephemeral-case:';
const memoryStore = new Map<string, StoredEphemeralCase>();

export function saveEphemeralCase(record: StoredEphemeralCase): void {
  memoryStore.set(record.case.id, record);
  try {
    const serializable: StoredEphemeralCase = {
      ...record,
      // Object URLs are session-memory only; omit from sessionStorage JSON
      previewUrls: {},
    };
    sessionStorage.setItem(`${STORAGE_PREFIX}${record.case.id}`, JSON.stringify(serializable));
  } catch {
    // Ignore quota or storage restriction errors cleanly
  }
}

export function getEphemeralCase(caseId: string): StoredEphemeralCase | null {
  const fromMemory = memoryStore.get(caseId);
  if (fromMemory) return fromMemory;

  try {
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${caseId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredEphemeralCase;
    memoryStore.set(caseId, parsed);
    return parsed;
  } catch {
    return null;
  }
}
