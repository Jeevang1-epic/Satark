import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as supabaseModule from '../supabase.js';
import {
  createLiveCase,
  fetchLiveCase,
  triggerLiveAnalysis,
  getEvidenceAccessUrl,
  authenticatedFetch,
  fetchHealth,
} from '../api.js';

describe('Frontend Authenticated API Client', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('attaches Authorization Bearer token to protected API requests', async () => {
    vi.spyOn(supabaseModule, 'getOrCreateAnonymousSession').mockResolvedValue({
      session: {
        access_token: 'mock-jwt-token-12345',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: { id: 'user-anon-1' },
      } as any,
      accessToken: 'mock-jwt-token-12345',
      userId: 'user-anon-1',
      error: null,
    });

    let capturedHeaders: Headers | null = null;
    let capturedUrl: string | null = null;
    let capturedBody: any = null;

    globalThis.fetch = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      capturedUrl = url;
      capturedHeaders = new Headers(init?.headers);
      capturedBody = init?.body;

      return new Response(
        JSON.stringify({
          data: {
            id: 'case-123',
            ownerId: 'user-anon-1',
            title: 'Test Incident',
            mode: 'live',
            status: 'draft',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          meta: { requestId: 'req-1' },
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      );
    });

    const result = await createLiveCase('Test Incident');

    expect(result.id).toBe('case-123');
    expect(capturedUrl).toBe('/api/v1/cases');
    expect(capturedHeaders?.get('Authorization')).toBe('Bearer mock-jwt-token-12345');
    expect(capturedHeaders?.get('Content-Type')).toBe('application/json');
    expect(JSON.parse(capturedBody)).toEqual({ title: 'Test Incident' });
  });

  it('throws truthful error when Supabase session cannot be established', async () => {
    vi.spyOn(supabaseModule, 'getOrCreateAnonymousSession').mockResolvedValue({
      session: null,
      accessToken: null,
      userId: null,
      error: 'Supabase client is not configured.',
    });

    await expect(createLiveCase('Test Incident')).rejects.toThrow(
      /Authentication required: Supabase client is not configured/,
    );
  });

  it('retries once with refreshed token when server responds with 401', async () => {
    vi.spyOn(supabaseModule, 'getOrCreateAnonymousSession').mockResolvedValue({
      session: {
        access_token: 'expired-token-1',
        user: { id: 'user-anon-1' },
      } as any,
      accessToken: 'expired-token-1',
      userId: 'user-anon-1',
      error: null,
    });

    const mockRefreshSession = vi.fn().mockResolvedValue({
      data: {
        session: {
          access_token: 'refreshed-token-2',
          user: { id: 'user-anon-1' },
        },
      },
      error: null,
    });

    vi.spyOn(supabaseModule, 'getSupabaseClient').mockReturnValue({
      auth: {
        refreshSession: mockRefreshSession,
      },
    } as any);

    let callCount = 0;
    const tokensReceived: (string | null)[] = [];

    globalThis.fetch = vi.fn().mockImplementation(async (_url: string, init?: RequestInit) => {
      callCount++;
      const headers = new Headers(init?.headers);
      tokensReceived.push(headers.get('Authorization'));

      if (callCount === 1) {
        return new Response(
          JSON.stringify({
            error: { code: 'UNAUTHORIZED', message: 'Token expired' },
            meta: { requestId: 'req-1' },
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } },
        );
      }

      return new Response(
        JSON.stringify({
          data: {
            case: { id: 'case-abc', title: 'Refreshed Case' },
            evidenceItems: [],
          },
          meta: { requestId: 'req-2' },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    const result = await fetchLiveCase('case-abc');

    expect(callCount).toBe(2);
    expect(tokensReceived[0]).toBe('Bearer expired-token-1');
    expect(tokensReceived[1]).toBe('Bearer refreshed-token-2');
    expect(result.case.id).toBe('case-abc');
  });

  it('unauthenticated health check does not attach Bearer token', async () => {
    let capturedHeaders: Headers | null = null;

    globalThis.fetch = vi.fn().mockImplementation(async (_url: string, init?: RequestInit) => {
      capturedHeaders = new Headers(init?.headers);
      return new Response(
        JSON.stringify({
          data: { status: 'healthy', version: '0.1.0' },
          meta: { requestId: 'req-h' },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    const health = await fetchHealth();
    expect(health.status).toBe('healthy');
    expect(capturedHeaders?.get('Authorization')).toBeNull();
  });
});
