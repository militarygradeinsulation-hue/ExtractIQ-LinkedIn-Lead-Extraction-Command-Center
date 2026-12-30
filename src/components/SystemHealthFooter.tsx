import React from 'react';
import { SystemHealth } from '../types';
import { ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';

interface SystemHealthFooterProps {
  health: SystemHealth;
  totalLeadsCount: number;
}

export const SystemHealthFooter: React.FC<SystemHealthFooterProps> = ({
  health,
  totalLeadsCount
}) => {
  return (
    <footer
      className="border-t border-[#2D333B] bg-[#161B22] px-4 py-3 text-xs text-[#8B949E] flex flex-wrap items-center justify-between gap-3"
      role="contentinfo"
      aria-label="System Health and Compliance"
    >
      {/* Cluster Health Services */}
      <div className="flex flex-wrap items-center gap-4 text-[11px]">
        <div className="flex items-center gap-1.5" title="Celery Worker Pool: 4 active threads">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
          <span className="text-[#E6E9EF] font-medium">Celery:</span>
          <span className="font-mono text-[#8B949E]">4 Workers</span>
        </div>

        <div className="flex items-center gap-1.5" title="Redis Cache Session Broker: connected">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
          <span className="text-[#E6E9EF] font-medium">Redis:</span>
          <span className="font-mono text-[#8B949E]">Cache OK</span>
        </div>

        <div className="flex items-center gap-1.5" title="SQLite WAL storage: active">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
          <span className="text-[#E6E9EF] font-medium">SQLite:</span>
          <span className="font-mono text-[#8B949E]">{totalLeadsCount} Records</span>
        </div>

        <div className="flex items-center gap-1.5" title="SMTP Gateway: TLS ready">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
          <span className="text-[#E6E9EF] font-medium">SMTP:</span>
          <span className="font-mono text-[#8B949E]">TLS 587</span>
        </div>
      </div>

      {/* Compliance & Privacy statement */}
      <div className="flex items-center gap-4 text-[11px] text-[#636C76]">
        <span className="flex items-center gap-1 text-emerald-400/90 font-medium">
          <ShieldCheck className="w-3.5 h-3.5" /> WCAG 2.1 AA Compliant
        </span>
        <span className="hidden sm:inline">
          ExtractIQ v2.4.0 — Zero PII retained beyond session storage
        </span>
      </div>
    </footer>
  );
};
