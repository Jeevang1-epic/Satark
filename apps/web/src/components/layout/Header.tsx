import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Play, UploadCloud, Menu, X } from 'lucide-react';
import { SatarkWordmark } from '../brand/SatarkWordmark.js';
import { Button } from '../ui/Button.js';

export const Header: React.FC = () => {
  const location = useLocation();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isRouteActive = (path: string) => {
    if (path === '/') return location.pathname === '/' && !location.hash;
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const openDrawer = () => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
    setDrawerOpen(false);
  };

  // Auto-close mobile navigation drawer whenever route/hash changes
  useEffect(() => {
    closeDrawer();
  }, [location.pathname, location.hash]);

  // Sync Escape / native close events + Safari backdrop light-dismiss fallback
  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    const handleClose = () => setDrawerOpen(false);
    const handleBackdropClick = (e: MouseEvent) => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) closeDrawer();
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('click', handleBackdropClick);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, []);

  const navLinkClass = (active: boolean) =>
    `relative py-1 text-sm transition-colors focus:outline-none focus-visible:underline whitespace-nowrap ${
      active
        ? 'text-[var(--satark-ink)] font-semibold after:absolute after:inset-x-0 after:-bottom-[1.15rem] after:h-[2px] after:bg-[var(--satark-signal-orange)]'
        : 'text-[var(--satark-ink-secondary)] hover:text-[var(--satark-ink)] font-medium'
    }`;

  return (
    <div className="satark-header-shell">
      <header className="satark-header-bar">
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <SatarkWordmark size="sm" showTagline={false} />

          {/* Desktop Primary Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            <Link
              to="/#how-it-works"
              className={navLinkClass(location.pathname === '/' && location.hash === '#how-it-works')}
            >
              How it works
            </Link>
            <Link
              to="/#trust"
              className={navLinkClass(location.pathname === '/' && location.hash === '#trust')}
            >
              Trust
            </Link>
            <Link
              to="/check"
              aria-current={isRouteActive('/check') ? 'page' : undefined}
              className={navLinkClass(isRouteActive('/check'))}
            >
              Live Ingestion
            </Link>
            <Link
              to="/privacy"
              aria-current={isRouteActive('/privacy') ? 'page' : undefined}
              className={navLinkClass(isRouteActive('/privacy'))}
            >
              Privacy
            </Link>
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <Button
              to="/check"
              variant="secondary"
              size="sm"
              icon={<UploadCloud className="w-3.5 h-3.5 text-[var(--satark-signal-orange)]" />}
              iconPosition="left"
            >
              New Live Case
            </Button>
            <Button
              to="/demo"
              variant="primary"
              size="sm"
              icon={<Play className="w-3.5 h-3.5 fill-current text-[var(--satark-signal-orange)]" />}
              iconPosition="left"
            >
              Run Demo Case
            </Button>
          </div>

          {/* Mobile Compact Actions + Menu Drawer Trigger */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <Button
              to="/demo"
              variant="primary"
              size="sm"
              icon={<Play className="w-3 h-3 fill-current text-[var(--satark-signal-orange)]" />}
              iconPosition="left"
              className="px-3"
            >
              Demo
            </Button>
            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="satark-mobile-drawer"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--satark-border-strong)] bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] hover:bg-[var(--satark-paper-muted)] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--satark-ink)]"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Native Accessible Mobile Navigation Drawer */}
      <dialog
        ref={drawerRef}
        id="satark-mobile-drawer"
        aria-label="Site navigation menu"
        className="satark-drawer"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        {drawerOpen && (
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-5 h-16 border-b border-[var(--satark-border)]">
              <SatarkWordmark size="sm" linkToHome={false} />
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[var(--satark-ink-secondary)] hover:text-[var(--satark-ink)] hover:bg-[var(--satark-paper-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
              {[
                { label: 'Overview', to: '/' },
                { label: 'How it works', to: '/#how-it-works' },
                { label: 'Trust principles', to: '/#trust' },
                { label: 'Live Ingestion', to: '/check' },
                { label: 'Seeded Demo Case', to: '/demo' },
                { label: 'Privacy & Authorities', to: '/privacy' },
              ].map((item) => {
                const active =
                  item.to === '/'
                    ? location.pathname === '/' && !location.hash
                    : item.to.startsWith('/#')
                      ? location.pathname === '/' && location.hash === item.to.slice(1)
                      : isRouteActive(item.to);

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={closeDrawer}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm transition-colors ${
                      active
                        ? 'bg-[var(--satark-paper-pure)] text-[var(--satark-ink)] font-semibold border border-[var(--satark-border-strong)]'
                        : 'text-[var(--satark-ink-secondary)] hover:bg-[var(--satark-paper-muted)] hover:text-[var(--satark-ink)] font-medium'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--satark-signal-orange)]" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[var(--satark-border)] space-y-2.5 bg-[var(--satark-canvas)]">
              <Button
                to="/check"
                variant="secondary"
                size="md"
                onClick={closeDrawer}
                icon={<UploadCloud className="w-4 h-4 text-[var(--satark-signal-orange)]" />}
                className="w-full"
              >
                New Live Case
              </Button>
              <Button
                to="/demo"
                variant="primary"
                size="md"
                onClick={closeDrawer}
                icon={<Play className="w-4 h-4 fill-current text-[var(--satark-signal-orange)]" />}
                className="w-full"
              >
                Run Demo Case
              </Button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
};
