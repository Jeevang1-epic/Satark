import { GoogleGenAI } from '@google/genai';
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

export async function runGeminiExtraction(
  evidenceList: EvidencePayloadForGemini[],
): Promise<{ extracted: StructuredExtractedEvidence; rawFindings: Finding[]; modelName: string }> {
  if (!isGeminiConfigured()) {
    throw new Error('Gemini API is not configured. Missing GEMINI_API_KEY environment variable.');
  }

  const modelName = env.GEMINI_MODEL || 'gemini-3.6-flash';
  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY! });

  const systemInstruction = `You are the forensic analysis engine of Satark (Multimodal Fraud Evidence Intelligence OS).
Your task is to objectively extract factual assertions, entities, identities, payment requests, coercive language, and stated authorities directly from the provided evidence artifacts.

STRICT INSTRUCTIONS:
1. Extract ONLY facts directly supported by the evidence artifacts. Do not invent, hallucinate, or assume facts.
2. If an artifact contains a QR code or UPI payload, note the payee name and VPA.
3. Identify:
   - claimedOrganizations: e.g. "Delhi Police", "CBI", "Cyber Crime Branch", "Telecom Regulatory Authority of India", etc.
   - claimedPersons: e.g. "DSP Ramesh Sharma", "Officer Singh", etc.
   - phoneNumbers: numbers contacting or demanding payment
   - paymentAmounts: explicit monetary sums demanded
   - deadlines: time constraints / urgency demanded (e.g. "within 15 minutes")
   - coercionLanguage: threats of arrest, digital arrest, asset freezing, secret verification
   - paymentBeneficiary: individual name or entity receiving payment (e.g. from UPI or bank details)
   - upiVpa: UPI Virtual Payment Address (e.g. "ravi.kumar1992@okicici")
   - statedAuthority: official basis claimed (e.g. "Section 144 Notice", "Supreme Court Security Deposit")
   - summary: Concise factual synthesis of what the collected evidence shows.
   - unknowns: Specific factual gaps, unverified claims, or missing verification proofs.

Return ONLY a valid JSON object matching the requested schema.`;

  // Prepare multimodal contents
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
      // Inline binary data for image, pdf, audio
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
    },
  });

  const responseText = response.text;
  if (!responseText) {
    throw new Error('Gemini returned an empty response.');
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
  const rawFindings: Finding[] = [];

  // 1. Claimed Organization Finding
  if (extracted.claimedOrganizations.length > 0 || extracted.claimedPersons.length > 0) {
    const authoritySource =
      evidenceList.find((e) => e.modality === 'text' || e.modality === 'image') || evidenceList[0];
    rawFindings.push({
      id: crypto.randomUUID(),
      caseId: authoritySource?.id || crypto.randomUUID(),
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
          accessibleLabel: 'Claimed Official Authority in Header',
          extractionMethod: 'ai',
          qualityLabel: 'verified',
        },
      ],
      createdAt: now,
    });
  }

  // 2. Payment Demand Finding
  if (extracted.paymentBeneficiary || extracted.upiVpa || extracted.paymentAmounts.length > 0) {
    const paymentSource =
      evidenceList.find((e) => e.modality === 'qr' || e.clientQrPayload) || evidenceList[0];
    rawFindings.push({
      id: crypto.randomUUID(),
      caseId: paymentSource?.id || crypto.randomUUID(),
      category: 'payment_demand',
      title: 'Demanded Payment Beneficiary',
      detail: `Payment requested for beneficiary: ${extracted.paymentBeneficiary || 'Unknown'} (VPA: ${
        extracted.upiVpa || 'None'
      })${extracted.paymentAmounts.length > 0 ? ` of amount ${extracted.paymentAmounts.join(', ')}` : ''}.`,
      basis: 'hybrid',
      severity: 'critical',
      sourceRefs: [
        {
          evidenceId: paymentSource?.id || crypto.randomUUID(),
          sourceType: paymentSource?.modality || 'qr',
          fieldAnchor: 'vpa',
          accessibleLabel: 'Payment Beneficiary VPA Anchor',
          extractionMethod: paymentSource?.clientQrPayload ? 'deterministic' : 'ai',
          qualityLabel: 'verified',
        },
      ],
      createdAt: now,
    });
  }

  // 3. Coercion Language Finding
  if (extracted.coercionLanguage.length > 0) {
    const audioOrMsgSource = evidenceList.find((e) => e.modality === 'audio') || evidenceList[0];
    rawFindings.push({
      id: crypto.randomUUID(),
      caseId: audioOrMsgSource?.id || crypto.randomUUID(),
      category: 'coercion',
      title: 'Coercive Urgency & Arrest Threats',
      detail: `Evidence exhibits coercive language: "${extracted.coercionLanguage.join('; ')}".`,
      basis: 'ai',
      severity: 'critical',
      sourceRefs: [
        {
          evidenceId: audioOrMsgSource?.id || crypto.randomUUID(),
          sourceType: audioOrMsgSource?.modality || 'audio',
          fieldAnchor: 'audioCoercion',
          accessibleLabel: 'Urgent Digital Arrest Threat in Voicenote',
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
    modelName,
  };
}
