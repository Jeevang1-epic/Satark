import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, renderHook, act } from '@testing-library/react';
import { DIGITAL_ARREST_DEMO_FIXTURE } from '../../demo/fixtures';
import { MismatchComparison } from '../components/MismatchComparison';
import { useContradictionReveal } from '../hooks/useContradictionReveal';
import { EvidenceWorkspace } from '../components/EvidenceWorkspace';

describe('Contradiction Reveal Hook & Stepper Components', () => {
  describe('useContradictionReveal Hook', () => {
    it('initializes with unrevealed state by default', () => {
      const { result } = renderHook(() => useContradictionReveal());

      expect(result.current.isRevealed).toBe(false);
      expect(result.current.stage).toBe(1);
      expect(result.current.isCompleteComparison).toBe(false);
      expect(result.current.canGoNext).toBe(true);
      expect(result.current.canGoPrev).toBe(false);
    });

    it('advances stages sequentially and respects boundaries', () => {
      const { result } = renderHook(() => useContradictionReveal(true));

      expect(result.current.stage).toBe(1);
      expect(result.current.canGoPrev).toBe(false);

      act(() => {
        result.current.nextStage();
      });
      expect(result.current.stage).toBe(2);
      expect(result.current.canGoPrev).toBe(true);
      expect(result.current.canGoNext).toBe(true);

      act(() => {
        result.current.nextStage();
      });
      expect(result.current.stage).toBe(3);
      expect(result.current.canGoNext).toBe(false);

      // Capped at 3
      act(() => {
        result.current.nextStage();
      });
      expect(result.current.stage).toBe(3);

      act(() => {
        result.current.prevStage();
      });
      expect(result.current.stage).toBe(2);
    });

    it('handles direct stage navigation, full comparison, and reset', () => {
      const { result } = renderHook(() => useContradictionReveal());

      act(() => {
        result.current.startReveal();
      });
      expect(result.current.isRevealed).toBe(true);
      expect(result.current.stage).toBe(1);

      act(() => {
        result.current.goToStage(3);
      });
      expect(result.current.stage).toBe(3);
      expect(result.current.isCompleteComparison).toBe(false);

      act(() => {
        result.current.showCompleteComparison();
      });
      expect(result.current.isCompleteComparison).toBe(true);

      act(() => {
        result.current.replay();
      });
      expect(result.current.stage).toBe(1);
      expect(result.current.isCompleteComparison).toBe(false);
      expect(result.current.isRevealed).toBe(true);

      act(() => {
        result.current.reset();
      });
      expect(result.current.isRevealed).toBe(false);
      expect(result.current.stage).toBe(1);
    });
  });

  describe('MismatchComparison Component', () => {
    it('renders initial unrevealed prompt with explicit action buttons', () => {
      render(<MismatchComparison />);

      expect(
        screen.getByText('High-risk impersonation and payment-coercion pattern'),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /Reveal identity contradiction/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /Show complete side-by-side comparison/i }),
      ).toBeInTheDocument();
      expect(screen.queryByText('Stage 1: Claimed Authority')).not.toBeInTheDocument();
    });

    it('steps through all 3 stages manually and displays truthful disclaimers', () => {
      const handleNavigate = vi.fn();
      render(<MismatchComparison onNavigateToSource={handleNavigate} />);

      // Reveal Stage 1
      fireEvent.click(screen.getByRole('button', { name: /Reveal identity contradiction/i }));
      expect(screen.getByText('Stage 1: Claimed Authority')).toBeInTheDocument();
      expect(screen.getByText('National Security Services')).toBeInTheDocument();
      expect(screen.getByText('DSP Sharma (Cyber Cell)')).toBeInTheDocument();

      // Click WhatsApp source anchor
      const waAnchorBtn = screen.getByRole('button', { name: /WhatsApp Message Claim/i });
      fireEvent.click(waAnchorBtn);
      expect(handleNavigate).toHaveBeenCalledWith(expect.any(String), 'claimedAgency');

      // Next to Stage 2
      fireEvent.click(screen.getByRole('button', { name: /Next contradiction stage/i }));
      expect(
        screen.getByText('Stage 2: Seeded Payment Beneficiary Extraction'),
      ).toBeInTheDocument();
      expect(screen.getByText('Seeded deterministic QR extraction')).toBeInTheDocument();
      expect(
        screen.getByText(/No live QR image was processed in this demonstration/i),
      ).toBeInTheDocument();
      expect(screen.getByText('Ravi Kumar (Private Citizen)')).toBeInTheDocument();
      expect(screen.getByText('ravi.kumar1992@okicici')).toBeInTheDocument();

      // Click QR payee anchor
      const qrAnchorBtn = screen.getByRole('button', { name: /Payment QR Payee Anchor/i });
      fireEvent.click(qrAnchorBtn);
      expect(handleNavigate).toHaveBeenCalledWith(expect.any(String), 'beneficiaryName');

      // Next to Stage 3
      fireEvent.click(screen.getByRole('button', { name: /Next contradiction stage/i }));
      expect(
        screen.getByText('The claimed authority and payment beneficiary do not match.'),
      ).toBeInTheDocument();
      expect(screen.getByText('High risk — pause before paying.')).toBeInTheDocument();
      expect(
        screen.getByText(
          /In India, no police department, CBI, ED, court, or statutory cyber cell/i,
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          /Protective intelligence assessment based strictly on verifiable evidence inconsistencies/i,
        ),
      ).toBeInTheDocument();
    });

    it('renders complete side-by-side comparison mode', () => {
      render(<MismatchComparison />);

      fireEvent.click(
        screen.getByRole('button', { name: /Show complete side-by-side comparison/i }),
      );

      expect(screen.getByText('1. Claimed Authority')).toBeInTheDocument();
      expect(screen.getByText('2. Actual Decoded Beneficiary')).toBeInTheDocument();
      expect(
        screen.getByText('The claimed authority and payment beneficiary do not match.'),
      ).toBeInTheDocument();
      expect(screen.getByText('High risk — pause before paying.')).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /Step-by-step interactive view/i }),
      ).toBeInTheDocument();
    });
  });

  describe('EvidenceWorkspace Source Anchor Interaction', () => {
    it('navigates to specific evidence source anchor when clicked and allows return', () => {
      // Mock scrollIntoView
      window.HTMLElement.prototype.scrollIntoView = vi.fn();

      render(<EvidenceWorkspace fixture={DIGITAL_ARREST_DEMO_FIXTURE} />);

      // Reveal Stage 1 in mismatch section
      const revealBtn = screen.getAllByRole('button', {
        name: /Reveal identity contradiction/i,
      })[0]!;
      fireEvent.click(revealBtn);

      // Click "WhatsApp Message Claim" source anchor
      const waAnchor = screen.getAllByRole('button', { name: /WhatsApp Message Claim/i })[0]!;
      fireEvent.click(waAnchor);

      // Now WhatsApp viewer should show the linked source anchor banner
      expect(
        screen.getAllByText(/Linked Source Anchor: Claimed Organization/i).length,
      ).toBeGreaterThanOrEqual(1);

      // Click Return to Mismatch
      const returnBtn = screen.getAllByRole('button', { name: /Return to Mismatch/i })[0]!;
      fireEvent.click(returnBtn);

      expect(window.HTMLElement.prototype.scrollIntoView).toHaveBeenCalled();
    });
  });
});
