import crypto from 'crypto';
import {
  StructuredExtractedEvidence,
  Finding,
  parseUpiUri,
} from '@satark/contracts';
import type { EvidencePayloadForGemini } from './gemini.js';

const AUTHORITY_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'National Security Services', regex: /national\s+security\s+services?/i },
  { label: 'Central Bureau of Investigation (CBI)', regex: /\b(cbi|central\s+bureau\s+of\s+investigation)\b/i },
  { label: 'Enforcement Directorate (ED)', regex: /\b(enforcement\s+directorate)\b/i },
  { label: 'Cyber Crime Cell / Police', regex: /\b(cyber\s*(?:crime|police|cell|investigation)|police\s+(?:department|headquarters|verification|station)|delhi\s+police|mumbai\s+police|crime\s+branch)\b/i },
  { label: 'TRAI / Telecom Regulatory Authority', regex: /\b(trai|telecom\s+regulatory\s+authority|department\s+of\s+telecommunications)\b/i },
  { label: 'Supreme Court / High Court', regex: /\b(supreme\s+court|high\s+court|magistrate\s+court)\b/i },
  { label: 'Narcotics Control Bureau (NCB)', regex: /\b(narcotics\s+control\s+bureau|\bncb\b)\b/i },
  { label: 'Customs / FedEx Clearance Authority', regex: /\b(indian\s+customs|customs\s+department|customs\s+seizure)\b/i },
  { label: 'Reserve Bank of India (RBI)', regex: /\b(reserve\s+bank\s+of\s+india|\brbi\b)\b/i },
  { label: 'Income Tax Department', regex: /\b(income\s+tax\s+department)\b/i },
];

