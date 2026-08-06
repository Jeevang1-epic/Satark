import { describe, it, expect } from 'vitest';
import { validateNextDestination } from '../utils.js';

describe('Auth Utils - validateNextDestination', () => {
  it('allows safe internal routes', () => {
    expect(validateNextDestination('/demo')).toBe('/demo');
    expect(validateNextDestination('/check')).toBe('/check');
    expect(validateNextDestination('/cases/123-abc_456')).toBe('/cases/123-abc_456');
  });

  it('rejects external or malicious URLs and falls back to /demo', () => {
    expect(validateNextDestination('https://example.com/demo')).toBe('/demo');
    expect(validateNextDestination('//example.com/demo')).toBe('/demo');
    expect(validateNextDestination('javascript:alert(1)')).toBe('/demo');
    expect(validateNextDestination('\\\\example.com')).toBe('/demo');
  });

  it('rejects unknown routes or malformed values', () => {
    expect(validateNextDestination('/unknown')).toBe('/demo');
    expect(validateNextDestination('')).toBe('/demo');
    expect(validateNextDestination(null)).toBe('/demo');
    expect(validateNextDestination(undefined)).toBe('/demo');
  });
});
