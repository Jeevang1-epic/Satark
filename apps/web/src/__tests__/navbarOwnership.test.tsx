import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../App.js';
import * as apiModule from '../lib/api.js';
import * as supabaseModule from '../lib/supabase.js';

describe('Global Navbar Ownership Verification', () => {
  beforeEach(() => {
    vi.restoreAllMocks();

    // Mock Supabase session ready
    vi.spyOn(supabaseModule, 'isSupabaseClientConfigured').mockReturnValue(true);
    vi.spyOn(supabaseModule, 'getOrCreateAnonymousSession').mockResolvedValue({
      session: {
        access_token: 'mock-token',
        user: { id: 'mock-user-id' },
      } as any,
      accessToken: 'mock-token',
      userId: 'mock-user-id',
      error: null,
    });
  });

  it('renders exactly ONE <header> navbar on root route "/"', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const headers = container.querySelectorAll('header');
    expect(headers.length).toBe(1);
    expect(screen.getByText('Live Ingestion')).toBeInTheDocument();
  });

  it('renders exactly ONE <header> navbar on "/check" page', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/check']}>
        <App />
      </MemoryRouter>,
    );

    const headers = container.querySelectorAll('header');
    expect(headers.length).toBe(1);
    expect(
      screen.getByText('Ingest Private Evidence & Check Contradictions'),
    ).toBeInTheDocument();
  });

  it('renders exactly ONE <header> navbar on "/demo" page', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/demo']}>
        <App />
      </MemoryRouter>,
    );

    const headers = container.querySelectorAll('header');
    expect(headers.length).toBe(1);
    expect(screen.getByText('Digital Arrest & Immediate Bail Demand')).toBeInTheDocument();
  });

  it('renders exactly ONE <header> navbar on "/cases/:caseId" live workspace page', async () => {
    vi.spyOn(apiModule, 'fetchLiveCase').mockResolvedValue({
      case: {
        id: 'case-test-999',
        ownerId: 'mock-user-id',
        title: 'Live Investigated Threat Incident',
        mode: 'live',
        status: 'completed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      evidenceItems: [],
      analysis: {
        id: 'analysis-999',
        caseId: 'case-test-999',
        ownerId: 'mock-user-id',
        status: 'completed',
        model: 'gemini-3.6-flash',
        findings: [],
        contradictions: [],
        unknowns: [],
        createdAt: new Date().toISOString(),
      },
    });

    const { container } = render(
      <MemoryRouter initialEntries={['/cases/case-test-999']}>
        <App />
      </MemoryRouter>,
    );

    // Initial loading or loaded state
    const headers = container.querySelectorAll('header');
    expect(headers.length).toBe(1);

    // Wait for case to load
    const caseTitle = await screen.findByText('Live Investigated Threat Incident');
    expect(caseTitle).toBeInTheDocument();

    const headersAfterLoad = container.querySelectorAll('header');
    expect(headersAfterLoad.length).toBe(1);
  });

  it('renders exactly ONE <header> navbar on "/privacy" page', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/privacy']}>
        <App />
      </MemoryRouter>,
    );

    const headers = container.querySelectorAll('header');
    expect(headers.length).toBe(1);
    expect(screen.getByText('1. Zero Raw Evidence Logging')).toBeInTheDocument();
  });
});
