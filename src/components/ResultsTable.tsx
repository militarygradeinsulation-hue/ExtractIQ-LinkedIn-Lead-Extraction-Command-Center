import React, { useState, useMemo } from 'react';
import { LeadRecord, QualityLevel, UserRole } from '../types';
import { Search, ExternalLink, Eye, Trash2, CheckCircle2, AlertCircle, ArrowUpDown, Target, Sparkles, ChevronDown, ChevronRight, ArrowRight, Cpu, Phone, Check } from 'lucide-react';

const formatExternalUrl = (url?: string): string => {
  if (!url) return '#';
  const cleaned = url.trim().replace(/^(https?:\/\/)+/i, 'https://');
  return /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
};

interface ResultsTableProps {
  leads: LeadRecord[];
  role: UserRole;
  onSelectLead: (lead: LeadRecord) => void;
  onDeleteLead: (leadId: string) => void;
  onDeleteSelected: (leadIds: string[]) => void;
  onExportFilteredCSV: (filtered: LeadRecord[]) => void;
  onExportFilteredJSON: (filtered: LeadRecord[]) => void;
  onPurgeMockLeads?: () => void;
}

export const ResultsTable: React.FC<ResultsTableProps> = ({
  leads,
  role,
  onSelectLead,
  onDeleteLead,
  onDeleteSelected,
  onExportFilteredCSV,
  onExportFilteredJSON,
  onPurgeMockLeads
}) => {
  const [search, setSearch] = useState('');
  const [qualityFilter, setQualityFilter] = useState<string>('all');
  const [industryFilter, setIndustryFilter] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortField, setSortField] = useState<'extractedAt' | 'qualityScore' | 'company' | 'name'>('extractedAt');
  const [sortAsc, setSortAsc] = useState(false);
  const [expandedRowIds, setExpandedRowIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'standard' | 'icp'>('standard');
  const [isBulkOutreachOpen, setIsBulkOutreachOpen] = useState(false);
  const [bulkOutreachLoading, setBulkOutreachLoading] = useState(false);
  const [bulkOutreachError, setBulkOutreachError] = useState<string | null>(null);
  const [bulkOutreachResults, setBulkOutreachResults] = useState<{ leadId: string; name: string; company: string; message: string }[]>([]);
  const [outreachTemplateType, setOutreachTemplateType] = useState<'linkedin_connection' | 'cold_email'>('linkedin_connection');
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [copiedLeadId, setCopiedLeadId] = useState<string | null>(null);

  const handleGenerateBulkOutreach = async () => {
    const selectedLeadRecords = filteredLeads.filter(l => selectedIds.has(l.id));
    if (selectedLeadRecords.length === 0) return;

    setBulkOutreachLoading(true);
    setBulkOutreachError(null);
    try {
      const res = await fetch('/api/generate-outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leads: selectedLeadRecords, templateType: outreachTemplateType })
      });
      const data = await res.json();
      if (res.ok && data.outreach) {
        setBulkOutreachResults(data.outreach);
        setIsBulkOutreachOpen(true);
      } else {
        setBulkOutreachError(data.error || 'Failed to generate outreach');
      }
    } catch (e: any) {
      setBulkOutreachError('Error generating bulk outreach: ' + e.message);
    } finally {
      setBulkOutreachLoading(false);
    }
  };

  const mockCount = useMemo(() => leads.filter(l => l.id.startsWith('lead-') || !l.icpFitRationale).length, [leads]);

  // Derive unique industries for filter dropdown
  const industries = useMemo(() => {
    const set = new Set<string>();
    leads.forEach(l => {
      if (l.industry) set.add(l.industry);
    });
    return Array.from(set).sort();
  }, [leads]);

  // Filtered & Sorted leads
  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const q = search.toLowerCase();
      const contactName = `${lead.firstName || ''} ${lead.lastName || ''}`.toLowerCase();
      const company = (lead.company || '').toLowerCase();
      const industry = (lead.industry || '').toLowerCase();
      const matchText = `${contactName} ${company} ${industry} ${lead.jobTitle || ''} ${lead.city || ''} ${lead.linkedinUrl || ''} ${lead.icpFitRationale || ''} ${lead.targetPersona || ''}`.toLowerCase();
      if (search && !matchText.includes(q)) return false;
      if (qualityFilter !== 'all' && lead.quality !== qualityFilter) return false;
      if (industryFilter !== 'all' && lead.industry !== industryFilter) return false;
      return true;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortField === 'extractedAt') comparison = (a.extractedAt || 0) - (b.extractedAt || 0);
      else if (sortField === 'qualityScore') comparison = (a.qualityScore || 0) - (b.qualityScore || 0);
      else if (sortField === 'company') comparison = (a.company || '').localeCompare(b.company || '');
      else if (sortField === 'name') comparison = `${a.lastName || ''} ${a.firstName || ''}`.localeCompare(`${b.lastName || ''} ${b.firstName || ''}`);
      return sortAsc ? comparison : -comparison;
    });
  }, [leads, search, qualityFilter, industryFilter, sortField, sortAsc]);

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredLeads.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredLeads.map(l => l.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const toggleExpandRow = (id: string) => {
    const next = new Set(expandedRowIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedRowIds(next);
  };

  const handleSort = (field: 'extractedAt' | 'qualityScore' | 'company' | 'name') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const canExport = role === 'admin' || role === 'analyst';
  const canDelete = role === 'admin';

  return (
    <div className="flex flex-col">
      {/* Mock Data Warning Banner if mock records exist */}
      {mockCount > 0 && onPurgeMockLeads && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-300">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Database contains <strong>{mockCount}</strong> simulated demo/mock record(s). Purge them to keep only live web extractions.
            </span>
          </div>
          <button
            onClick={onPurgeMockLeads}
            className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 text-[11px] font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Trash2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Purge Mock Leads ({mockCount})</span>
          </button>
        </div>
      )}

      {/* Bulk Outreach Action Banner */}
      {selectedIds.size > 0 && (
        <div className="bg-blue-600/20 border-b border-blue-500/40 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-blue-200">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              <strong>{selectedIds.size}</strong> lead(s) selected for AI outreach generation.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={outreachTemplateType}
              onChange={e => setOutreachTemplateType(e.target.value as any)}
              className="bg-[#0E1116] border border-blue-500/40 text-xs text-white px-2 py-1 rounded"
            >
              <option value="linkedin_connection">LinkedIn Connection Note</option>
              <option value="cold_email">Cold Email Template</option>
            </select>
            <button
              onClick={handleGenerateBulkOutreach}
              disabled={bulkOutreachLoading}
              className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded shadow-sm inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
              <span>{bulkOutreachLoading ? 'Generating...' : 'Generate AI Outreach'}</span>
            </button>
            <button
              onClick={() => {
                setSelectedIds(new Set());
                setConfirmBulkDelete(false);
                setBulkOutreachError(null);
              }}
              className="text-[#8B949E] hover:text-white px-2 py-1 font-medium"
            >
              Clear
            </button>
          </div>
          {bulkOutreachError && (
            <div className="w-full text-[11px] text-rose-300 bg-rose-500/15 border border-rose-500/30 rounded px-2.5 py-1.5 flex items-center justify-between">
              <span>{bulkOutreachError}</span>
              <button onClick={() => setBulkOutreachError(null)} className="text-rose-200 hover:text-white ml-2">✕</button>
            </div>
          )}
        </div>
      )}

      {/* Table Toolbar */}
      <div className="p-3 border-b border-[#2D333B] bg-[#161B22] flex flex-wrap items-center justify-between gap-3">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          <div className="relative flex-1 min-w-[160px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8B949E]" />
            <input
              type="text"
              placeholder="Search by company name, contact name, or industry..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] pl-8 pr-3 py-1.5 rounded focus:border-blue-500 focus:outline-none"
            />
          </div>

          <select
            value={qualityFilter}
            onChange={e => setQualityFilter(e.target.value)}
            className="bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] px-2.5 py-1.5 rounded focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Hygiene Quality</option>
            <option value="high">High Quality (Score &gt;= 80)</option>
            <option value="medium">Medium Quality (50-79)</option>
            <option value="low">Flagged / Low (&lt; 50)</option>
          </select>

          <select
            value={industryFilter}
            onChange={e => setIndustryFilter(e.target.value)}
            className="bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] px-2.5 py-1.5 rounded focus:border-blue-500 focus:outline-none max-w-[160px]"
          >
            <option value="all">All Industries</option>
            {industries.map(ind => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center rounded bg-[#0E1116] border border-[#2D333B] p-0.5 text-[11px]">
            <button
              onClick={() => setViewMode('standard')}
              className={`px-2 py-1 rounded transition-colors ${
                viewMode === 'standard' ? 'bg-[#1C2128] text-white font-medium' : 'text-[#8B949E] hover:text-white'
              }`}
            >
              Standard
            </button>
            <button
              onClick={() => setViewMode('icp')}
              className={`px-2 py-1 rounded transition-colors flex items-center gap-1 ${
                viewMode === 'icp' ? 'bg-blue-600/30 text-blue-300 font-medium' : 'text-[#8B949E] hover:text-white'
              }`}
            >
              <Target className="w-3 h-3 text-blue-400" />
              <span>ICP Intelligence</span>
            </button>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && canDelete && (
            confirmBulkDelete ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    onDeleteSelected(Array.from(selectedIds));
                    setSelectedIds(new Set());
                    setConfirmBulkDelete(false);
                  }}
                  className="px-2.5 py-1 text-xs rounded bg-rose-600 hover:bg-rose-500 text-white font-semibold flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Confirm Delete ({selectedIds.size})</span>
                </button>
                <button
                  onClick={() => setConfirmBulkDelete(false)}
                  className="px-2 py-1 text-xs rounded bg-[#1C2128] hover:bg-[#2D333B] border border-[#2D333B] text-[#8B949E] hover:text-white"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmBulkDelete(true)}
                className="px-2.5 py-1 text-xs rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete ({selectedIds.size})</span>
              </button>
            )
          )}

          <div className="flex items-center gap-1">
            <button
              onClick={() => onExportFilteredCSV(filteredLeads)}
              disabled={!canExport || filteredLeads.length === 0}
              className="px-2.5 py-1 text-xs rounded bg-[#1C2128] hover:bg-[#2D333B] disabled:opacity-40 border border-[#2D333B] text-[#E6E9EF] font-medium transition-colors"
              title={canExport ? 'Export filtered records to CSV' : 'Export restricted for Viewer role'}
            >
              CSV
            </button>
            <button
              onClick={() => onExportFilteredJSON(filteredLeads)}
              disabled={!canExport || filteredLeads.length === 0}
              className="px-2.5 py-1 text-xs rounded bg-[#1C2128] hover:bg-[#2D333B] disabled:opacity-40 border border-[#2D333B] text-[#E6E9EF] font-medium transition-colors"
              title={canExport ? 'Export filtered records to JSON' : 'Export restricted for Viewer role'}
            >
              JSON
            </button>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto max-h-[520px]">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-[#161B22] sticky top-0 z-10 border-b border-[#2D333B]">
            <tr>
              <th className="py-2 px-3 w-8">
                <input
                  type="checkbox"
                  checked={filteredLeads.length > 0 && selectedIds.size === filteredLeads.length}
                  onChange={toggleSelectAll}
                  className="rounded border-[#2D333B] bg-[#0E1116] accent-blue-500 cursor-pointer"
                />
              </th>
              <th className="py-2 px-1 w-6"></th>
              <th
                onClick={() => handleSort('qualityScore')}
                className="py-2 px-3 font-semibold text-[10px] text-[#8B949E] uppercase tracking-wider cursor-pointer hover:text-white"
              >
                <div className="flex items-center gap-1">
                  <span>Score</span>
                  <ArrowUpDown className="w-3 h-3 opacity-60" />
                </div>
              </th>
              <th
                onClick={() => handleSort('name')}
                className="py-2 px-3 font-semibold text-[10px] text-[#8B949E] uppercase tracking-wider cursor-pointer hover:text-white"
              >
                <div className="flex items-center gap-1">
                  <span>Decision Maker</span>
                  <ArrowUpDown className="w-3 h-3 opacity-60" />
                </div>
              </th>
              <th className="py-2 px-3 font-semibold text-[10px] text-[#8B949E] uppercase tracking-wider">
                Job Title
              </th>
              <th
                onClick={() => handleSort('company')}
                className="py-2 px-3 font-semibold text-[10px] text-[#8B949E] uppercase tracking-wider cursor-pointer hover:text-white"
              >
                <div className="flex items-center gap-1">
                  <span>Company & Domain</span>
                  <ArrowUpDown className="w-3 h-3 opacity-60" />
                </div>
              </th>
              {viewMode === 'icp' ? (
                <>
                  <th className="py-2 px-3 font-semibold text-[10px] text-blue-400 uppercase tracking-wider min-w-[220px]">
                    🎯 Why Contact (ICP Fit)
                  </th>
                  <th className="py-2 px-3 font-semibold text-[10px] text-purple-400 uppercase tracking-wider min-w-[180px]">
                    👤 Who to Contact
                  </th>
                  <th className="py-2 px-3 font-semibold text-[10px] text-emerald-400 uppercase tracking-wider min-w-[220px]">
                    ⚡ Recommended Next Step
                  </th>
                </>
              ) : (
                <>
                  <th className="py-2 px-3 font-semibold text-[10px] text-[#8B949E] uppercase tracking-wider">
                    Industry
                  </th>
                  <th className="py-2 px-3 font-semibold text-[10px] text-[#8B949E] uppercase tracking-wider">
                    Location
                  </th>
                  <th className="py-2 px-3 font-semibold text-[10px] text-[#8B949E] uppercase tracking-wider">
                    LinkedIn URL
                  </th>
                </>
              )}
              <th className="py-2 px-3 font-semibold text-[10px] text-[#8B949E] uppercase tracking-wider text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2D333B]/40">
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={viewMode === 'icp' ? 10 : 9} className="py-16 text-center text-[#8B949E]">
                  <div className="max-w-md mx-auto flex flex-col items-center">
                    <Target className="w-8 h-8 text-blue-400 mb-2 opacity-60" />
                    <p className="text-sm font-semibold text-white">No Leads in Database</p>
                    <p className="text-xs text-[#8B949E] mt-1 text-center">
                      Demo records were removed. Use the sidebar button <strong>"Webscrape & Extract ICP Leads"</strong> to find verified companies and decision makers with real outreach intelligence.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredLeads.map(lead => {
                const isSelected = selectedIds.has(lead.id);
                const isExpanded = expandedRowIds.has(lead.id);
                return (
                  <React.Fragment key={lead.id}>
                    <tr
                      className={`hover:bg-blue-500/[0.04] transition-colors group ${
                        isSelected ? 'bg-blue-500/[0.08]' : ''
                      }`}
                    >
                      <td className="py-2 px-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(lead.id)}
                          className="rounded border-[#2D333B] bg-[#0E1116] accent-blue-500 cursor-pointer"
                        />
                      </td>
                      <td className="py-2 px-1">
                        <button
                          onClick={() => toggleExpandRow(lead.id)}
                          className="text-[#8B949E] hover:text-white p-0.5 rounded"
                          title="Toggle ICP Intelligence breakdown"
                        >
                          {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        {lead.quality === 'high' ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3" /> {lead.qualityScore}
                          </span>
                        ) : lead.quality === 'medium' ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                            <AlertCircle className="w-3 h-3" /> {lead.qualityScore}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                            <AlertCircle className="w-3 h-3" /> {lead.qualityScore}
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 font-medium text-white whitespace-nowrap">
                        <div>{lead.firstName} {lead.lastName}</div>
                        {lead.phone && (
                          <div className="text-[10px] font-mono text-emerald-400/90 flex items-center gap-1 mt-0.5">
                            <Phone className="w-2.5 h-2.5 shrink-0" />
                            <span>{lead.phone}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-2 px-3 text-[#E6E9EF] whitespace-nowrap">
                        {lead.jobTitle}
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-[#E6E9EF] font-medium">{lead.company}</span>
                          {lead.companyDomain && (
                            <span className="text-[10px] font-mono text-[#8B949E] hover:text-blue-400">
                              {lead.companyDomain}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* ICP View Columns */}
                      {viewMode === 'icp' ? (
                        <>
                          <td className="py-2 px-3 text-[#E6E9EF] max-w-[240px]">
                            <p className="line-clamp-2 text-[11px] leading-tight text-blue-200/90" title={lead.icpFitRationale}>
                              {lead.icpFitRationale || 'Matches target ICP profile'}
                            </p>
                          </td>
                          <td className="py-2 px-3 text-[#E6E9EF] max-w-[180px]">
                            <p className="line-clamp-2 text-[11px] leading-tight text-purple-200/90" title={lead.targetPersona}>
                              {lead.targetPersona || lead.jobTitle}
                            </p>
                          </td>
                          <td className="py-2 px-3 text-[#E6E9EF] max-w-[240px]">
                            <p className="line-clamp-2 text-[11px] leading-tight text-emerald-300" title={lead.nextStepAction}>
                              {lead.nextStepAction || 'Connect on LinkedIn'}
                            </p>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="py-2 px-3 text-[#8B949E] whitespace-nowrap">
                            {lead.industry}
                          </td>
                          <td className="py-2 px-3 text-[#8B949E] whitespace-nowrap">
                            {lead.city || <span className="text-amber-400/80 italic">Unverified</span>}
                          </td>
                          <td className="py-2 px-3 font-mono text-[11px] text-blue-400/90 whitespace-nowrap max-w-[180px] truncate">
                            <a
                              href={formatExternalUrl(lead.linkedinUrl)}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:underline flex items-center gap-1 text-blue-400"
                              title={formatExternalUrl(lead.linkedinUrl)}
                            >
                              <span className="truncate">{lead.linkedinUrl}</span>
                              <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                            </a>
                          </td>
                        </>
                      )}

                      <td className="py-2 px-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100">
                          <button
                            onClick={() => onSelectLead(lead)}
                            className="p-1 rounded bg-[#1C2128] hover:bg-[#2D333B] text-[#8B949E] hover:text-white transition-colors"
                            title="Inspect Lead & ICP Intelligence Dossier"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {canDelete && (
                            <button
                              onClick={() => onDeleteLead(lead.id)}
                              className="p-1 rounded bg-[#1C2128] hover:bg-rose-500/20 text-[#8B949E] hover:text-rose-400 transition-colors"
                              title="Delete Lead"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>

                    {/* Expandable ICP Sub-Row */}
                    {isExpanded && (
                      <tr className="bg-[#0E1116]/80 border-b border-[#2D333B]">
                        <td colSpan={viewMode === 'icp' ? 10 : 9} className="py-3 px-6">
                          <div className="p-3 rounded bg-gradient-to-r from-blue-950/20 via-[#161B22] to-purple-950/20 border border-blue-500/30 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                            <div>
                              <div className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                                <Target className="w-3 h-3" /> Why Contact (ICP Fit)
                              </div>
                              <p className="text-white leading-relaxed text-[11px]">
                                {lead.icpFitRationale || 'Matches strategic freight and supply chain decision-maker criteria.'}
                              </p>
                            </div>

                            <div>
                              <div className="text-[10px] font-bold text-purple-400 uppercase tracking-wider mb-1">
                                👤 Who to Contact & Persona
                              </div>
                              <p className="text-white leading-relaxed text-[11px]">
                                {lead.targetPersona || `${lead.firstName} ${lead.lastName} (${lead.jobTitle})`}
                              </p>
                              {lead.phone && (
                                <div className="mt-1 font-mono text-[10px] text-emerald-400 flex items-center gap-1">
                                  <Phone className="w-3 h-3 shrink-0" />
                                  <span>{lead.phone}</span>
                                </div>
                              )}
                              {lead.companyDomain && (
                                <div className="mt-1 font-mono text-[10px] text-[#8B949E]">
                                  Domain: <span className="text-blue-400">{lead.companyDomain}</span>
                                </div>
                              )}
                            </div>

                            <div>
                              <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                                <ArrowRight className="w-3 h-3" /> Recommended Next Outreach Move
                              </div>
                              <p className="text-emerald-300 leading-relaxed text-[11px]">
                                {lead.nextStepAction || 'Connect via LinkedIn referencing carrier capacity and route efficiency.'}
                              </p>
                              {lead.sourceUrl && (
                                <a
                                  href={formatExternalUrl(lead.sourceUrl)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-blue-400 hover:underline truncate max-w-full"
                                >
                                  <span>Verify Web Source Link</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>

                          {(lead.linkedinSummary || (lead.techStack && lead.techStack.length > 0)) && (
                            <div className="mt-2.5 pt-2.5 border-t border-[#2D333B] grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-[#161B22]/50 p-2.5 rounded border border-[#2D333B]/50">
                              {lead.linkedinSummary && (
                                <div>
                                  <div className="text-[10px] font-bold text-purple-400 uppercase tracking-wider mb-0.5 flex items-center gap-1">
                                    <Sparkles className="w-3 h-3 text-purple-400" /> LinkedIn Summary & Background
                                  </div>
                                  <p className="text-white text-[11px] leading-relaxed italic">"{lead.linkedinSummary}"</p>
                                </div>
                              )}
                              {lead.techStack && lead.techStack.length > 0 && (
                                <div>
                                  <div className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                                    <Cpu className="w-3 h-3 text-blue-400" /> Verified Logistics Tech Stack
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {lead.techStack.map((tech, i) => (
                                      <span key={i} className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-blue-500/10 text-blue-300 border border-blue-500/20">
                                        {tech}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer info */}
      <div className="p-2.5 px-3 bg-[#161B22] border-t border-[#2D333B] flex items-center justify-between text-[11px] text-[#8B949E]">
        <span>
          Showing <strong className="text-white">{filteredLeads.length}</strong> of{' '}
          <strong className="text-white">{leads.length}</strong> total leads in Cloud Memory
        </span>
        <div className="flex items-center gap-3">
          <span>{selectedIds.size} row(s) selected</span>
          <span className="text-[#636C76]">● Live Firestore Synchronized</span>
        </div>
      </div>

      {/* Bulk Outreach Modal */}
      {isBulkOutreachOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#161B22] border border-[#2D333B] rounded-lg max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#2D333B]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <h3 className="text-sm font-semibold text-white">AI Generated Bulk Outreach Templates</h3>
              </div>
              <button
                onClick={() => setIsBulkOutreachOpen(false)}
                className="text-[#8B949E] hover:text-white text-sm font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-4">
              <p className="text-xs text-[#8B949E]">
                Personalized templates generated by Gemini AI referencing each prospect's tech stack and role:
              </p>

              {bulkOutreachResults.map((item, idx) => (
                <div key={idx} className="bg-[#0E1116] border border-[#2D333B] rounded p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-xs text-white">{item.name}</span>
                      <span className="text-[11px] text-[#8B949E] ml-2">({item.company})</span>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(item.message);
                        setCopiedLeadId(item.leadId);
                        setTimeout(() => setCopiedLeadId(prev => prev === item.leadId ? null : prev), 2000);
                      }}
                      className="px-2 py-1 text-[11px] rounded bg-blue-600/20 text-blue-300 border border-blue-500/30 hover:bg-blue-600/30 transition-colors inline-flex items-center gap-1"
                    >
                      {copiedLeadId === item.leadId ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <span>Copy Message</span>
                      )}
                    </button>
                  </div>
                  <div className="bg-[#161B22] p-2.5 rounded border border-[#2D333B] text-xs font-mono text-[#E6E9EF] whitespace-pre-wrap">
                    {item.message}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-[#2D333B] bg-[#161B22] flex justify-end">
              <button
                onClick={() => setIsBulkOutreachOpen(false)}
                className="px-4 py-1.5 bg-[#2D333B] hover:bg-[#444c56] text-white text-xs font-medium rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
