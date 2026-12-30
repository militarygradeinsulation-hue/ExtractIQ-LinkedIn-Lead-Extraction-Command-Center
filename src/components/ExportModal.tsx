import React, { useState } from 'react';
import { LeadRecord, LineageEntry, UserRole } from '../types';
import { FileText, FileSpreadsheet, Code2, ShieldAlert, Printer, Check, Download, X } from 'lucide-react';

interface ExportModalProps {
  leads: LeadRecord[];
  lineage: LineageEntry[];
  role: UserRole;
  dupesRemoved: number;
  onExportCSV: () => void;
  onExportJSON: () => void;
  onDownloadAudit: () => void;
}

export const ExportActionZone: React.FC<ExportModalProps> = ({
  leads,
  lineage,
  role,
  dupesRemoved,
  onExportCSV,
  onExportJSON,
  onDownloadAudit
}) => {
  const [showPdfDossier, setShowPdfDossier] = useState(false);

  const canExport = role === 'admin' || role === 'analyst';

  const handlePrintDossier = () => {
    window.print();
  };

  return (
    <div className="bg-[#161B22] border border-[#2D333B] rounded p-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2D333B]/70">
        <div>
          <span className="font-semibold text-xs tracking-tight text-white uppercase">
            Export Action Zone & Compliance Archival
          </span>
          <p className="text-[11px] text-[#8B949E]">
            Export cleansed lead datasets into standard CRM and data warehouse formats
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-[#8B949E]">RBAC Authorization:</span>
          {canExport ? (
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Export Unlocked ({role.toUpperCase()})
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center gap-1">
              <ShieldAlert className="w-3 h-3" /> Viewer Restricted
            </span>
          )}
        </div>
      </div>

      {/* Export Buttons Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
        <button
          onClick={onExportCSV}
          disabled={!canExport || leads.length === 0}
          className="p-3 rounded bg-[#0E1116] hover:bg-[#1C2128] border border-[#2D333B] hover:border-[#444c56] disabled:opacity-40 disabled:cursor-not-allowed text-left transition-colors flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] font-mono text-[#8B949E]">.csv</span>
          </div>
          <div className="mt-2">
            <div className="text-xs font-semibold text-white group-hover:text-emerald-400 transition-colors">
              Export CSV
            </div>
            <div className="text-[10px] text-[#8B949E]">CRM ready (Salesforce, HubSpot)</div>
          </div>
        </button>

        <button
          onClick={onExportJSON}
          disabled={!canExport || leads.length === 0}
          className="p-3 rounded bg-[#0E1116] hover:bg-[#1C2128] border border-[#2D333B] hover:border-[#444c56] disabled:opacity-40 disabled:cursor-not-allowed text-left transition-colors flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <Code2 className="w-4 h-4 text-blue-400" />
            <span className="text-[10px] font-mono text-[#8B949E]">.json</span>
          </div>
          <div className="mt-2">
            <div className="text-xs font-semibold text-white group-hover:text-blue-400 transition-colors">
              Export JSON
            </div>
            <div className="text-[10px] text-[#8B949E]">Structured payload for pipelines</div>
          </div>
        </button>

        <button
          onClick={() => setShowPdfDossier(true)}
          disabled={!canExport || leads.length === 0}
          className="p-3 rounded bg-[#0E1116] hover:bg-[#1C2128] border border-blue-500/40 hover:border-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-left transition-colors flex flex-col justify-between group bg-gradient-to-br from-blue-500/5 to-transparent"
        >
          <div className="flex items-center justify-between">
            <FileText className="w-4 h-4 text-blue-400" />
            <span className="text-[10px] font-mono text-blue-400 font-semibold">PDF Dossier</span>
          </div>
          <div className="mt-2">
            <div className="text-xs font-semibold text-white group-hover:text-blue-400 transition-colors">
              Executive PDF Report
            </div>
            <div className="text-[10px] text-[#8B949E]">Printable audit summary report</div>
          </div>
        </button>

        <button
          onClick={onDownloadAudit}
          disabled={lineage.length === 0}
          className="p-3 rounded bg-[#0E1116] hover:bg-[#1C2128] border border-[#2D333B] hover:border-[#444c56] disabled:opacity-40 disabled:cursor-not-allowed text-left transition-colors flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <Download className="w-4 h-4 text-amber-400" />
            <span className="text-[10px] font-mono text-[#8B949E]">Audit Log</span>
          </div>
          <div className="mt-2">
            <div className="text-xs font-semibold text-white group-hover:text-amber-400 transition-colors">
              API Audit Log
            </div>
            <div className="text-[10px] text-[#8B949E]">Full compliance lineage JSON</div>
          </div>
        </button>
      </div>

      {/* PDF Dossier Modal / Printable View */}
      {showPdfDossier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-white text-slate-900 w-full max-w-3xl rounded shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal actions */}
            <div className="px-5 py-3 border-b border-slate-200 bg-slate-100 flex items-center justify-between no-print">
              <span className="font-semibold text-sm text-slate-800">Printable Executive Lead Dossier Preview</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrintDossier}
                  className="px-3 py-1.5 text-xs rounded bg-blue-600 hover:bg-blue-700 text-white font-medium flex items-center gap-1.5 shadow"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save as PDF</span>
                </button>
                <button
                  onClick={() => setShowPdfDossier(false)}
                  className="p-1 rounded text-slate-500 hover:text-slate-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Content */}
            <div className="p-8 overflow-y-auto space-y-6 text-xs text-slate-700">
              {/* Header */}
              <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">ExtractIQ — Executive Lead Report</h1>
                  <p className="text-slate-500 text-xs mt-1">LinkedIn Logistics & Transportation Lead Intelligence</p>
                </div>
                <div className="text-right text-[11px] text-slate-500 font-mono">
                  <div>Date: {new Date().toLocaleDateString()}</div>
                  <div>Operator: {role.toUpperCase()}</div>
                  <div>Status: Compliant / Cleaned</div>
                </div>
              </div>

              {/* Stats overview */}
              <div className="grid grid-cols-4 gap-4 p-4 bg-slate-50 border border-slate-200 rounded">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-500">Total Leads</div>
                  <div className="text-xl font-bold font-mono text-slate-900">{leads.length}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-500">High Quality</div>
                  <div className="text-xl font-bold font-mono text-emerald-600">
                    {leads.filter(l => l.quality === 'high').length}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-500">Flagged/Review</div>
                  <div className="text-xl font-bold font-mono text-amber-600">
                    {leads.filter(l => l.quality !== 'high').length}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-500">Dupes Prevented</div>
                  <div className="text-xl font-bold font-mono text-rose-600">{dupesRemoved}</div>
                </div>
              </div>

              {/* Lead Table */}
              <div>
                <h3 className="font-bold text-slate-900 text-sm mb-2">Sample Extracted & Cleansed Records (Top 25)</h3>
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-300 text-slate-600 uppercase text-[9px] font-bold">
                      <th className="py-1.5">Score</th>
                      <th className="py-1.5">Full Name</th>
                      <th className="py-1.5">Job Title</th>
                      <th className="py-1.5">Standardized Company</th>
                      <th className="py-1.5">Industry</th>
                      <th className="py-1.5">Location</th>
                      <th className="py-1.5">LinkedIn Profile</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {leads.slice(0, 25).map(l => (
                      <tr key={l.id}>
                        <td className="py-1.5 font-bold font-mono">{l.qualityScore}%</td>
                        <td className="py-1.5 font-medium text-slate-900">{l.firstName} {l.lastName}</td>
                        <td className="py-1.5 text-slate-800">{l.jobTitle}</td>
                        <td className="py-1.5 text-slate-800 font-medium">{l.company}</td>
                        <td className="py-1.5 text-slate-600">{l.industry}</td>
                        <td className="py-1.5 text-slate-600">{l.city || 'N/A'}</td>
                        <td className="py-1.5 font-mono text-[10px] text-blue-600">{l.linkedinUrl}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Compliance & Hygiene declaration */}
              <div className="border-t border-slate-200 pt-4 text-[10px] text-slate-500 flex justify-between items-center">
                <span>Verified with RapidFuzz (Token Sort Ratio &gt;= 92%) and strict Pydantic V2 schemas.</span>
                <span>No PII retained outside local session. ExtractIQ Engine.</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
