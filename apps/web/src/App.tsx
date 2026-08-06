import { Routes, Route } from 'react-router-dom';
import { Header } from './components/layout/Header.js';
import { HomePage } from './pages/HomePage.js';
import { PrivacyPage } from './pages/PrivacyPage.js';
import { DemoPage } from './pages/DemoPage.js';
import { CheckPage } from './pages/CheckPage.js';
import { LiveCasePage } from './pages/LiveCasePage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';
import { AuthPage } from './pages/AuthPage.js';
import { MotionProvider } from './components/motion/MotionProvider.js';
import { AuthProvider } from './features/auth/AuthProvider.js';
import { RequireAuth } from './components/layout/RequireAuth.js';

export function App() {
  return (
    <AuthProvider>
      <MotionProvider>
        <div className="min-h-screen flex flex-col bg-[var(--satark-canvas)] text-[var(--satark-ink)] selection:bg-[var(--satark-highlight)]">
          <Header />
          <main className="flex-1 w-full mx-auto">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route
                path="/demo"
                element={
                  <RequireAuth>
                    <DemoPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/check"
                element={
                  <RequireAuth>
                    <CheckPage />
                  </RequireAuth>
                }
              />
              <Route
                path="/cases/:caseId"
                element={
                  <RequireAuth>
                    <LiveCasePage />
                  </RequireAuth>
                }
              />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <footer className="border-t border-[var(--satark-border)] bg-[var(--satark-paper-elevated)] py-6 text-center text-xs text-[var(--satark-ink-muted)]">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
              <p>
                Satark (सतर्क) &mdash; Multimodal Fraud Evidence Intelligence OS &bull; Team The
                Nothing
              </p>
              <p className="font-mono text-[11px]">
                Theme #12 &bull; AI Security, Privacy &amp; Trust
              </p>
            </div>
          </footer>
        </div>
      </MotionProvider>
    </AuthProvider>
  );
}
