import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DIGITAL_ARREST_DEMO_FIXTURE } from '../../demo/fixtures/digitalArrestCase.js';
import { EvidenceCanvas } from '../components/EvidenceCanvas.js';
import { EvidenceWorkspace } from '../components/EvidenceWorkspace.js';
import { DossierModal } from '../components/DossierModal.js';
import { WorkspaceCommandBar } from '../components/WorkspaceCommandBar.js';
import { Header } from '../../../components/layout/Header.js';

describe('Satark Regression & Redesign Safeguards', () => {
  it('renders ImageEvidenceView for uploaded screenshot artifacts instead of Unsupported evidence viewer', () => {
    const imageItem = {
      ...DIGITAL_ARREST_DEMO_FIXTURE.evidenceItems[0]!,
      id: '11111111-1111-4000-8000-000000000099',
      kind: 'image' as const,
      modality: 'image' as const,
      originalName: 'WhatsApp_Screenshot.png',
      mimeType: 'image/png',
      title: 'WhatsApp_Screenshot.png',
      subtitle: 'IMAGE • 42.0 KB',
      sourceLabel: 'Screenshot',
      previewUrl: 'blob:http://localhost:5173/mock-screenshot',
      details: {
        claimedAgency: 'Central Cyber Cell',
        documentText: 'Screenshot claiming warrant from Central Cyber Cell.',
      },
    };

    render(<EvidenceCanvas selectedItem={imageItem} allItems={[imageItem]} />);

    expect(screen.queryByText(/Unsupported evidence viewer/i)).not.toBeInTheDocument();
    expect(screen.getByText('Image Screenshot')).toBeInTheDocument();
    expect(screen.getByAltText(/Uploaded evidence screenshot/i)).toHaveAttribute(
      'src',
      'blob:http://localhost:5173/mock-screenshot',
    );
  });

  it('dynamically updates WorkspaceCommandBar risk label for non-critical cases', () => {
    render(
      <WorkspaceCommandBar
        title="Clean Live Case"
        isDemo={false}
        liveModeLabel="Zero-retention live analysis"
        riskLevel="caution"
        onOpenDossier={vi.fn()}
      />,
    );

    expect(screen.getByText(/Caution — verify claims offline/i)).toBeInTheDocument();
    expect(screen.queryByText(/High risk — pause before paying/i)).not.toBeInTheDocument();
  });

  it('resets Protective Next Actions checkboxes when Reset is clicked', () => {
    const onReset = vi.fn();
    render(<EvidenceWorkspace fixture={DIGITAL_ARREST_DEMO_FIXTURE} onResetCase={onReset} />);

    const checkboxes = screen.getAllByRole('checkbox');
    const firstAction = checkboxes[0]!;
    expect(firstAction).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(firstAction);
    expect(firstAction).toHaveAttribute('aria-checked', 'true');

    const resetBtn = screen.getByRole('button', { name: /^Reset$/i });
    fireEvent.click(resetBtn);

    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole('checkbox')[0]).toHaveAttribute('aria-checked', 'false');
  });

  it('closes native DossierModal on Escape key and toggles live redaction', () => {
    const onClose = vi.fn();
    render(
      <DossierModal isOpen={true} onClose={onClose} fixture={DIGITAL_ARREST_DEMO_FIXTURE} />,
    );

    // Toggle UPI redaction checkbox ON and confirm handle is masked in preview
    const upiCheckbox = screen.getByLabelText(/Mask UPI Handles/i);
    expect(upiCheckbox).not.toBeChecked();
    fireEvent.click(upiCheckbox);
    expect(upiCheckbox).toBeChecked();
    expect(screen.getByText(/\*\*\*\*@okicici \[REDACTED\]/i)).toBeInTheDocument();

    // Press Escape on dialog
    const dialog = document.querySelector('dialog')!;
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('opens mobile navigation drawer with Privacy and Live Ingestion links', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Header />
      </MemoryRouter>,
    );

    const menuBtn = screen.getByRole('button', { name: /Open navigation menu/i });
    fireEvent.click(menuBtn);

    expect(screen.getByRole('navigation', { name: /Mobile navigation/i })).toBeInTheDocument();
    expect(screen.getByText('Privacy & Authorities')).toBeInTheDocument();
  });
});
