import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HomePage } from '../../../pages/HomePage';
import { PrivacyPage } from '../../../pages/PrivacyPage';

describe('Landing & Privacy Pages', () => {
  it('renders HomePage with hero promise, storytelling, and demo CTAs', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/convincing story/i)).toBeInTheDocument();
    expect(screen.getByText(/evidence agrees/i)).toBeInTheDocument();

    const runDemoLinks = screen.getAllByRole('link', { name: /Run Seeded Demo Case/i });
    expect(runDemoLinks.length).toBeGreaterThanOrEqual(1);

    expect(screen.getByText(/How Satark Cross-Examines/i)).toBeInTheDocument();
    expect(screen.getByText(/5-Stage Intelligence Chain/i)).toBeInTheDocument();
    expect(screen.getByText(/Multi-Modal Ingestion/i)).toBeInTheDocument();
    expect(screen.getByText(/Zero-Telemetry Logging/i)).toBeInTheDocument();
  });

  it('renders PrivacyPage with DPDP compliance, zero audio retention, and cryptographic commitments', () => {
    render(
      <MemoryRouter>
        <PrivacyPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Privacy & Security Architecture/i)).toBeInTheDocument();
    expect(screen.getByText(/1\. Zero Raw Evidence Logging/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Source-Grounded Reasoning/i)).toBeInTheDocument();
    expect(screen.getByText(/National Cyber Crime Helpline/i)).toBeInTheDocument();
    expect(screen.getByText(/Dial 1930/i)).toBeInTheDocument();
  });
});
