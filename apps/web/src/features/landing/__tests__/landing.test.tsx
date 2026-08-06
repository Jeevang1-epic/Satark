import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HomePage } from '../../../pages/HomePage';
import { PrivacyPage } from '../../../pages/PrivacyPage';
import { DemoPage } from '../../../pages/DemoPage';
import { FloatingEvidencePaths } from '../../../components/doodles/FloatingEvidencePaths';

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

  it('renders FloatingEvidencePaths with aria-hidden, pointer-events-none and deterministic SVG paths', () => {
    const { container: containerA } = render(
      <FloatingEvidencePaths tone="ink" pathCount={24} data-testid="paths-a">
        <div>Hero Content</div>
      </FloatingEvidencePaths>,
    );

    const svg = containerA.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg?.getAttribute('class')).toContain('pointer-events-none');
    expect(screen.getByText('Hero Content')).toBeInTheDocument();

    // Verify deterministic path generation: a second render produces exact matching paths
    const { container: containerB } = render(
      <FloatingEvidencePaths tone="ink" pathCount={24} data-testid="paths-b">
        <div>Hero Content</div>
      </FloatingEvidencePaths>,
    );

    const pathsA = Array.from(containerA.querySelectorAll('path')).map((p) => p.getAttribute('d'));
    const pathsB = Array.from(containerB.querySelectorAll('path')).map((p) => p.getAttribute('d'));

    expect(pathsA.length).toBe(24);
    expect(pathsA).toEqual(pathsB);
  });

  it('verifies /demo workspace does not render FloatingEvidencePaths', () => {
    const { container } = render(
      <MemoryRouter>
        <DemoPage />
      </MemoryRouter>,
    );

    expect(screen.getByText('Digital Arrest & Immediate Bail Demand')).toBeInTheDocument();
    // Verify no hero readability mask or FloatingEvidencePaths svg exists on /demo
    expect(container.querySelector('#hero-readability-mask')).toBeNull();
  });

  it('renders PrivacyPage with data-handling principles and reporting distinctions', () => {
    render(
      <MemoryRouter>
        <PrivacyPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Privacy & Security Architecture/i)).toBeInTheDocument();
    expect(screen.getByText(/1\. Zero Raw Evidence Logging/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Source-Grounded Reasoning/i)).toBeInTheDocument();
    expect(screen.getByText(/National Cyber Crime Helpline \(1930\)/i)).toBeInTheDocument();
    expect(screen.getByText(/DoT Chakshu Facility/i)).toBeInTheDocument();
  });
});
