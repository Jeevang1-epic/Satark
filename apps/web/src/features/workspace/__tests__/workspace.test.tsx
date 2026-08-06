import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DIGITAL_ARREST_DEMO_FIXTURE } from '../../demo/fixtures';
import { WorkspaceCommandBar } from '../components/WorkspaceCommandBar';
import { EvidenceNavigator } from '../components/EvidenceNavigator';
import { MismatchComparison } from '../components/MismatchComparison';
import { IntelligenceRail } from '../components/IntelligenceRail';
import { DossierModal } from '../components/DossierModal';
import { EvidenceWorkspace } from '../components/EvidenceWorkspace';

describe('Evidence Workspace Components', () => {
  it('renders WorkspaceCommandBar with case title and demo badge', () => {
    const handleOpenDossier = vi.fn();
    render(
      <WorkspaceCommandBar
        title="Digital Arrest & Immediate Bail Demand"
        isDemo={true}
        onOpenDossier={handleOpenDossier}
      />,
    );

    expect(screen.getByText('Digital Arrest & Immediate Bail Demand')).toBeInTheDocument();
    expect(screen.getByText('Seeded demo — no live analysis performed')).toBeInTheDocument();
    expect(screen.getByText(/High risk/i)).toBeInTheDocument();

    const dossierBtn = screen.getByRole('button', { name: /View Dossier/i });
    fireEvent.click(dossierBtn);
    expect(handleOpenDossier).toHaveBeenCalledTimes(1);
  });

  it('renders EvidenceNavigator with 4 modality items and responds to selection', () => {
    const handleSelect = vi.fn();
    render(
      <EvidenceNavigator
        items={DIGITAL_ARREST_DEMO_FIXTURE.evidenceItems}
        selectedId={DIGITAL_ARREST_DEMO_FIXTURE.evidenceItems[0]!.id}
        onSelectItem={handleSelect}
      />,
    );

    expect(screen.getByText(/Collected Evidence \(4\)/i)).toBeInTheDocument();
    expect(screen.getByText('WhatsApp Urgent Summons')).toBeInTheDocument();
    expect(screen.getByText('Urgent Voice Note (DSP Sharma)')).toBeInTheDocument();
    expect(screen.getByText('Notice of Digital Custody.pdf')).toBeInTheDocument();
    expect(screen.getByText('Decoded Payment QR Target')).toBeInTheDocument();

    const qrItem = screen.getByText('Decoded Payment QR Target');
    fireEvent.click(qrItem);
    expect(handleSelect).toHaveBeenCalledWith(DIGITAL_ARREST_DEMO_FIXTURE.evidenceItems[3]!.id);
  });

  it('renders MismatchComparison with claimed authority vs decoded beneficiary', () => {
    render(<MismatchComparison />);

    expect(screen.getByText('Core Contradiction: Identity Divergence')).toBeInTheDocument();
    expect(screen.getByText('Claimed Authority')).toBeInTheDocument();
    expect(screen.getByText('National Security Services')).toBeInTheDocument();
    expect(screen.getByText('Actual Decoded Beneficiary')).toBeInTheDocument();
    expect(screen.getByText('Ravi Kumar (Private Citizen)')).toBeInTheDocument();
    expect(screen.getByText('ravi.kumar1992@okicici')).toBeInTheDocument();
    expect(screen.getByText(/CRITICAL MISMATCH/i)).toBeInTheDocument();
  });

  it('renders IntelligenceRail with assessment factor breakdown and safe checklist', () => {
    const handleSelectAnchor = vi.fn();
    render(
      <IntelligenceRail
        assessment={DIGITAL_ARREST_DEMO_FIXTURE.assessment}
        contradictions={DIGITAL_ARREST_DEMO_FIXTURE.contradictions}
        safeActions={DIGITAL_ARREST_DEMO_FIXTURE.safeActions}
        onSelectEvidenceById={handleSelectAnchor}
      />,
    );

    expect(screen.getByText(/Intelligence Assessment/i)).toBeInTheDocument();
    expect(screen.getByText(/High risk — pause before paying/i)).toBeInTheDocument();
    expect(screen.getByText(/Detected Contradictions/i)).toBeInTheDocument();
    expect(screen.getByText('CLAIMED_ORG_PAYMENT_IDENTITY_MISMATCH')).toBeInTheDocument();
    expect(screen.getByText(/Protective Next Actions/i)).toBeInTheDocument();
    expect(screen.getByText(/Do Not Transfer Any Funds/i)).toBeInTheDocument();
  });

  it('renders DossierModal when open and closes on action', () => {
    const handleClose = vi.fn();
    render(
      <DossierModal isOpen={true} onClose={handleClose} fixture={DIGITAL_ARREST_DEMO_FIXTURE} />,
    );

    expect(screen.getByText(/Redacted Fraud Evidence Dossier/i)).toBeInTheDocument();
    expect(screen.getByText(/Demonstration Artifact Integrity Checksums/i)).toBeInTheDocument();
    expect(screen.getByText(/Privacy Principles Applied/i)).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: /^Close Dossier$/i });
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('renders EvidenceWorkspace full interactive workspace', () => {
    render(<EvidenceWorkspace fixture={DIGITAL_ARREST_DEMO_FIXTURE} />);

    expect(screen.getByText('Digital Arrest & Immediate Bail Demand')).toBeInTheDocument();
    expect(screen.getAllByText('WhatsApp Urgent Summons').length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(/FINAL WARNING: Case Ref #ND-4892\/2026/i).length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText('Core Contradiction: Identity Divergence').length,
    ).toBeGreaterThanOrEqual(1);
  });
});
