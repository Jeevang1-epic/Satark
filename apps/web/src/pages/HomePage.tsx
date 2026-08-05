import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, RefreshCw, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import type { HealthData } from '@satark/contracts';
import { fetchHealth } from '../lib/api.js';
import { TrustBadge } from '../components/common/TrustBadge.js';

export function HomePage() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHealth();
      setHealth(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach Satark API');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative pt-4 pb-6">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF0E6] text-[#C85A17] text-xs font-semibold border border-[#F3DFC9]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Security, Privacy & Trust</span>
            </div>

            <h1 className="font-serif-title text-4xl sm:text-5xl lg:text-6xl text-[#1C1917] leading-[1.1] tracking-tight">
              Fraud arrives as a <br />
              <span className="italic font-normal">convincing story.</span> <br />
              <span className="text-[#C85A17]">Satark checks whether</span> <br />
              the evidence agrees.
            </h1>

            <div className="flex items-center gap-4 pt-2">
              <span className="font-handwritten text-xl text-[#78716C]">
                Our job: turn messy evidence into trusted clarity.
              </span>
            </div>
          </div>

          <div className="shrink-0">
            <TrustBadge />
          </div>
        </div>
      </section>

      {/* System Status & Architecture Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Live API Health Panel */}
        <div className="bg-[#FAF8F3] border border-[#E7E2D6] rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#EAE5D9] flex items-center justify-center text-[#57534E]">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-[#1C1917]">Satark API Health</h3>
                <p className="text-xs text-[#78716C]">Live backend connectivity verification</p>
              </div>
            </div>

            <button
              onClick={loadHealth}
              disabled={loading}
              className="p-1.5 rounded-lg border border-[#E7E2D6] hover:bg-[#F3EFE6] text-[#57534E] transition-colors disabled:opacity-50"
              title="Refresh Health"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {loading ? (
            <div className="py-8 flex items-center justify-center text-xs text-[#78716C]">
              Connecting to Satark API...
            </div>
          ) : error ? (
            <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FEE2E2] text-xs text-[#B91C1C] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Connection Error</p>
                <p className="text-[11px] opacity-90">{error}</p>
              </div>
            </div>
          ) : health ? (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#FFFFFF] border border-[#ECE7DB]">
                <span className="text-xs font-medium text-[#57534E]">System Status</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {health.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#ECE7DB]">
                  <p className="text-[10px] uppercase font-bold text-[#A8A29E]">Environment</p>
                  <p className="font-mono-code font-semibold text-[#1C1917] mt-0.5">
                    {health.environment}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#ECE7DB]">
                  <p className="text-[10px] uppercase font-bold text-[#A8A29E]">Uptime</p>
                  <p className="font-mono-code font-semibold text-[#1C1917] mt-0.5">
                    {health.uptimeSeconds}s
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Phase 1 Quality Gate Summary */}
        <div className="bg-[#FAF8F3] border border-[#E7E2D6] rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#EAE5D9] flex items-center justify-center text-[#57534E]">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-[#1C1917]">
                Phase 1 Architecture Foundation
              </h3>
              <p className="text-xs text-[#78716C]">Monorepo and contract verification</p>
            </div>
          </div>

          <ul className="space-y-2.5 pt-2 text-xs text-[#57534E]">
            <li className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FFFFFF] border border-[#ECE7DB]">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
              <span>
                <strong>Shared Contracts:</strong> Authoritative Zod envelopes & domain schemas
              </span>
            </li>
            <li className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FFFFFF] border border-[#ECE7DB]">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
              <span>
                <strong>Logging Privacy:</strong> Redacted Pino logging (zero sensitive data leaked)
              </span>
            </li>
            <li className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FFFFFF] border border-[#ECE7DB]">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
              <span>
                <strong>Modern Stack:</strong> Node 24 LTS, React 19, Vite, Tailwind CSS 4
              </span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
