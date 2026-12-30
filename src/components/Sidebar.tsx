import React, { useState } from 'react';
import { UserRole, Preset, ExtractionParams } from '../types';
import { Play, Pause, Trash2, Sliders, BookmarkPlus, Shield, Send, Globe, Target } from 'lucide-react';

interface SidebarProps {
  role: UserRole;
  onRoleCycle: () => void;
  params: ExtractionParams;
  onChangeParams: (newParams: Partial<ExtractionParams>) => void;
  presets: Preset[];
  onLoadPreset: (preset: Preset) => void;
  onSavePreset: (name: string) => void;
  onDeletePreset: (id: string) => void;
  isExtracting: boolean;
  isWebscraping: boolean;
  onWebscrapeICP: () => void;
  onStartExtraction: () => void;
  onPauseExtraction: () => void;
  onClearAll: () => void;
  onPurgeMockLeads?: () => void;
  mockLeadsCount?: number;
  smtpEmail: string;
  onChangeSmtpEmail: (email: string) => void;
  onTestSmtpAlert: () => void;
  crmProvider: string;
  onChangeCrmProvider: (prov: string) => void;
  crmWebhookUrl: string;
  onChangeCrmWebhookUrl: (url: string) => void;
  isRealtimeCrmSync: boolean;
  onToggleRealtimeCrmSync: (enabled: boolean) => void;
  onTestCrmWebhook: () => void;
  crmSyncHistory?: Array<{
    id: string;
    timestamp: number;
    provider: string;
    endpointUrl: string;
    payloadSummary: string;
    statusCode: number;
    statusText: string;
  }>;
  onClearCrmHistory?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  role,
  onRoleCycle,
  params,
  onChangeParams,
  presets,
  onLoadPreset,
  onSavePreset,
  onDeletePreset,
  isExtracting,
  isWebscraping,
  onWebscrapeICP,
  onStartExtraction,
  onPauseExtraction,
  onClearAll,
  onPurgeMockLeads,
  mockLeadsCount = 0,
  smtpEmail,
  onChangeSmtpEmail,
  onTestSmtpAlert,
  crmProvider,
  onChangeCrmProvider,
  crmWebhookUrl,
  onChangeCrmWebhookUrl,
  isRealtimeCrmSync,
  onToggleRealtimeCrmSync,
  onTestCrmWebhook,
  crmSyncHistory = [],
  onClearCrmHistory
}) => {
  const [newPresetName, setNewPresetName] = useState('');
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [crmTab, setCrmTab] = useState<'settings' | 'history'>('settings');

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) return;
    onSavePreset(newPresetName.trim());
    setNewPresetName('');
  };

  return (
    <aside
      className="w-full lg:w-[380px] shrink-0 bg-[#161B22] border-r border-[#2D333B] p-4 flex flex-col gap-5 overflow-y-auto lg:max-h-screen sticky top-0 z-20"
      role="navigation"
      aria-label="Extraction Control Panel"
    >
      {/* Mobile Toggle Bar */}
      <div className="flex lg:hidden items-center justify-between pb-2 border-b border-[#2D333B]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-semibold text-sm tracking-tight text-white">
              ICP & Extraction Parameters
            </h1>
            <p className="text-[10px] text-[#8B949E]">Tap to configure query & webscraping</p>
          </div>
        </div>
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="px-2.5 py-1 text-xs font-medium rounded bg-blue-500/20 border border-blue-500/40 text-blue-300 transition-colors"
        >
          {isMobileOpen ? 'Hide Controls ▲' : 'Open Controls ▼'}
        </button>
      </div>

      {/* Brand (Desktop) */}
      <div className="hidden lg:flex items-center justify-between pb-2 border-b border-[#2D333B]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="3" width="20" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
              <path d="M7 8h10M7 12h6M7 16h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h1 className="font-semibold text-sm tracking-tight text-white flex items-center gap-1.5">
              ExtractIQ
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                PROD
              </span>
            </h1>
            <p className="text-[10px] text-[#8B949E]">Lead Command & ICP Intelligence</p>
          </div>
        </div>

        {/* Role button */}
        <button
          onClick={onRoleCycle}
          className="px-2 py-1 rounded bg-[#1C2128] hover:bg-[#2D333B] border border-[#2D333B] text-[11px] font-medium text-white flex items-center gap-1.5 transition-colors"
          title="Click to cycle user access role (Admin, Analyst, Viewer)"
        >
          <Shield className="w-3 h-3 text-blue-400" />
          <span className="capitalize">{role}</span>
        </button>
      </div>

      {/* Collapsible Content Container on mobile */}
      <div className={`flex-col gap-5 ${isMobileOpen ? 'flex' : 'hidden lg:flex'}`}>

      {/* Target ICP Criteria */}
      <div className="space-y-2.5 bg-[#0E1116] p-3 rounded border border-blue-500/30">
        <div className="text-[10px] font-bold tracking-wider text-blue-400 uppercase flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Target className="w-3 h-3" /> Ideal Customer Profile (ICP) Focus
          </span>
          <span className="text-[9px] font-mono text-purple-400">Web AI Discovery</span>
        </div>

        <div>
          <label className="text-[11px] font-medium text-[#8B949E] block mb-1">
            ICP Description & Buying Triggers
          </label>
          <textarea
            rows={2}
            value={params.icpDescription || ''}
            onChange={e => onChangeParams({ icpDescription: e.target.value })}
            placeholder="e.g. Mid-sized freight shippers & 3PLs expanding refrigerated capacity or TMS software"
            className="w-full bg-[#161B22] border border-[#2D333B] focus:border-blue-500 text-xs text-[#E6E9EF] p-2 rounded focus:outline-none resize-y"
          />
          <p className="text-[10px] text-[#636C76] mt-1">
            Scrapes the web to identify WHY each prospect fits, WHO to contact, and NEXT STEPS.
          </p>
        </div>
      </div>

      {/* Search Parameters */}
      <div className="space-y-2.5">
        <div className="text-[10px] font-bold tracking-wider text-[#636C76] uppercase">
          Target Criteria & Filter Parameters
        </div>

        <div>
          <label className="text-[11px] font-medium text-[#8B949E] block mb-1">
            Target Job Titles (Comma-separated)
          </label>
          <textarea
            rows={2}
            value={params.jobTitles}
            onChange={e => onChangeParams({ jobTitles: e.target.value })}
            className="w-full bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] p-2 rounded focus:border-blue-500 focus:outline-none resize-y"
          />
        </div>

        <div>
          <label className="text-[11px] font-medium text-[#8B949E] block mb-1">
            Industry Taxonomy
          </label>
          <textarea
            rows={2}
            value={params.industries}
            onChange={e => onChangeParams({ industries: e.target.value })}
            className="w-full bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] p-2 rounded focus:border-blue-500 focus:outline-none resize-y"
          />
        </div>

        <div>
          <label className="text-[11px] font-medium text-[#8B949E] block mb-1">Geography / Target Market</label>
          <input
            type="text"
            value={params.geo}
            onChange={e => onChangeParams({ geo: e.target.value })}
            placeholder="e.g. United States, Midwest Hubs"
            className="w-full bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] px-2.5 py-1.5 rounded focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] font-medium text-[#8B949E] block mb-1">
              Batch Sizing
            </label>
            <input
              type="number"
              min={1}
              max={100}
              step={5}
              value={params.batchSize}
              onChange={e => onChangeParams({ batchSize: Math.max(1, Math.min(100, parseInt(e.target.value, 10) || 25)) })}
              className="w-full bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] px-2.5 py-1.5 rounded focus:border-blue-500 focus:outline-none font-mono"
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#8B949E] block mb-1">
              Alert Threshold
            </label>
            <input
              type="number"
              min={10}
              max={500}
              step={10}
              value={params.alertThreshold}
              onChange={e => onChangeParams({ alertThreshold: parseInt(e.target.value) || 100 })}
              className="w-full bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] px-2.5 py-1.5 rounded focus:border-blue-500 focus:outline-none font-mono"
            />
          </div>
        </div>
      </div>

      {/* Saved Presets */}
      <div className="space-y-2">
        <div className="text-[10px] font-bold tracking-wider text-[#636C76] uppercase">
          Saved ICP Presets
        </div>
        <div className="flex flex-wrap gap-1.5">
          {presets.map(p => (
            <div
              key={p.id}
              onClick={() => {
                setActivePresetId(p.id);
                onLoadPreset(p);
              }}
              className={`px-2 py-1 rounded text-[11px] cursor-pointer transition-all border flex items-center gap-1.5 ${
                activePresetId === p.id
                  ? 'bg-blue-500/20 text-blue-300 border-blue-500/40 font-medium'
                  : 'bg-[#0E1116] hover:bg-[#1C2128] text-[#8B949E] hover:text-white border-[#2D333B]'
              }`}
            >
              <span>{p.name}</span>
              {presets.length > 1 && (
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    onDeletePreset(p.id);
                  }}
                  className="text-[#636C76] hover:text-rose-400 p-0.5 rounded text-[10px]"
                  title="Delete preset"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSavePreset} className="flex gap-1.5 pt-1">
          <input
            type="text"
            placeholder="Save current query as preset..."
            value={newPresetName}
            onChange={e => setNewPresetName(e.target.value)}
            className="flex-1 bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] px-2.5 py-1 rounded focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            className="px-2.5 py-1 text-xs rounded bg-[#1C2128] hover:bg-[#2D333B] border border-[#2D333B] text-white flex items-center gap-1 font-medium transition-colors"
          >
            <BookmarkPlus className="w-3.5 h-3.5 text-blue-400" />
            <span>Save</span>
          </button>
        </form>
      </div>

      {/* Main Execution Actions */}
      <div className="space-y-2.5 pt-2 border-t border-[#2D333B]">
        <div className="text-[10px] font-bold tracking-wider text-[#636C76] uppercase">
          Live Webscraping & Ingestion
        </div>

        <div className="flex flex-col gap-2">
          {/* Primary Action: Real Webscraping for ICP */}
          <button
            onClick={onWebscrapeICP}
            disabled={isWebscraping || isExtracting}
            className="w-full py-2.5 px-3 rounded bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition-all border border-blue-400/30"
          >
            {isWebscraping ? (
              <>
                <Globe className="w-4 h-4 animate-spin text-cyan-300" />
                <span>Webscraping Live ICP Leads...</span>
              </>
            ) : (
              <>
                <Globe className="w-4 h-4 text-cyan-300" />
                <span>Webscrape & Extract ICP Leads</span>
              </>
            )}
          </button>

          {/* Secondary Action: Simulated Batch Runner */}
          {isExtracting ? (
            <button
              onClick={onPauseExtraction}
              className="w-full py-2 px-3 rounded bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/10 transition-colors"
            >
              <Pause className="w-4 h-4 fill-current" />
              <span>Pause Celery Execution</span>
            </button>
          ) : (
            <button
              onClick={onStartExtraction}
              disabled={isWebscraping}
              className="w-full py-2 px-3 rounded bg-[#1C2128] hover:bg-[#2D333B] border border-[#2D333B] text-[#E6E9EF] font-medium text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current text-blue-400" />
              <span>Run Live ICP Batch</span>
            </button>
          )}

          {/* Purge Mock/Demo Leads if present */}
          {mockLeadsCount > 0 && onPurgeMockLeads && (
            <button
              onClick={onPurgeMockLeads}
              className="w-full py-1.5 px-3 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              title="Remove simulated demo records, leaving only real webscraped leads"
            >
              <Trash2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Purge Mock Leads ({mockLeadsCount})</span>
            </button>
          )}

          {/* Clear Database */}
          <button
            onClick={onClearAll}
            className="w-full py-1.5 px-3 rounded bg-[#0E1116] hover:bg-rose-500/15 border border-[#2D333B] hover:border-rose-500/30 text-rose-400 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Purge Cloud Database (Clear All)</span>
          </button>
        </div>
      </div>

      {/* SMTP Alert Config */}
      <div className="space-y-2 pt-2 border-t border-[#2D333B]">
        <div className="text-[10px] font-bold tracking-wider text-[#636C76] uppercase flex items-center justify-between">
          <span>SMTP Alert Gateway</span>
          <span className="text-emerald-400 text-[9px] font-mono">PORT: 587 (TLS)</span>
        </div>

        <div>
          <label className="text-[11px] font-medium text-[#8B949E] block mb-1">
            Notification Recipient Email
          </label>
          <div className="flex gap-1.5">
            <input
              type="email"
              value={smtpEmail}
              onChange={e => onChangeSmtpEmail(e.target.value)}
              placeholder="manager@logistics.corp"
              className="flex-1 bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] px-2.5 py-1.5 rounded focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={onTestSmtpAlert}
              className="px-2.5 py-1 text-xs rounded bg-[#1C2128] hover:bg-[#2D333B] border border-[#2D333B] text-[#E6E9EF] flex items-center gap-1 transition-colors"
              title="Send simulated test SMTP notification"
            >
              <Send className="w-3 h-3 text-emerald-400" />
              <span>Test</span>
            </button>
          </div>
          <p className="text-[10px] text-[#636C76] mt-1">
            Dispatches automated batch alert whenever lead count reaches threshold ({params.alertThreshold}).
          </p>
        </div>
      </div>

      {/* CRM Webhook & Integrations Section */}
      <div className="space-y-3 pt-3 border-t border-[#2D333B]">
        <div className="text-[10px] font-bold tracking-wider text-purple-400 uppercase flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-purple-400" />
            CRM Integrations
          </span>
          <div className="flex bg-[#0E1116] border border-[#2D333B] rounded p-0.5 gap-1 text-[10px]">
            <button
              type="button"
              onClick={() => setCrmTab('settings')}
              className={`px-2 py-0.5 rounded transition-colors ${crmTab === 'settings' ? 'bg-purple-600 text-white' : 'text-[#8B949E] hover:text-white'}`}
            >
              Settings
            </button>
            <button
              type="button"
              onClick={() => setCrmTab('history')}
              className={`px-2 py-0.5 rounded transition-colors ${crmTab === 'history' ? 'bg-purple-600 text-white' : 'text-[#8B949E] hover:text-white'}`}
            >
              Sync History ({crmSyncHistory.length})
            </button>
          </div>
        </div>

        {crmTab === 'settings' ? (
          <div className="space-y-2">
            <div>
              <label className="text-[11px] font-medium text-[#8B949E] block mb-1">
                Target CRM Provider
              </label>
              <select
                value={crmProvider}
                onChange={e => onChangeCrmProvider(e.target.value)}
                className="w-full bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] px-2.5 py-1.5 rounded focus:border-purple-500 focus:outline-none"
              >
                <option value="hubspot">HubSpot CRM (Contacts API)</option>
                <option value="salesforce">Salesforce (Lead Object REST)</option>
                <option value="zapier">Zapier Webhook Trigger</option>
                <option value="custom">Custom Webhook JSON Endpoint</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-medium text-[#8B949E] block mb-1">
                Webhook Endpoint URL
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={crmWebhookUrl}
                  onChange={e => onChangeCrmWebhookUrl(e.target.value)}
                  placeholder="https://api.hubapi.com/crm/v3/objects/contacts"
                  className="flex-1 bg-[#0E1116] border border-[#2D333B] text-xs font-mono text-[#E6E9EF] px-2.5 py-1.5 rounded focus:border-purple-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onTestCrmWebhook}
                  className="px-2.5 py-1 text-xs rounded bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 font-medium transition-colors"
                  title="Send test ping to CRM webhook"
                >
                  Ping
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex flex-col">
                <span className="text-[11px] font-medium text-white">Real-Time CRM Sync</span>
                <span className="text-[9px] text-[#8B949E]">Push newly extracted leads instantly</span>
              </div>
              <button
                type="button"
                onClick={() => onToggleRealtimeCrmSync(!isRealtimeCrmSync)}
                className={`w-10 h-5 flex items-center rounded-full p-1 transition-colors ${
                  isRealtimeCrmSync ? 'bg-purple-600' : 'bg-[#2D333B]'
                }`}
              >
                <div
                  className={`bg-white w-3.5 h-3.5 rounded-full shadow-md transform transition-transform ${
                    isRealtimeCrmSync ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#8B949E]">Webhook Payloads & Status Codes</span>
              {crmSyncHistory.length > 0 && onClearCrmHistory && (
                <button
                  type="button"
                  onClick={onClearCrmHistory}
                  className="text-[10px] text-rose-400 hover:text-rose-300 underline"
                >
                  Clear Log
                </button>
              )}
            </div>
            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1 font-mono text-[10px]">
              {crmSyncHistory.length === 0 ? (
                <p className="text-[#636C76] text-center py-4">No sync history logs recorded yet.</p>
              ) : (
                crmSyncHistory.map(log => (
                  <div key={log.id} className="bg-[#0E1116] border border-[#2D333B] rounded p-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-purple-300 font-semibold uppercase">{log.provider}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${log.statusCode >= 200 && log.statusCode < 300 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'}`}>
                        {log.statusCode} {log.statusText}
                      </span>
                    </div>
                    <div className="text-[#8B949E] truncate">{log.endpointUrl}</div>
                    <div className="text-[#E6E9EF]">{log.payloadSummary}</div>
                    <div className="text-[9px] text-[#636C76]">{new Date(log.timestamp).toLocaleTimeString()}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
      </div>
    </aside>
  );
};
