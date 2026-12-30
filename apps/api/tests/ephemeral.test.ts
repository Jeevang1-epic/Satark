import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('POST /api/v1/cases/analyze-ephemeral', () => {
  const app = createApp();

  it('rejects requests with zero uploaded files', async () => {
    const res = await request(app)
      .post('/api/v1/cases/analyze-ephemeral')
      .field('title', 'Empty Evidence Test');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('analyzes text + UPI QR payload ephemerally and flags identity mismatch', async () => {
    const noticeBuf = Buffer.from(
      'FINAL WARNING from National Security Services Cyber Crime Cell: You are under Digital Arrest. Pay security bond INR 18,500 before 11:30 AM immediately.',
      'utf8',
    );
    // Minimal valid 1x1 PNG header + chunks for signature check
    const pngSignature = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);

    const res = await request(app)
      .post('/api/v1/cases/analyze-ephemeral')
      .field('title', 'Ephemeral Digital Arrest Check')
      .field(
        'qrPayloads',
        JSON.stringify([
          null,
          'upi://pay?pa=ravi.kumar1992@okicici&pn=Ravi%20Kumar&am=18500&cu=INR',
        ]),
      )
      .attach('files', noticeBuf, { filename: 'summons.txt', contentType: 'text/plain' })
      .attach('files', pngSignature, { filename: 'payment_qr.png', contentType: 'image/png' });

    expect(res.status).toBe(200);
    expect(res.body.data.case.title).toBe('Ephemeral Digital Arrest Check');
    expect(res.body.data.evidenceItems).toHaveLength(2);
    expect(res.body.data.analysis.status).toBe('completed');
    expect(res.body.data.analysis.contradictions.length).toBeGreaterThanOrEqual(1);
    expect(
      res.body.data.analysis.contradictions.some(
        (c: { ruleCode: string }) => c.ruleCode === 'CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH',
      ),
    ).toBe(true);
  });

  it('rejects disallowed script markup masquerading as text/plain', async () => {
    const evilBuf = Buffer.from('<script>alert(1)</script>', 'utf8');
    const res = await request(app)
      .post('/api/v1/cases/analyze-ephemeral')
      .field('title', 'Spoofed Script Test')
      .attach('files', evilBuf, { filename: 'evil.txt', contentType: 'text/plain' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
