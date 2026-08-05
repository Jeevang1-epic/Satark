import { Routes, Route } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { HomePage } from './pages/HomePage';
import { PrivacyPage } from './pages/PrivacyPage';
import { DemoPage } from './pages/DemoPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { MotionProvider } from './components/motion/MotionProvider';

export function App() {
  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[var(--satark-canvas)] text-[var(--satark-ink)] selection:bg-[var(--satark-highlight)]">
        <Header />
        <main className="flex-1 w-full mx-auto">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/demo" element={<DemoPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <footer className="border-t border-[var(--satark-border)] bg-[var(--satark-paper-elevated)] py-6 text-center text-xs text-[var(--satark-ink-muted)]">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>
              Satark (सतर्क) &mdash; Multimodal Fraud Evidence Intelligence OS &bull; Team P-Well
            </p>
            <p className="font-mono text-[11px]">
              Theme #12 &bull; AI Security, Privacy &amp; Trust
            </p>
          </div>
        </footer>
      </div>
    </MotionProvider>
  );
}
