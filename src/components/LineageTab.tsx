import React, { useState } from 'react';
import { LineageEntry, UserRole } from '../types';
import { History, Download, Copy, Check, Filter, Terminal, Shield } from 'lucide-react';

interface LineageTabProps {
  lineage: LineageEntry[];
  role: UserRole;
  onClearLineage: () => void;
  onDownloadAudit: () => void;
}

export const LineageTab: React.FC<LineageTabProps> = ({
  lineage,
  role,
  onClearLineage,
  onDownloadAudit
}) => {
  const [copied, setCopied] = useState(false);
  const [filterAction, setFilterAction] = useState<string>('all');

  const filtered = lineage.filter(e => {
    if (filterAction !== 'all' && e.action !== filterAction) return false;
    return true;
  });

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(lineage, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = (status: LineageEntry['status']) => {
    switch (status) {
      case 'success':
        return <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">SUCCESS</span>;
      case 'warning':
        return <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-400 border border-amber-500/20">WARNING</span>;
      case 'error':
        return <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-rose-500/15 text-rose-400 border border-rose-500/20">ERROR</span>;
      default:
        return <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-blue-500/15 text-blue-400 border border-blue-500/20">INFO</span>;
    }
  };

  return (
    <div className="p-4 flex flex-col gap-3">
      {/* Lineage Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#2D333B]">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-semibold text-white uppercase tracking-wider">
            Data Lineage & Compliance Audit Trail
          </h3>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1C2128] text-[#8B949E] border border-[#2D333B]">
            {filtered.length} Recorded Events
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterAction}
            onChange={e => setFilterAction(e.target.value)}
            className="bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] px-2.5 py-1 rounded focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Event Types</option>
            <option value="lead_extracted">Lead Extracted</option>
            <option value="lead_deduplicated">Deduplication Caught</option>
            <option value="batch_start">Batch Invocations</option>
            <option value="export_generated">Export Events</option>
            <option value="alert_dispatched">Alert Triggers</option>
          </select>

          <button
            onClick={copyToClipboard}
            className="px-2.5 py-1 text-xs rounded bg-[#1C2128] hover:bg-[#2D333B] border border-[#2D333B] text-[#E6E9EF] flex items-center gap-1 transition-colors"
            title="Copy audit log as JSON"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy JSON'}</span>
          </button>

          <button
            onClick={onDownloadAudit}
            className="px-2.5 py-1 text-xs rounded bg-blue-600 hover:bg-blue-500 text-white font-medium flex items-center gap-1 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Audit</span>
          </button>
        </div>
      </div>

      {/* Log list */}
      <div className="max-h-[420px] overflow-y-auto space-y-1.5 font-mono text-xs pr-1">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-[#8B949E]">
            <p>No lineage events recorded yet.</p>
            <p className="text-[11px] text-[#636C76] mt-1">Actions taken during extraction and filtering will appear here automatically.</p>
          </div>
        ) : (
          filtered.map(entry => (
            <div
              key={entry.id}
              className="p-2.5 rounded bg-[#0E1116] border border-[#2D333B] hover:border-[#444c56] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-start sm:items-center gap-2">
                <span className="text-[11px] text-[#636C76] shrink-0">
                  {new Date(entry.timestamp).toISOString().replace('T', ' ').substring(0, 19)}
                </span>
                {getStatusBadge(entry.status)}
                <span className="font-semibold text-white text-[11px]">
                  {entry.action.replace('_', ' ').toUpperCase()}
                </span>
                <span className="text-[#8B949E] text-[11px] line-clamp-1">
                  {entry.message}
                </span>
              </div>

              <div className="flex items-center gap-3 shrink-0 text-[10px] text-[#636C76]">
                {entry.leadName && (
                  <span className="text-blue-400/90 truncate max-w-[140px]">
                    {entry.leadName}
                  </span>
                )}
                <span className="px-1.5 py-0.5 rounded bg-[#1C2128] border border-[#2D333B] text-[#8B949E]">
                  by {entry.operator}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
