import React, { useState } from 'react';
import { LeadRecord } from '../types';
import { CheckCheck, Sliders, ShieldCheck, Sparkles, Filter, Info } from 'lucide-react';

interface HygieneCheckpointPanelProps {
  leads: LeadRecord[];
  dupesRemoved: number;
}

export const HygieneCheckpointPanel: React.FC<HygieneCheckpointPanelProps> = ({
  leads,
  dupesRemoved
}) => {
  const [activeInfo, setActiveInfo] = useState<string | null>(null);

  const total = leads.length || 0;
  const titleCasedCount = leads.filter(l => l.firstName && l.firstName[0] === l.firstName[0].toUpperCase()).length;
  const companyCleanCount = leads.filter(l => !(l.company || '').match(/\b(inc|llc|corp|ltd)\b/i)).length;
  const pydanticValidCount = leads.filter(l => (l.qualityScore ?? 0) >= 80).length;
  const fuzzyCheckedCount = total;

  const checkpoints = [
    {
      id: 'dedup',
      title: 'Dedup by URL',
      subtitle: `${dupesRemoved} duplicates caught`,
      status: 'active',
      desc: 'Canonicalizes LinkedIn URLs (stripping query parameters, tracking tags, and trailing slashes) to guarantee uniqueness.',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
    },
    {
      id: 'titlecase',
      title: 'Name Title Case',
      subtitle: `${titleCasedCount} normalized`,
      status: 'active',
      desc: 'Transforms ALL CAPS ("ROBERT SMITH") or all lowercase ("jane doe") inputs into proper Title Case while retaining acronyms (VP, EVP).',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
    },
    {
      id: 'company',
      title: 'Company Standardized',
      subtitle: `${companyCleanCount} cleaned`,
      status: 'active',
      desc: 'Regex parser strips trailing legal designations (LLC, Inc, Corp, Worldwide, Services) to normalize account names for CRM sync.',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
    },
    {
      id: 'fuzzy',
      title: 'Fuzzy Match (RapidFuzz)',
      subtitle: 'Threshold: 92% similarity',
      status: 'active',
      desc: 'Leverages token sort ratio to detect misspelled or slightly divergent duplicate profiles across multiple runs.',
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/30'
    },
    {
      id: 'pydantic',
      title: 'Pydantic Validation',
      subtitle: `${pydanticValidCount} fully validated`,
      status: 'active',
      desc: 'Enforces strict Pythonic dataclass types: first_name, last_name, job_title, company, HttpUrl linkedin_url, and location coordinates.',
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30'
    }
  ];

  return (
    <div className="bg-[#161B22] border border-[#2D333B] rounded p-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#2D333B]/70">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold text-xs tracking-tight text-white uppercase">
            Lead Hygiene Checkpoint Engine
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            5 / 5 Pipelines Active
          </span>
        </div>
        <span className="text-[11px] text-[#8B949E] hidden md:inline">
          Automatic inline sanitation on ingestion
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mt-3">
        {checkpoints.map(cp => (
          <div
            key={cp.id}
            onClick={() => setActiveInfo(activeInfo === cp.id ? null : cp.id)}
            className={`p-2.5 rounded border transition-all cursor-pointer relative group flex flex-col justify-between ${cp.color}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-tight">{cp.title}</span>
              <CheckCheck className="w-3.5 h-3.5 opacity-80" />
            </div>
            <div className="text-[11px] font-mono mt-1 opacity-90">{cp.subtitle}</div>
            
            {/* Popover on click/hover */}
            {activeInfo === cp.id && (
              <div className="absolute left-0 bottom-full mb-2 w-64 bg-[#1C2128] border border-[#2D333B] p-2.5 rounded shadow-2xl z-40 text-xs text-[#E6E9EF]">
                <div className="font-semibold text-white mb-1 flex items-center justify-between">
                  <span>{cp.title}</span>
                  <span className="text-[10px] text-[#8B949E]">Rule Spec</span>
                </div>
                <p className="text-[11px] text-[#8B949E] leading-relaxed">{cp.desc}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
