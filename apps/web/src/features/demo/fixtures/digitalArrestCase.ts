import { Case, EvidenceItem, Finding, Contradiction, Assessment, Report } from '@satark/contracts';

export interface RichEvidenceItem extends EvidenceItem {
  title: string;
  subtitle: string;
  sourceLabel: string;
  previewUrl?: string | undefined;
  details: {
    sender?: string | undefined;
    claimedAgency?: string | undefined;
    urgencyLevel?: ('high' | 'critical') | undefined;
    audioDuration?: string | undefined;
    audioTranscript?: string | undefined;
    decodedUpiUri?: string | undefined;
    vpa?: string | undefined;
    payeeName?: string | undefined;
    amount?: string | undefined;
    note?: string | undefined;
    documentPages?: number | undefined;
    documentText?: string | undefined;
    sealStatus?: string | undefined;
  };
}

export interface DemoFixtureData {
  caseRecord: Case;
  evidenceItems: RichEvidenceItem[];
  findings: Finding[];
  contradictions: Contradiction[];
  assessment: Assessment;
  report: Report;
  safeActions: Array<{
    id: string;
    priority: 'immediate' | 'advisory' | 'reporting';
    title: string;
    instruction: string;
    link?: string;
    linkLabel?: string;
  }>;
}

const CASE_ID = 'e2a87401-2187-4d92-9cb8-b0a349c81120';
const OWNER_ID = '00000000-0000-0000-0000-000000000001';
const EV_WHATSAPP_ID = 'e2a87401-2187-4d92-9cb8-b0a349c81121';
const EV_AUDIO_ID = 'e2a87401-2187-4d92-9cb8-b0a349c81122';
const EV_DOCUMENT_ID = 'e2a87401-2187-4d92-9cb8-b0a349c81123';
const EV_QR_ID = 'e2a87401-2187-4d92-9cb8-b0a349c81124';

const CREATED_AT = '2026-08-05T10:42:00.000Z';
const UPDATED_AT = '2026-08-05T10:45:00.000Z';

