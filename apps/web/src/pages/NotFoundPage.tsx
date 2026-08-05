import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="py-16 text-center space-y-4">
      <h2 className="font-serif-title text-3xl text-[#1C1917]">Page Not Found</h2>
      <p className="text-sm text-[#78716C]">The requested route does not exist.</p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C85A17] text-white text-xs font-semibold hover:bg-[#B24D10] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to Satark Overview</span>
      </Link>
    </div>
  );
}
