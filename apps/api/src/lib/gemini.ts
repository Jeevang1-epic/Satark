import { GoogleGenAI, Type } from '@google/genai';
import crypto from 'crypto';
import {
  StructuredExtractedEvidence,
  StructuredExtractedEvidenceSchema,
  Finding,
  EvidenceModality,
} from '@satark/contracts';
import { env } from '../config/env.js';

export function isGeminiConfigured(): boolean {
  return Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim().length > 0);
}

export interface EvidencePayloadForGemini {
  id: string;
  modality: EvidenceModality;
  mimeType: string;
  buffer: Buffer;
  originalName: string;
  clientQrPayload?: string | null;
}

const EXTRACTION_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    claimedOrganizations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    claimedPersons: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    phoneNumbers: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    paymentAmounts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    deadlines: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    coercionLanguage: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    paymentBeneficiary: {
      type: Type.STRING,
      nullable: true,
    },
    upiVpa: {
      type: Type.STRING,
      nullable: true,
    },
    statedAuthority: {
      type: Type.STRING,
      nullable: true,
    },
    summary: {
      type: Type.STRING,
    },
    unknowns: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    artifactExcerpts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          evidenceId: { type: Type.STRING },
          excerpt: { type: Type.STRING },
        },
        required: ['evidenceId', 'excerpt'],
      },
    },
  },
  required: [
    'claimedOrganizations',
    'claimedPersons',
    'phoneNumbers',
    'paymentAmounts',
    'deadlines',
    'coercionLanguage',
    'summary',
    'unknowns',
    'artifactExcerpts',
  ],
};

function getCandidateModels(): string[] {
  const configured = env.GEMINI_MODEL?.trim();
  const defaults = ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
  const ordered = configured ? [configured, ...defaults] : defaults;
  return Array.from(new Set(ordered));
}

function isModelFallbackableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    msg.includes('404') ||
    msg.includes('not found') ||
    msg.includes('is not supported') ||
    msg.includes('deprecated') ||
    msg.includes('retired') ||
    msg.includes('429') ||
    msg.includes('503') ||
    msg.includes('504') ||
    msg.includes('408') ||
    msg.includes('quota') ||
    msg.includes('resource_exhausted') ||
    msg.includes('unavailable') ||
    msg.includes('overloaded') ||
    msg.includes('timeout') ||
    msg.includes('aborted')
  );
}

