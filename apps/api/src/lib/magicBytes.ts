import crypto from 'crypto';
import path from 'path';
import { AllowedMimeType } from '@satark/contracts';

/**
 * Validates magic bytes / file signature against expected MIME types.
 * Rejects SVG, HTML, JavaScript, and unverified formats.
 */
export function validateFileSignature(
  buffer: Buffer,
  declaredMimeType: string,
): { valid: boolean; detectedMimeType: AllowedMimeType | null; error?: string } {
  if (!buffer || buffer.length === 0) {
    return { valid: false, detectedMimeType: null, error: 'File is empty (0 bytes).' };
  }

  // 1. PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { valid: true, detectedMimeType: 'image/png' };
  }

  // 2. JPEG: FF D8 FF
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { valid: true, detectedMimeType: 'image/jpeg' };
  }

  // 3. WebP: RIFF ... WEBP (52 49 46 46 ... 57 45 42 50)
  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { valid: true, detectedMimeType: 'image/webp' };
  }

  // 4. PDF: %PDF (25 50 44 46)
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46
  ) {
    return { valid: true, detectedMimeType: 'application/pdf' };
  }

  // 5. WAV: RIFF ... WAVE (52 49 46 46 ... 57 41 56 45)
  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x41 &&
    buffer[10] === 0x56 &&
    buffer[11] === 0x45
  ) {
    return { valid: true, detectedMimeType: 'audio/wav' };
  }

  // 6. MP3: ID3 (49 44 33) or MPEG sync frame FF FB / FF F3 / FF F2
  if (
    (buffer.length >= 3 && buffer[0] === 0x49 && buffer[1] === 0x44 && buffer[2] === 0x33) ||
    (buffer.length >= 2 &&
      buffer[0] === 0xff &&
      (buffer[1] === 0xfb || buffer[1] === 0xf3 || buffer[1] === 0xf2 || buffer[1] === 0xfa))
  ) {
    return { valid: true, detectedMimeType: 'audio/mpeg' };
  }

  // 7. OGG: OggS (4F 67 67 53)
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x4f &&
    buffer[1] === 0x67 &&
    buffer[2] === 0x67 &&
    buffer[3] === 0x53
  ) {
    return { valid: true, detectedMimeType: 'audio/ogg' };
  }

  // 8. Plain Text: validate UTF-8 and ensure no binary null bytes or dangerous script tags
  if (declaredMimeType === 'text/plain') {
    const textPreview = buffer.toString('utf8');
    // Check for null bytes (typical of binary)
    if (buffer.includes(0x00)) {
      return {
        valid: false,
        detectedMimeType: null,
        error: 'Binary null bytes detected in plain text file.',
      };
    }

    // Check for HTML/SVG/Script markers
    const lower = textPreview.substring(0, 1024).toLowerCase();
    if (
      lower.includes('<svg') ||
      lower.includes('<script') ||
      lower.includes('<html') ||
      lower.includes('<!doctype html')
    ) {
      return {
        valid: false,
        detectedMimeType: null,
        error: 'Disallowed markup (HTML/SVG/Script) detected in text file.',
      };
    }

    return { valid: true, detectedMimeType: 'text/plain' };
  }

  return {
    valid: false,
    detectedMimeType: null,
    error: `File signature does not match allowed types. Declared MIME: ${declaredMimeType}`,
  };
}

/**
 * Calculates SHA-256 checksum of a buffer.
 */
export function calculateSha256(buffer: Buffer): string {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

/**
 * Sanitizes a filename to prevent path traversal and shell injection.
 */
export function sanitizeFilename(originalName: string): string {
  const base = path.basename(originalName);
  // Replace all non-alphanumeric (except . - _) with an underscore
  const sanitized = base.replace(/[^a-zA-Z0-9.\-_]/g, '_');
  return sanitized.length > 0 ? sanitized.substring(0, 100) : 'evidence_file';
}
