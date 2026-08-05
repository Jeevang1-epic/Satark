import { ShieldCheck, Eye, Lock } from 'lucide-react';

export function TrustBadge() {
  return (
    <div className="bg-[#EBF2F7] border border-[#D5E3EE] rounded-xl p-4 text-xs space-y-2.5 max-w-xs shadow-xs">
      <div className="flex items-center gap-1.5 font-semibold text-[#1A4B75] uppercase tracking-wider text-[10px]">
        <ShieldCheck className="w-4 h-4 text-[#1A4B75]" />
        <span>Trusted By Design</span>
      </div>
      <div className="space-y-2 text-[#335C7D]">
        <div className="flex items-start gap-2">
          <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#2B6CB0]" />
          <div>
            <p className="font-medium text-[#1A4B75]">Evidence stays yours</p>
            <p className="text-[11px] text-[#4A7295]">End-to-end private & signed</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Eye className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#2B6CB0]" />
          <div>
            <p className="font-medium text-[#1A4B75]">Transparent reasoning</p>
            <p className="text-[11px] text-[#4A7295]">Every finding is fully traceable</p>
          </div>
        </div>
      </div>
    </div>
  );
}
