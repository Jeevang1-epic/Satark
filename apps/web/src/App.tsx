import { useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Header } from './components/layout/Header.js';
import { HomePage } from './pages/HomePage.js';
import { PrivacyPage } from './pages/PrivacyPage.js';
import { DemoPage } from './pages/DemoPage.js';
import { CheckPage } from './pages/CheckPage.js';
import { LiveCasePage } from './pages/LiveCasePage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';
import { MotionProvider } from './components/motion/MotionProvider.js';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace(/^#/, '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }

    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [pathname, hash]);

  return null;
}

export function App() {
  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[var(--satark-canvas)] text-[var(--satark-ink)] selection:bg-[var(--satark-highlight)]">
        <ScrollManager />
        <Header />
        <main className="flex-1 w-full mx-auto flex flex-col">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/demo" element={<DemoPage />} />
            <Route path="/check" element={<CheckPage />} />
            <Route path="/cases/:caseId" element={<LiveCasePage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <footer className="border-t border-[var(--satark-border)] bg-[var(--satark-paper-elevated)] py-7 text-xs text-[var(--satark-ink-muted)]">
          <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="font-editorial font-semibold text-sm text-[var(--satark-ink)]">
                Satark (सतर्क)
              </span>
              <span>&mdash;</span>
              <span>Multimodal Fraud Evidence Intelligence OS</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5 font-mono text-[11px]">
              <Link to="/demo" className="hover:text-[var(--satark-ink)] transition-colors">
                Demo Desk
              </Link>
              <Link to="/check" className="hover:text-[var(--satark-ink)] transition-colors">
                Live Check
              </Link>
              <Link to="/privacy" className="hover:text-[var(--satark-ink)] transition-colors">
                Privacy &amp; 1930
              </Link>
              <span className="text-[var(--satark-ink-faint)]">Zero Raw PII Logged</span>
            </div>
          </div>
        </footer>
      </div>
    </MotionProvider>
  );
}
