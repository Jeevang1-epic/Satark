import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useAuth } from '../features/auth/AuthProvider.js';
import { validateNextDestination } from '../features/auth/utils.js';
import { FloatingEvidencePaths } from '../components/doodles/FloatingEvidencePaths.js';
import { PaperSurface } from '../components/ui/PaperSurface.js';
import { Button } from '../components/ui/Button.js';
import { DoodleArrow } from '../components/doodles/DoodleArrow.js';

export const AuthPage: React.FC = () => {
  const { status, error, signInAnonymously } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthenticating = status === 'authenticating' || status === 'initializing';

  useEffect(() => {
    if (status === 'authenticated') {
      const searchParams = new URLSearchParams(location.search);
      const nextPath = validateNextDestination(searchParams.get('next'));
      navigate(nextPath, { replace: true });
    }
  }, [status, navigate, location.search]);

  return (
    <div className="flex flex-col min-h-screen bg-[#171714]">
      <FloatingEvidencePaths tone="ink" className="flex-1 flex flex-col justify-center px-4 py-12">
        <div className="relative w-full max-w-md mx-auto mt-[-5vh]">
          {/* Optional Annotation */}
          <div className="absolute -top-12 -right-8 hidden md:flex flex-col items-center rotate-6 pointer-events-none">
            <span className="font-caveat text-xl text-[var(--satark-signal-orange)] block">
              Evidence first. Identity minimized.
            </span>
            <DoodleArrow
              direction="curved-down"
              className="w-10 h-8 -ml-8 -mt-1"
              color="var(--satark-signal-orange)"
            />
          </div>

          <PaperSurface
            variant="sheet"
            padding="lg"
            className="relative z-10 w-full animate-in fade-in slide-in-from-bottom-4 duration-500"
          >
            <div className="flex flex-col gap-6">
              {/* Header */}
              <div className="text-center space-y-2">
                <span className="text-xs font-mono tracking-wider uppercase text-[var(--satark-ink-muted)]">
                  Private evidence workspace
                </span>
                <h1 className="font-newsreader text-3xl font-medium tracking-tight text-[var(--satark-ink)]">
                  Enter the evidence workspace
                </h1>
              </div>

              {/* Body */}
              <p className="text-sm text-center leading-relaxed text-[var(--satark-ink-muted)] px-2">
                Continue with a temporary, privacy-preserving session. No email or password is
                required for the seeded demonstration.
              </p>

              {/* Action */}
              <div className="flex flex-col gap-3 mt-2">
                <Button
                  size="lg"
                  variant="primary"
                  className="w-full"
                  onClick={signInAnonymously}
                  disabled={isAuthenticating}
                  icon={<Shield className="w-5 h-5" />}
                >
                  {isAuthenticating ? 'Preparing secure workspace...' : 'Continue securely'}
                </Button>

                <div aria-live="polite">
                  {error && (
                    <div className="text-sm font-medium text-[var(--satark-danger)] bg-[var(--satark-danger)]/10 border border-[var(--satark-danger)]/20 p-3 rounded text-center">
                      {error}
                    </div>
                  )}
                </div>
              </div>

              {/* Trust Indicators */}
              <div className="pt-4 border-t border-[var(--satark-border-subtle)]">
                <ul className="text-[13px] font-medium text-[var(--satark-ink-muted)] space-y-2">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--satark-trust-blue)]"></span>
                    Temporary authenticated session
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--satark-trust-blue)]"></span>
                    Evidence remains isolated to your workspace
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--satark-trust-blue)]"></span>
                    You remain in control
                  </li>
                </ul>
              </div>
            </div>
          </PaperSurface>

          {/* Footer disclosure */}
          <p className="mt-8 text-center text-[11px] leading-relaxed text-white/40 max-w-sm mx-auto">
            Satark uses anonymous Supabase authentication for this demonstration. Clearing browser
            data or signing out may end this temporary session.
          </p>
        </div>
      </FloatingEvidencePaths>
    </div>
  );
};
