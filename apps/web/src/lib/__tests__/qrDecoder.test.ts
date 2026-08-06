import { describe, it, expect } from 'vitest';
import { decodeQrFromImageFile } from '../qrDecoder.js';

describe('QR Decoder Client Utility', () => {
  it('gracefully returns no_qr_found for non-image files', async () => {
    const textFile = new File(['hello world'], 'sample.txt', { type: 'text/plain' });
    const result = await decodeQrFromImageFile(textFile);
    expect(result.status).toBe('no_qr_found');
    expect(result.rawPayload).toBeNull();
    expect(result.upiPayload).toBeNull();
  });

  it('handles image file without QR pattern honestly without throwing errors', async () => {
    const dummyImage = new File([new Uint8Array([0xff, 0xd8, 0xff])], 'photo.jpg', {
      type: 'image/jpeg',
    });
    const result = await decodeQrFromImageFile(dummyImage);
    expect(result.status).toBe('no_qr_found');
  });
});
