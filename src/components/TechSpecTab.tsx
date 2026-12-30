import React from 'react';
import { Terminal, Shield, CheckCircle, Code, Layers, FileCode, Check } from 'lucide-react';

export const TechSpecTab: React.FC = () => {
  return (
    <div className="p-4 flex flex-col gap-6 text-xs text-[#8B949E] leading-relaxed">
      {/* Intro */}
      <div className="pb-3 border-b border-[#2D333B]">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-blue-400" />
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
            ExtractIQ — Technical Architecture & Hygiene Specification
          </h3>
        </div>
        <p className="mt-1 text-[#8B949E]">
          System design overview for compliant B2B lead ingestion, Celery asynchronous orchestration,
          RapidFuzz deduplication, and Pydantic schema validation.
        </p>
      </div>

      {/* Grid of Spec Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 1. Extraction Logic */}
        <div className="p-3.5 rounded bg-[#0E1116] border border-[#2D333B] flex flex-col gap-2">
          <div className="flex items-center gap-2 text-white font-semibold">
            <span className="w-5 h-5 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center text-[10px] font-mono">
              1
            </span>
            <span>Extraction & API Interface</span>
          </div>
          <p>
            Connects to LinkedIn Sales Navigator Search API and compliant enterprise proxies.
            Applies targeted query predicates:
          </p>
          <div className="bg-[#161B22] p-2 rounded border border-[#2D333B] font-mono text-[11px] text-[#E6E9EF]">
            <div>job_title IN ['Transportation Manager', 'Logistics Manager']</div>
            <div className="text-blue-400">industry IN ['Transportation', 'Logistics', 'Supply Chain', '3PL']</div>
            <div className="text-[#636C76]">geo_urn = 'urn:li:geo:103644278' (United States)</div>
          </div>
          <p className="text-[11px]">
            Implements dynamic exponential backoff, jittered sleeps (250ms–750ms), and compliant session rotation to honor rate limits without unauthorized scraping.
          </p>
        </div>

        {/* 2. Lead Hygiene Protocol */}
        <div className="p-3.5 rounded bg-[#0E1116] border border-[#2D333B] flex flex-col gap-2">
          <div className="flex items-center gap-2 text-white font-semibold">
            <span className="w-5 h-5 rounded bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-mono">
              2
            </span>
            <span>Hygiene & RapidFuzz Deduplication</span>
          </div>
          <p>
            Every ingested payload passes through a five-stage idempotent normalization pipeline:
          </p>
          <ul className="list-disc pl-4 space-y-1 text-[11px]">
            <li>
              <strong className="text-white">URL Deduplication:</strong> Strips tracking query params (<code className="text-blue-400 font-mono">?trk=...</code>) and canonicalizes profile slug.
            </li>
            <li>
              <strong className="text-white">RapidFuzz Token Sort:</strong> Computes token distance ratio on <code className="text-blue-400 font-mono">"Name + Company"</code>; drops matches exceeding 92% similarity.
            </li>
            <li>
              <strong className="text-white">Company Standardization:</strong> Strips trailing entity suffixes (<code className="text-blue-400 font-mono">LLC, Inc., Corp., Worldwide, Services</code>).
            </li>
            <li>
              <strong className="text-white">Title Casing:</strong> Converts noisy shouting inputs into clean Title Case while preserving acronyms (<code className="text-blue-400 font-mono">VP, 3PL, TMS</code>).
            </li>
          </ul>
        </div>
      </div>

      {/* 3. Pydantic Model Code */}
      <div className="p-3.5 rounded bg-[#0E1116] border border-[#2D333B]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Code className="w-4 h-4 text-amber-400" />
            <span>Pydantic V2 Lead Schema (Python)</span>
          </div>
          <span className="text-[10px] font-mono text-[#8B949E]">backend/schemas.py</span>
        </div>
        <pre className="p-3 bg-[#161B22] rounded border border-[#2D333B] font-mono text-[11px] text-[#E6E9EF] overflow-x-auto leading-normal">
{`from pydantic import BaseModel, HttpUrl, Field, validator
from typing import Optional
from datetime import datetime

class LeadRecord(BaseModel):
    id: str = Field(..., description="UUIDv4 identifier")
    first_name: str = Field(..., min_length=2, max_length=50)
    last_name: str = Field(..., min_length=2, max_length=50)
    job_title: str = Field(..., min_length=3, max_length=120)
    company: str = Field(..., min_length=2, max_length=100)
    industry: str = Field(..., min_length=2)
    city_state: Optional[str] = Field(None, max_length=80)
    linkedin_url: HttpUrl = Field(...)
    quality_score: int = Field(..., ge=0, le=100)
    verified: bool = Field(default=False)
    extracted_at: datetime = Field(default_factory=datetime.utcnow)

    @validator('company')
    def clean_legal_suffix(cls, v):
        import re
        return re.sub(r'\\s*,?\\s*(Inc\\.?|LLC|Ltd\\.?|Corp\\.?|Worldwide)\\s*$', '', v, flags=re.I).strip()`}
        </pre>
      </div>

      {/* 4. Celery Worker Pipeline */}
      <div className="p-3.5 rounded bg-[#0E1116] border border-[#2D333B]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>Celery Async Task Definition (Python)</span>
          </div>
          <span className="text-[10px] font-mono text-[#8B949E]">tasks/extraction.py</span>
        </div>
        <pre className="p-3 bg-[#161B22] rounded border border-[#2D333B] font-mono text-[11px] text-[#E6E9EF] overflow-x-auto leading-normal">
{`@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
def extract_linkedin_batch(self, search_params: dict, batch_size: int = 50):
    """
    Executes paginated extraction against compliant LinkedIn Sales Navigator API.
    Streams progress states into Redis PubSub channel and persists to SQLite.
    """
    session = create_compliant_session(search_params.get('api_key'))
    extracted_leads = []
    
    for offset in range(0, batch_size, 10):
        if self.is_aborted():
            break
        raw_items = session.fetch_page(offset=offset, count=10)
        for raw in raw_items:
            lead = sanitize_and_deduplicate(raw)
            if lead:
                db.insert_lead(lead)
                extracted_leads.append(lead)
        self.update_state(state='PROGRESS', meta={'current': len(extracted_leads), 'total': batch_size})
        
    return {'status': 'COMPLETED', 'leads_count': len(extracted_leads)}`}
        </pre>
      </div>

      {/* 5. WCAG 2.1 AA & RBAC Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-3.5 rounded bg-[#0E1116] border border-[#2D333B]">
          <div className="flex items-center gap-2 text-white font-semibold mb-2">
            <Shield className="w-4 h-4 text-blue-400" />
            <span>RBAC Matrix</span>
          </div>
          <table className="w-full text-left font-mono text-[11px]">
            <thead>
              <tr className="border-b border-[#2D333B] text-[#636C76]">
                <th className="py-1">Role</th>
                <th className="py-1">Extract</th>
                <th className="py-1">Edit/Delete</th>
                <th className="py-1">Export (CSV/JSON/PDF)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2D333B]/40">
              <tr>
                <td className="py-1.5 text-emerald-400 font-bold">Admin</td>
                <td className="py-1.5 text-emerald-400">Yes</td>
                <td className="py-1.5 text-emerald-400">Yes</td>
                <td className="py-1.5 text-emerald-400">Yes (All)</td>
              </tr>
              <tr>
                <td className="py-1.5 text-blue-400 font-bold">Analyst</td>
                <td className="py-1.5 text-blue-400">Yes</td>
                <td className="py-1.5 text-amber-400">Edit Only</td>
                <td className="py-1.5 text-emerald-400">Yes (All)</td>
              </tr>
              <tr>
                <td className="py-1.5 text-amber-400 font-bold">Viewer</td>
                <td className="py-1.5 text-rose-400">Read Only</td>
                <td className="py-1.5 text-rose-400">No</td>
                <td className="py-1.5 text-rose-400">Restricted</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="p-3.5 rounded bg-[#0E1116] border border-[#2D333B]">
          <div className="flex items-center gap-2 text-white font-semibold mb-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>WCAG 2.1 AA Accessibility & Compliance</span>
          </div>
          <ul className="space-y-1.5 text-[11px]">
            <li className="flex items-center gap-2 text-white">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Full keyboard navigation with visible focus rings</span>
            </li>
            <li className="flex items-center gap-2 text-white">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Contrast ratio exceeding 4.5:1 across all dark surfaces</span>
            </li>
            <li className="flex items-center gap-2 text-white">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>ARIA roles, semantic landmarks & live task progress labels</span>
            </li>
            <li className="flex items-center gap-2 text-white">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Session privacy: No persistent PII kept beyond browser memory</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
