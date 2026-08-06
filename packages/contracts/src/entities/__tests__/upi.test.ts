import { describe, it, expect } from 'vitest';
import { parseUpiUri, isUpiUri } from '../upi.js';

describe('Deterministic UPI Parser', () => {
  it('correctly identifies valid upi://pay URLs', () => {
    expect(isUpiUri('upi://pay?pa=ravi.kumar1992@okicici&pn=Ravi%20Kumar')).toBe(true);
    expect(isUpiUri('https://google.com')).toBe(false);
    expect(isUpiUri('random text')).toBe(false);
  });

  it('accurately extracts pa, pn, am, and cu fields from valid UPI payload', () => {
    const rawUri =
      'upi://pay?pa=ravi.kumar1992@okicici&pn=Ravi%20Kumar&am=50000&cu=INR&tn=Security%20Deposit';
    const result = parseUpiUri(rawUri);

    expect(result).not.toBeNull();
    expect(result?.pa).toBe('ravi.kumar1992@okicici');
    expect(result?.pn).toBe('Ravi Kumar');
    expect(result?.am).toBe('50000');
    expect(result?.cu).toBe('INR');
    expect(result?.tn).toBe('Security Deposit');
    expect(result?.rawPayload).toBe(rawUri);
  });

  it('handles lowercase/uppercase URI schemes gracefully', () => {
    const rawUri = 'UPI://PAY?PA=target.police@okhdfcbank&PN=Cyber%20Cell';
    const result = parseUpiUri(rawUri);

    expect(result).not.toBeNull();
    expect(result?.pa).toBe('target.police@okhdfcbank');
    expect(result?.pn).toBe('Cyber Cell');
  });

  it('returns null for empty or invalid query strings', () => {
    expect(parseUpiUri('upi://pay')).toBeNull();
    expect(parseUpiUri('upi://pay?')).toBeNull();
    expect(parseUpiUri('')).toBeNull();
  });
});
