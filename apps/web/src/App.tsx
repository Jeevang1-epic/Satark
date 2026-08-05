import { Routes, Route } from 'react-router-dom';
import { Header } from './components/layout/Header.js';
import { HomePage } from './pages/HomePage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';

export function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F0] text-[#1C1917]">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className="border-t border-[#E7E2D6] py-6 text-center text-xs text-[#78716C]">
        <p>Satark — Multimodal Fraud Evidence Intelligence OS &bull; Team P-Well</p>
      </footer>
    </div>
  );
}