export async function runGeminiExtraction(
  evidenceList: EvidencePayloadForGemini[],
  caseId?: string,
): Promise<{ extracted: StructuredExtractedEvidence; rawFindings: Finding[]; modelName: string }> {
  if (!isGeminiConfigured()) {
    throw new Error('Gemini API is not configured. Missing GEMINI_API_KEY environment variable.');
  }

  const ai = new GoogleGenAI({
    apiKey: env.GEMINI_API_KEY!,
    httpOptions: {
      timeout: 10_000,
      retryOptions: {
        attempts: 1,
      },
    },
  });

  const systemInstruction = `You are the forensic extraction engine of Satark (Multimodal Fraud Evidence Intelligence OS).
Your task is to objectively extract factual assertions, entities, identities, payment requests, coercive language, and stated authorities directly from the provided evidence artifacts.

STRICT INSTRUCTIONS:
1. Extract ONLY facts directly supported by the evidence artifacts. Do not invent, hallucinate, or assume facts.
2. If an artifact contains a QR code or UPI payload, extract the payee name (paymentBeneficiary) and VPA (upiVpa).
3. For each evidence item, add an entry in artifactExcerpts with its exact evidenceId and a verbatim transcript or concise OCR text excerpt from that artifact.
4. Identify:
   - claimedOrganizations: e.g. "Delhi Police", "CBI", "Cyber Crime Branch", "National Security Services", "TRAI"
   - claimedPersons: e.g. "DSP Ramesh Sharma", "Officer Singh"
   - phoneNumbers: phone numbers contacting or demanding payment
   - paymentAmounts: explicit monetary sums demanded
   - deadlines: time constraints / urgency demanded (e.g. "within 15 minutes", "before 11:30 AM")
   - coercionLanguage: threats of arrest, digital arrest, asset freezing, secrecy/isolation demands
   - paymentBeneficiary: individual name or entity receiving payment (e.g. from UPI or bank details)
   - upiVpa: UPI Virtual Payment Address (e.g. "ravi.kumar1992@okicici")
   - statedAuthority: official basis claimed (e.g. "Section 41A Notice", "Supreme Court Security Deposit")
   - summary: Concise factual synthesis of what the collected evidence shows.
   - unknowns: Specific factual gaps, unverified claims, or missing verification proofs.

Return ONLY a valid JSON object matching the schema.`;

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

  for (const item of evidenceList) {
    parts.push({
      text: `\n--- EVIDENCE ITEM [ID: ${item.id}] [Modality: ${item.modality}] [Filename: ${item.originalName}] ---\n${
        item.clientQrPayload ? `Client-side Decoded QR Payload: ${item.clientQrPayload}\n` : ''
      }`,
    });

    if (item.modality === 'text') {
      parts.push({
        text: `Text Evidence Content:\n${item.buffer.toString('utf8')}`,
      });
    } else {
      parts.push({
        inlineData: {
          mimeType: item.mimeType,
          data: item.buffer.toString('base64'),
        },
      });
    }
  }

  parts.push({
    text: `\nAnalyze all the provided evidence items above and output the structured JSON analysis.`,
  });

  const candidateModels = getCandidateModels();
  let responseText: string | undefined;
  let winningModel = candidateModels[0]!;
  let lastError: unknown;

  for (const modelName of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [
          {
            role: 'user',
            parts,
          },
        ],
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: EXTRACTION_RESPONSE_SCHEMA,
          abortSignal: AbortSignal.timeout(10_000),
        },
      });

      if (response.text) {
        responseText = response.text;
        winningModel = modelName;
        break;
      }
      lastError = new Error(`Model ${modelName} returned an empty response.`);
    } catch (err) {
      lastError = err;
      if (!isModelFallbackableError(err)) {
        throw err;
      }
    }
  }

  if (!responseText) {
    throw lastError instanceof Error
      ? lastError
      : new Error('Gemini returned an empty response across candidate models.');
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(responseText);
  } catch (err) {
    throw new Error(
      `Failed to parse Gemini JSON output: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  const parseResult = StructuredExtractedEvidenceSchema.safeParse(parsedJson);
  if (!parseResult.success) {
    throw new Error(
      `Gemini output failed schema validation: ${JSON.stringify(parseResult.error.issues)}`,
    );
  }

  const extracted = parseResult.data;
  const now = new Date().toISOString();
  const effectiveCaseId = caseId || crypto.randomUUID();
  const rawFindings: Finding[] = [];

  if (extracted.claimedOrganizations.length > 0 || extracted.claimedPersons.length > 0) {
    const authoritySource =
      evidenceList.find(
        (e) => e.modality === 'text' || e.modality === 'pdf' || e.modality === 'image',
      ) || evidenceList[0];
    rawFindings.push({
      id: crypto.randomUUID(),
      caseId: effectiveCaseId,
      category: 'authority_claim',
      title: 'Claimed Official Authority',
      detail: `Communication claims authority from: ${extracted.claimedOrganizations.join(', ') || extracted.claimedPersons.join(', ')}.`,
      basis: 'ai',
      severity: 'high',
      sourceRefs: [
        {
          evidenceId: authoritySource?.id || crypto.randomUUID(),
          sourceType: authoritySource?.modality || 'image',
          fieldAnchor: 'claimedAgency',
          accessibleLabel: `Claimed Authority: ${extracted.claimedOrganizations[0] || extracted.claimedPersons[0] || 'Official Agency'}`,
          extractionMethod: 'ai',
          qualityLabel: 'verified',
        },
      ],
      createdAt: now,
    });
  }

  if (extracted.paymentBeneficiary || extracted.upiVpa || extracted.paymentAmounts.length > 0) {
    const paymentSource =
      evidenceList.find((e) => e.modality === 'qr' || e.clientQrPayload) || evidenceList[0];
    rawFindings.push({
      id: crypto.randomUUID(),
      caseId: effectiveCaseId,
      category: 'payment_demand',
      title: 'Demanded Payment Beneficiary',
      detail: `Payment requested for beneficiary: ${extracted.paymentBeneficiary || 'Unknown'} (VPA: ${
        extracted.upiVpa || 'None'
      })${extracted.paymentAmounts.length > 0 ? ` of amount ${extracted.paymentAmounts.join(', ')}` : ''}.`,
      basis: paymentSource?.clientQrPayload ? 'hybrid' : 'ai',
      severity: 'critical',
      sourceRefs: [
        {
          evidenceId: paymentSource?.id || crypto.randomUUID(),
          sourceType: paymentSource?.modality || 'qr',
          fieldAnchor: 'vpa',
          accessibleLabel: `Payment Beneficiary: ${extracted.paymentBeneficiary || 'Unlisted'}${extracted.upiVpa ? ` (${extracted.upiVpa})` : ''}`,
          extractionMethod: paymentSource?.clientQrPayload ? 'deterministic' : 'ai',
          qualityLabel: 'verified',
        },
      ],
      createdAt: now,
    });
  }

  if (extracted.coercionLanguage.length > 0) {
    const audioOrMsgSource =
      evidenceList.find((e) => e.modality === 'audio' || e.modality === 'text') || evidenceList[0];
    rawFindings.push({
      id: crypto.randomUUID(),
      caseId: effectiveCaseId,
      category: 'coercion',
      title: 'Coercive Urgency & Arrest Threats',
      detail: `Evidence exhibits coercive language: "${extracted.coercionLanguage.join('; ')}".`,
      basis: 'ai',
      severity: 'critical',
      sourceRefs: [
        {
          evidenceId: audioOrMsgSource?.id || crypto.randomUUID(),
          sourceType: audioOrMsgSource?.modality || 'audio',
          fieldAnchor: audioOrMsgSource?.modality === 'audio' ? 'audioCoercion' : 'deadline',
          accessibleLabel: 'Coercive Threat & Isolation Language',
          extractionMethod: 'ai',
          qualityLabel: 'high_confidence',
        },
      ],
      createdAt: now,
    });
  }

  return {
    extracted,
    rawFindings,
    modelName: winningModel,
  };
}
