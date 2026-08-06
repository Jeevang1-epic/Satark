import { BrowserQRCodeReader } from '@zxing/browser';
import { parseUpiUri, type UpiPayload } from '@satark/contracts';

export interface QrDecodeResult {
  rawPayload: string | null;
  upiPayload: UpiPayload | null;
  status: 'decoded' | 'no_qr_found' | 'error';
  errorMessage?: string | undefined;
}

/**
 * Decodes a QR code from a user-supplied image File using @zxing/browser.
 */
export async function decodeQrFromImageFile(file: File): Promise<QrDecodeResult> {
  if (!file.type.startsWith('image/')) {
    return {
      rawPayload: null,
      upiPayload: null,
      status: 'no_qr_found',
    };
  }

  try {
    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      return {
        rawPayload: null,
        upiPayload: null,
        status: 'no_qr_found',
      };
    }

    const reader = new BrowserQRCodeReader();
    let objectUrl: string;
    try {
      objectUrl = URL.createObjectURL(file);
    } catch {
      return {
        rawPayload: null,
        upiPayload: null,
        status: 'no_qr_found',
      };
    }

    try {
      const result = await reader.decodeFromImageUrl(objectUrl);
      const rawText = result?.getText();

      if (!rawText || rawText.trim().length === 0) {
        return {
          rawPayload: null,
          upiPayload: null,
          status: 'no_qr_found',
        };
      }

      const upiPayload = parseUpiUri(rawText);

      return {
        rawPayload: rawText,
        upiPayload,
        status: 'decoded',
      };
    } catch {
      // @zxing throws NotFoundException or DOM error if no QR code pattern is identified in the image
      return {
        rawPayload: null,
        upiPayload: null,
        status: 'no_qr_found',
      };
    } finally {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // ignore revoke error
      }
    }
  } catch {
    return {
      rawPayload: null,
      upiPayload: null,
      status: 'no_qr_found',
    };
  }
}
