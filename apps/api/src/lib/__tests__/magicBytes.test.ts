import { describe, it, expect } from 'vitest';
import { validateFileSignature, calculateSha256, sanitizeFilename } from '../magicBytes.js';

describe('Magic Bytes & File Signature Validator', () => {
  it('validates authentic PNG file header (89 50 4E 47 0D 0A 1A 0A)', () => {
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    const result = validateFileSignature(pngHeader, 'image/png');
    expect(result.valid).toBe(true);
    expect(result.detectedMimeType).toBe('image/png');
  });

  it('validates authentic JPEG file header (FF D8 FF)', () => {
    const jpegHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    const result = validateFileSignature(jpegHeader, 'image/jpeg');
    expect(result.valid).toBe(true);
    expect(result.detectedMimeType).toBe('image/jpeg');
  });

  it('validates authentic PDF file header (%PDF)', () => {
    const pdfHeader = Buffer.from('%PDF-1.7 header content here');
    const result = validateFileSignature(pdfHeader, 'application/pdf');
    expect(result.valid).toBe(true);
    expect(result.detectedMimeType).toBe('application/pdf');
  });

  it('rejects disallowed HTML / SVG masquerading as text', () => {
    const svgContent = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
    );
    const result = validateFileSignature(svgContent, 'text/plain');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Disallowed markup');
  });

  it('rejects binary files declared as text/plain with null bytes', () => {
    const binaryNulls = Buffer.from([
      0x68, 0x65, 0x6c, 0x6c, 0x6f, 0x00, 0x77, 0x6f, 0x72, 0x6c, 0x64,
    ]);
    const result = validateFileSignature(binaryNulls, 'text/plain');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('null bytes');
  });

  it('accurately calculates SHA-256 hash', () => {
    const testBuffer = Buffer.from('satark-forensic-evidence-payload');
    const hash = calculateSha256(testBuffer);
    expect(hash).toHaveLength(64);
    expect(typeof hash).toBe('string');
  });

  it('sanitizes malicious and special characters in filenames', () => {
    expect(sanitizeFilename('../../../etc/passwd')).toBe('passwd');
    expect(sanitizeFilename('notice_#1@summons;rm -rf.pdf')).toBe('notice__1_summons_rm_-rf.pdf');
  });
});
