import { SunMedium } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Header() {
  return (
    <header className="border-b border-[#E7E2D6] bg-[#FAF8F3]/80 backdrop-blur-xs sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex items-center gap-1.5">
            <span className="font-serif-title text-2xl font-bold tracking-tight text-[#1C1917]">
              Satark
            </span>
            <SunMedium className="w-5 h-5 text-[#C85A17] transition-transform group-hover:rotate-45" />
          </div>
          <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-[#EAE5D9] text-[#57534E] ml-1">
            Evidence Intelligence OS
          </span>
        </Link>

        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EBF7EE] text-[#15803D] font-medium border border-[#CDEED5]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] animate-pulse"></span>
            Phase 1 Foundation
          </span>
          <span className="text-[#78716C] font-mono-code text-[11px]">v0.1.0</span>
        </div>
      </div>
    </header>
  );
}