const COERCION_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'Digital arrest threat', regex: /\bdigital\s+arrest\b/i },
  { label: 'Non-bailable warrant / custody threat', regex: /\b(non[-\s]?bailable|arrest\s+warrant|physical\s+(?:custody|dispatch|raid)|immediate\s+arrest)\b/i },
  { label: 'Secrecy / isolation mandate', regex: /\b(do\s+not\s+disconnect|don'?t\s+disconnect|inform(?:ing)?\s+any\s+family|strictly\s+prohibited|keep\s+secret|tell\s+no\s+one)\b/i },
  { label: 'Account freeze / asset seizure threat', regex: /\b(freeze\s+(?:your\s+)?(?:bank|account)|attachment\s+of\s+bank|seize\s+assets?)\b/i },
  { label: 'Statutory security bond / bail deposit demand', regex: /\b(security\s+bond|statutory\s+bail|verification\s+(?:fee|deposit|penalty)|clearance\s+deposit)\b/i },
];

const DEADLINE_REGEX =
  /\b(within\s+\d+\s*(?:minutes?|mins?|hours?|hrs?)|before\s+\d{1,2}:\d{2}\s*(?:am|pm)?|immediately|urgent(?:ly)?|final\s+warning|\d+\s*(?:minutes?|mins?)\s+(?:remaining|left))\b/gi;

const AMOUNT_REGEX = /(?:₹|rs\.?|inr)\s*([0-9][0-9,]*(?:\.\d{1,2})?)/gi;
const VPA_REGEX = /\b([a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,})\b/g;
const PHONE_REGEX = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g;
const OFFICER_REGEX = /\b((?:DSP|DCP|ACP|IPS|Inspector|Officer|Sub-Inspector)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/g;
const LEGAL_SECTION_REGEX = /\b(Section\s+\d+[A-Z]?(?:\s+CrPC|\s+IPC|\s+BNS)?)\b/gi;

/**
 * Pure deterministic forensic extractor (zero LLM calls).
 * Used truthfully when Gemini API is unconfigured or unavailable so live ingestion never fabricates results.
 */
export function runDeterministicFallbackExtraction(
  evidenceList: EvidencePayloadForGemini[],
  caseId: string,
  reason = 'Gemini API unavailable; ran deterministic text & UPI protocol extraction only.',
): { extracted: StructuredExtractedEvidence; rawFindings: Finding[]; modelName: string } {
  const claimedOrganizations = new Set<string>();
  const claimedPersons = new Set<string>();
  const phoneNumbers = new Set<string>();
  const paymentAmounts = new Set<string>();
  const deadlines = new Set<string>();
  const coercionLanguage = new Set<string>();
  const statedAuthorities = new Set<string>();
  const artifactExcerpts: Array<{ evidenceId: string; excerpt: string }> = [];

  let paymentBeneficiary: string | null = null;
  let upiVpa: string | null = null;

  const unknowns: string[] = [reason];
  let hasBinaryWithoutText = false;

  for (const item of evidenceList) {
    let textContent = '';

    if (item.modality === 'text' || item.mimeType === 'text/plain') {
      textContent = item.buffer.toString('utf8');
      artifactExcerpts.push({
        evidenceId: item.id,
        excerpt: textContent.slice(0, 2000),
      });
    } else if (item.clientQrPayload) {
      artifactExcerpts.push({
        evidenceId: item.id,
        excerpt: `Decoded QR Payload: ${item.clientQrPayload}`,
      });
    } else {
      hasBinaryWithoutText = true;
      artifactExcerpts.push({
        evidenceId: item.id,
        excerpt: `${item.originalName} (${item.mimeType}) — binary artifact requires multimodal AI to transcribe visual/audio contents.`,
      });
    }

    // Parse client-decoded QR / UPI URI
    if (item.clientQrPayload) {
      const parsed = parseUpiUri(item.clientQrPayload);
      if (parsed) {
        if (parsed.pa && !upiVpa) upiVpa = parsed.pa;
        if (parsed.pn && !paymentBeneficiary) paymentBeneficiary = parsed.pn;
        if (parsed.am) paymentAmounts.add(`INR ${parsed.am}`);
      }
    }

    // Inspect text + filename hints safely
    const combinedText = `${textContent}\n${item.clientQrPayload || ''}`;

    for (const pattern of AUTHORITY_PATTERNS) {
      if (pattern.regex.test(combinedText)) {
        claimedOrganizations.add(pattern.label);
      }
    }

    for (const pattern of COERCION_PATTERNS) {
      if (pattern.regex.test(combinedText)) {
        coercionLanguage.add(pattern.label);
      }
    }

    for (const m of combinedText.matchAll(DEADLINE_REGEX)) {
      if (m[0]) deadlines.add(m[0].trim());
    }

    for (const m of combinedText.matchAll(AMOUNT_REGEX)) {
      if (m[1]) paymentAmounts.add(`INR ${m[1]}`);
    }

    for (const m of combinedText.matchAll(VPA_REGEX)) {
      const candidate = m[1];
      if (candidate && !candidate.endsWith('.com') && !candidate.endsWith('.in') && !candidate.endsWith('.org')) {
        if (!upiVpa) upiVpa = candidate;
      }
    }

    for (const m of combinedText.matchAll(PHONE_REGEX)) {
      if (m[0]) phoneNumbers.add(m[0].trim());
    }

    for (const m of combinedText.matchAll(OFFICER_REGEX)) {
      if (m[1]) claimedPersons.add(m[1].trim());
    }

    for (const m of combinedText.matchAll(LEGAL_SECTION_REGEX)) {
      if (m[1]) statedAuthorities.add(m[1].trim());
    }
  }

  if (hasBinaryWithoutText) {
    unknowns.push(
      'Image, PDF, or audio binary contents could not be visually/audibly transcribed in deterministic-only mode.',
    );
  }

  const orgs = Array.from(claimedOrganizations);
  const persons = Array.from(claimedPersons);
  const amounts = Array.from(paymentAmounts);
  const deadlineArr = Array.from(deadlines);
  const coercionArr = Array.from(coercionLanguage);
  const phones = Array.from(phoneNumbers);
  const statedAuthority = Array.from(statedAuthorities)[0] ?? null;

  const summaryParts: string[] = [];
  if (orgs.length > 0) summaryParts.push(`Claimed authority references: ${orgs.join(', ')}.`);
  if (upiVpa || paymentBeneficiary) {
    summaryParts.push(
      `Payment destination extracted: ${paymentBeneficiary || 'Unlisted name'}${upiVpa ? ` (${upiVpa})` : ''}.`,
    );
  }
  if (coercionArr.length > 0) {
    summaryParts.push(`Coercive indicators detected: ${coercionArr.join(', ')}.`);
  }
  if (summaryParts.length === 0) {
    summaryParts.push(
      `Deterministic inspection completed across ${evidenceList.length} uploaded artifact(s) with no explicit authority/payment mismatch parsed from text or QR payloads.`,
    );
  }

  const extracted: StructuredExtractedEvidence = {
    claimedOrganizations: orgs,
    claimedPersons: persons,
    phoneNumbers: phones,
    paymentAmounts: amounts,
    deadlines: deadlineArr,
    coercionLanguage: coercionArr,
    paymentBeneficiary,
    upiVpa,
    statedAuthority,
    summary: summaryParts.join(' '),
    unknowns,
    artifactExcerpts,
  };

  const now = new Date().toISOString();
  const rawFindings: Finding[] = [];

  if (orgs.length > 0 || persons.length > 0) {
    const src =
      evidenceList.find((e) => e.modality === 'text' || e.modality === 'pdf' || e.modality === 'image') ||
      evidenceList[0];
    if (src) {
      rawFindings.push({
        id: crypto.randomUUID(),
        caseId,
        category: 'authority_claim',
        title: 'Claimed Official Authority',
        detail: `Text evidence claims authority from: ${orgs.join(', ') || persons.join(', ')}.`,
        basis: 'deterministic',
        severity: 'high',
        sourceRefs: [
          {
            evidenceId: src.id,
            sourceType: src.modality,
            fieldAnchor: 'claimedAgency',
            accessibleLabel: `Claimed Authority (${orgs[0] || persons[0]})`,
            extractionMethod: 'deterministic',
            qualityLabel: 'verified',
          },
        ],
        createdAt: now,
      });
    }
  }

  if (paymentBeneficiary || upiVpa || amounts.length > 0) {
    const src = evidenceList.find((e) => e.modality === 'qr' || e.clientQrPayload) || evidenceList[0];
    if (src) {
      rawFindings.push({
        id: crypto.randomUUID(),
        caseId,
        category: 'payment_demand',
        title: 'Demanded Payment Beneficiary',
        detail: `Payment destination: ${paymentBeneficiary || 'Unlisted Payee'}${upiVpa ? ` (VPA: ${upiVpa})` : ''}${amounts.length > 0 ? ` — Amount: ${amounts.join(', ')}` : ''}.`,
        basis: 'deterministic',
        severity: 'critical',
        sourceRefs: [
          {
            evidenceId: src.id,
            sourceType: src.modality,
            fieldAnchor: 'vpa',
            accessibleLabel: `UPI Beneficiary (${upiVpa || paymentBeneficiary || 'Extracted'})`,
            extractionMethod: 'deterministic',
            qualityLabel: 'verified',
          },
        ],
        createdAt: now,
      });
    }
  }

  if (coercionArr.length > 0) {
    const src =
      evidenceList.find((e) => e.modality === 'audio' || e.modality === 'text') || evidenceList[0];
    if (src) {
      rawFindings.push({
        id: crypto.randomUUID(),
        caseId,
        category: 'coercion',
        title: 'Coercive Urgency & Arrest Threats',
        detail: `Deterministic pattern scan detected: ${coercionArr.join('; ')}.`,
        basis: 'deterministic',
        severity: 'critical',
        sourceRefs: [
          {
            evidenceId: src.id,
            sourceType: src.modality,
            fieldAnchor: src.modality === 'audio' ? 'audioCoercion' : 'deadline',
            accessibleLabel: 'Coercive Threat / Urgency Language',
            extractionMethod: 'deterministic',
            qualityLabel: 'verified',
          },
        ],
        createdAt: now,
      });
    }
  }

  return {
    extracted,
    rawFindings,
    modelName: 'deterministic-local-only',
  };
}
