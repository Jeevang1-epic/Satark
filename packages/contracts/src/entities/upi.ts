import { z } from 'zod';
import { URL } from 'node:url';

export const UpiPayloadSchema = z.object({
  pa: z.string().min(1, 'Payee address (VPA) is required'),
  pn: z.string().optional(),
  am: z.string().optional(),
  tn: z.string().optional(),
  mc: z.string().optional(),
  cu: z.string().optional(),
  rawPayload: z.string(),
  isDecodedFromQr: z.boolean().default(true),
  classification: z.literal('client-side deterministic QR decode'),
});

export type UpiPayload = z.infer<typeof UpiPayloadSchema>;

/**
 * Checks if a string is a UPI pay URI.
 */
export function isUpiUri(rawPayload: string): boolean {
  if (!rawPayload || typeof rawPayload !== 'string') {
    return false;
  }
  return rawPayload.trim().toLowerCase().startsWith('upi://pay');
}

/**
 * Deterministically parses a UPI URI string.
 * Format: upi://pay?pa=address@bank&pn=Payee%20Name&am=50000&tn=Note
 */
export function parseUpiUri(rawPayload: string): UpiPayload | null {
  if (!isUpiUri(rawPayload)) {
    return null;
  }

  const trimmed = rawPayload.trim();

  try {
    const url = new URL(trimmed.replace(/^upi:\/\/pay/i, 'http://dummy.upi/pay'));

    // UPI param keys may appear in any case; URLSearchParams.get is case-sensitive
    const getParam = (key: string): string | null => {
      const lower = key.toLowerCase();
      for (const [k, v] of url.searchParams.entries()) {
        if (k.toLowerCase() === lower) return v;
      }
      return null;
    };

    const pa = getParam('pa');

    if (!pa) {
      return null;
    }

    const pn = getParam('pn') ?? undefined;
    const am = getParam('am') ?? undefined;
    const tn = getParam('tn') ?? undefined;
    const mc = getParam('mc') ?? undefined;
    const cu = getParam('cu') ?? undefined;

    return {
      pa: decodeURIComponent(pa),
      pn: pn ? decodeURIComponent(pn) : undefined,
      am: am ? decodeURIComponent(am) : undefined,
      tn: tn ? decodeURIComponent(tn) : undefined,
      mc: mc ? decodeURIComponent(mc) : undefined,
      cu: cu ? decodeURIComponent(cu) : undefined,
      rawPayload: trimmed,
      isDecodedFromQr: true,
      classification: 'client-side deterministic QR decode',
    };
  } catch {
    // URL parsing fallback via regex
    const paMatch = trimmed.match(/[?&]pa=([^&]+)/i);
    if (!paMatch || !paMatch[1]) {
      return null;
    }

    const extractParam = (param: string) => {
      const match = trimmed.match(new RegExp(`[?&]${param}=([^&]+)`, 'i'));
      return match && match[1] ? decodeURIComponent(match[1]) : undefined;
    };

    return {
      pa: decodeURIComponent(paMatch[1]),
      pn: extractParam('pn'),
      am: extractParam('am'),
      tn: extractParam('tn'),
      mc: extractParam('mc'),
      cu: extractParam('cu'),
      rawPayload: trimmed,
      isDecodedFromQr: true,
      classification: 'client-side deterministic QR decode',
    };
  }
}