export const DIGITAL_ARREST_DEMO_FIXTURE: DemoFixtureData = {
  caseRecord: {
    id: CASE_ID,
    ownerId: OWNER_ID,
    title: 'Digital Arrest & Immediate Bail Demand',
    mode: 'demo',
    status: 'completed',
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT,
  },

  evidenceItems: [
    {
      id: EV_WHATSAPP_ID,
      caseId: CASE_ID,
      kind: 'text',
      originalName: 'WhatsApp_Emergency_Notice.txt',
      mimeType: 'text/plain',
      sizeBytes: 420,
      sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      storagePath: 'demo/fixtures/whatsapp_notice.txt',
      status: 'analyzed',
      createdAt: CREATED_AT,
      title: 'WhatsApp Urgent Summons',
      subtitle: 'From: +91 98110 99482',
      sourceLabel: 'Instant Message',
      details: {
        sender: '+91 98110 99482',
        claimedAgency: 'National Security Services & Central Cyber Investigation Cell',
        amount: '18,500 · Before 11:30 AM',
        urgencyLevel: 'critical',
        documentText:
          'FINAL WARNING: Case Ref #ND-4892/2026. A Non-Bailable Arrest Warrant has been registered against your Aadhaar/PAN for financial irregularities. You are under immediate Digital Arrest. Settle verification security bond of INR 18,500 before 11:30 AM to initiate clearance, otherwise physical dispatch team will arrive.',
      },
    },
    {
      id: EV_AUDIO_ID,
      caseId: CASE_ID,
      kind: 'audio',
      originalName: 'DSP_Sharma_Urgent_Instructions.mp3',
      mimeType: 'audio/mpeg',
      sizeBytes: 684200,
      sha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
      storagePath: 'demo/fixtures/dsp_sharma_voicenote.mp3',
      status: 'analyzed',
      createdAt: CREATED_AT,
      title: 'Urgent Voice Note (DSP Sharma)',
      subtitle: 'Duration: 0:42 sec',
      sourceLabel: 'Voicemail / Audio Note',
      details: {
        sender: 'DSP Sharma (Claimed Officer)',
        audioDuration: '0:42',
        urgencyLevel: 'critical',
        audioTranscript:
          'Listen carefully. I am DSP Sharma from National Security Services Cyber Investigation Cell. Your telecom identifier was traced in illegal financial transactions. You are strictly prohibited from disconnecting this call or informing any family member or local police. You must clear the security bond of eighteen thousand five hundred rupees immediately on the government payment QR sent to your chat. If you disconnect, local patrol units will arrive in thirty minutes.',
      },
    },
    {
      id: EV_DOCUMENT_ID,
      caseId: CASE_ID,
      kind: 'pdf',
      originalName: 'Notice_Of_Attachment_Section41A.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 1240000,
      sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
      storagePath: 'demo/fixtures/notice_of_attachment.pdf',
      status: 'analyzed',
      createdAt: CREATED_AT,
      title: 'Notice of Digital Custody.pdf',
      subtitle: 'Section 41A CrPC Order',
      sourceLabel: 'Legal Document',
      details: {
        claimedAgency: 'National Security Services',
        documentPages: 1,
        sealStatus: 'Unverified / Embellished Graphic',
        documentText:
          'OFFICIAL SUMMONS — CENTRAL CYBER CELL. Section 41A Code of Criminal Procedure Notice. Attachment of bank accounts pending immediate clearance deposit of Rs. 18,500/-. Failure to comply before deadline warrants immediate physical custody.',
      },
    },
    {
      id: EV_QR_ID,
      caseId: CASE_ID,
      kind: 'qr',
      originalName: 'Payment_Demand_QR.png',
      mimeType: 'image/png',
      sizeBytes: 84200,
      sha256: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
      storagePath: 'demo/fixtures/payment_qr.png',
      status: 'analyzed',
      createdAt: CREATED_AT,
      title: 'Decoded Payment QR Target',
      subtitle: 'UPI: ravi.kumar1992@okicici',
      sourceLabel: 'Payment Destination',
      details: {
        decodedUpiUri:
          'upi://pay?pa=ravi.kumar1992@okicici&pn=Ravi%20Kumar&am=18500.00&cu=INR&tn=Verification%20Fee%20ND4892',
        vpa: 'ravi.kumar1992@okicici',
        payeeName: 'Ravi Kumar',
        amount: '18500.00',
        note: 'Verification Fee ND4892',
      },
    },
  ],

  findings: [
    {
      id: 'f0000000-0000-4000-8000-000000000001',
      caseId: CASE_ID,
      category: 'Authority Claim',
      title: 'Sender claims to be National Security Services & Central Cyber Cell',
      detail:
        'The sender claims high-level national cyber law enforcement jurisdiction across WhatsApp and simulated notice.',
      basis: 'deterministic',
      severity: 'high',
      sourceRefs: [
        {
          evidenceId: EV_WHATSAPP_ID,
          sourceType: 'text',
          fieldAnchor: 'claimedAgency',
          accessibleLabel: 'Claimed Agency Header in WhatsApp Message',
          extractionMethod: 'deterministic',
          qualityLabel: 'verified',
        },
      ],
      createdAt: CREATED_AT,
    },
    {
      id: 'f0000000-0000-4000-8000-000000000002',
      caseId: CASE_ID,
      category: 'Coercion & Secrecy',
      title: 'Strict secrecy and 30-minute immediate arrest threat',
      detail:
        'Voice audio demands victim not disconnect call or consult family, asserting fake "Digital Arrest" protocol.',
      basis: 'ai',
      severity: 'critical',
      sourceRefs: [
        {
          evidenceId: EV_AUDIO_ID,
          sourceType: 'audio',
          fieldAnchor: 'audioCoercion',
          accessibleLabel: 'Arrest Threat & Isolation Order in Voicenote',
          extractionMethod: 'ai',
          qualityLabel: 'verified',
          pageOrTimestamp: '0:18',
        },
      ],
      createdAt: CREATED_AT,
    },
    {
      id: 'f0000000-0000-4000-8000-000000000003',
      caseId: CASE_ID,
      category: 'Financial Route',
      title: 'Payment destination is a personal savings UPI handle',
      detail:
        'Decoded UPI destination resolves to ravi.kumar1992@okicici with payee name Ravi Kumar, not an institutional treasury.',
      basis: 'deterministic',
      severity: 'critical',
      sourceRefs: [
        {
          evidenceId: EV_QR_ID,
          sourceType: 'qr',
          fieldAnchor: 'beneficiaryName',
          accessibleLabel: 'Beneficiary Name & VPA in Decoded QR Payload',
          extractionMethod: 'deterministic',
          qualityLabel: 'verified',
        },
      ],
      createdAt: CREATED_AT,
    },
  ],

  contradictions: [
    {
      id: 'c0000000-0000-4000-8000-000000000001',
      caseId: CASE_ID,
      ruleCode: 'CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH',
      explanation:
        'The sender claims to represent the government agency "National Security Services", but the decoded payment QR routes funds directly to personal individual UPI account "ravi.kumar1992@okicici" (registered to Ravi Kumar). Legitimate government and law enforcement entities never collect penalties or bonds via personal UPI handles.',
      severity: 'critical',
      leftRef: {
        evidenceId: EV_WHATSAPP_ID,
        sourceType: 'text',
        fieldAnchor: 'claimedAgency',
        accessibleLabel: 'Claimed Agency Header in WhatsApp Chat',
        extractionMethod: 'deterministic',
        qualityLabel: 'verified',
      },
      rightRef: {
        evidenceId: EV_QR_ID,
        sourceType: 'qr',
        fieldAnchor: 'beneficiaryName',
        accessibleLabel: 'Extracted Individual UPI Beneficiary in Payment QR',
        extractionMethod: 'deterministic',
        qualityLabel: 'verified',
      },
      createdAt: CREATED_AT,
    },
    {
      id: 'c0000000-0000-4000-8000-000000000002',
      caseId: CASE_ID,
      ruleCode: 'PAYMENT_DEADLINE_COERCION',
      explanation:
        'Arbitrary tight deadline (11:30 AM) coupled with threats of physical raid within 30 minutes in audio note. Legitimate legal proceedings follow documented written notices with formal appearance timelines, not WhatsApp timers.',
      severity: 'high',
      leftRef: {
        evidenceId: EV_WHATSAPP_ID,
        sourceType: 'text',
        fieldAnchor: 'deadline',
        accessibleLabel: 'Urgent Payment Deadline in Message',
        extractionMethod: 'deterministic',
        qualityLabel: 'verified',
      },
      rightRef: {
        evidenceId: EV_AUDIO_ID,
        sourceType: 'audio',
        fieldAnchor: 'audioCoercion',
        accessibleLabel: 'Immediate Arrest Threat in Voicenote',
        extractionMethod: 'ai',
        qualityLabel: 'verified',
        pageOrTimestamp: '0:30',
      },
      createdAt: CREATED_AT,
    },
  ],

  assessment: {
    id: 'a0000000-0000-4000-8000-000000000001',
    caseId: CASE_ID,
    riskLevel: 'high_risk_pause',
    summary:
      'High Risk of Social Engineering Impersonation: Critical contradiction detected between claimed law enforcement authority ("National Security Services") and payment destination (personal individual UPI handle "ravi.kumar1992@okicici"). "Digital Arrest" is an established extortion pattern.',
    factorBreakdown: [
      {
        factorName: 'Government Impersonation vs Personal UPI',
        weight: 4.0,
        direction: 'risk_increasing',
        explanation: 'Personal UPI target directly contradicts government agency claim.',
        sourceEvidenceIds: [EV_WHATSAPP_ID, EV_QR_ID],
      },
      {
        factorName: 'Digital Arrest Coercion & Secrecy Demand',
        weight: 3.0,
        direction: 'risk_increasing',
        explanation: 'Orders to stay on call and avoid speaking with family or police.',
        sourceEvidenceIds: [EV_AUDIO_ID],
      },
      {
        factorName: 'Deterministic QR Decoded',
        weight: 1.0,
        direction: 'risk_increasing',
        explanation: 'UPI URI verified deterministically without LLM ambiguity.',
        sourceEvidenceIds: [EV_QR_ID],
      },
    ],
    unknowns: [
      'Original phone carrier registration of sender',
      'True identity behind the beneficiary mule account',
    ],
    createdAt: CREATED_AT,
  },

  report: {
    id: 'd0000000-0000-4000-8000-000000000001',
    caseId: CASE_ID,
    version: 1,
    redactionProfile: {
      maskPhone: true,
      maskUPI: false,
      maskAccount: true,
      maskNames: false,
    },
    sections: [
      {
        title: 'Executive Summary',
        summary: 'High risk impersonation and extortion attempt.',
        body: 'The user was subjected to a coordinated digital arrest intimidation scheme involving 4 multimodal artifacts. The core finding is a verified contradiction between claimed government authority and personal UPI beneficiary.',
      },
      {
        title: 'Key Contradictions',
        summary: 'Direct identity divergence.',
        body: '1. Claimed Agency: National Security Services (WhatsApp Notice)\n2. Beneficiary UPI: ravi.kumar1992@okicici / Name: Ravi Kumar (Decoded QR)\nConclusion: Fraudulent diversion to private individual account.',
      },
      {
        title: 'Evidence Audit Trail',
        summary: '4 artifacts verified.',
        body: 'All 4 evidence items have cryptographic SHA-256 hashes generated and verified.',
      },
    ],
    createdAt: CREATED_AT,
  },

  safeActions: [
    {
      id: 'act-1',
      priority: 'immediate',
      title: 'Do Not Transfer Any Funds',
      instruction:
        'Do not scan the QR code or transfer ₹18,500. Legitimate police, courts, or investigative agencies never demand money transfers over WhatsApp or personal UPI IDs.',
    },
    {
      id: 'act-2',
      priority: 'immediate',
      title: 'Hang Up & Ignore Digital Arrest Threats',
      instruction:
        '"Digital Arrest" has no basis in Indian law. Police or enforcement agencies never conduct video custody or demand staying on continuous calls.',
    },
    {
      id: 'act-3',
      priority: 'immediate',
      title: 'Speak to a Trusted Person or Family Member',
      instruction:
        'Scammers rely on isolation and panic. Tell a family member, friend, or local colleague immediately to break psychological pressure.',
    },
    {
      id: 'act-4',
      priority: 'reporting',
      title: 'If Money Transferred: Call Helpline 1930',
      instruction:
        'If money was transferred or cybercrime occurred, immediately call the National Cyber Crime Helpline 1930 or submit a complaint at cybercrime.gov.in.',
      link: 'https://cybercrime.gov.in',
      linkLabel: 'Visit cybercrime.gov.in',
    },
    {
      id: 'act-5',
      priority: 'reporting',
      title: 'Suspected Communication: Report on Chakshu',
      instruction:
        'If no financial loss has occurred, report the suspected fraud sender (+91 98110 99482) through the DoT Chakshu facility at sancharsaathi.gov.in.',
      link: 'https://sancharsaathi.gov.in',
      linkLabel: 'Visit sancharsaathi.gov.in',
    },
    {
      id: 'act-6',
      priority: 'advisory',
      title: 'Preserve All Evidence Files',
      instruction:
        'Do not delete the WhatsApp messages, voice notes, or PDF files. Keep this Satark dossier as reference when filing a complaint.',
    },
  ],
};
