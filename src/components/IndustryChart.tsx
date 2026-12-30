import React, { useEffect, useRef, useState, useMemo } from 'react';
import { LeadRecord } from '../types';
import { BarChart3, AlertTriangle, CheckCircle2, AlertCircle, ArrowRight, Sparkles, Filter, Eye, ShieldAlert, Layers } from 'lucide-react';

export interface OutlierLeadRecord extends LeadRecord {
  missingFields: string[];
  missingCount: number;
  priorityTier: 'critical' | 'attention' | 'clean';
}

interface IndustryChartProps {
  leads: LeadRecord[];
  onSelectLead?: (lead: LeadRecord) => void;
}

export const IndustryChart: React.FC<IndustryChartProps> = ({ leads, onSelectLead }) => {
  const barCanvasRef = useRef<HTMLCanvasElement>(null);
  const matrixCanvasRef = useRef<HTMLCanvasElement>(null);
  const trendCanvasRef = useRef<HTMLCanvasElement>(null);

  const [activeFilter, setActiveFilter] = useState<'all' | 'critical' | 'attention' | 'clean'>('all');
  const [hoveredLead, setHoveredLead] = useState<OutlierLeadRecord | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  // ── 1. INDUSTRY TAXONOMY DISTRIBUTION ──
  const counts: Record<string, { count: number; highQuality: number; transCount: number; logCount: number }> = {};
  leads.forEach(l => {
    const ind = l.industry || 'Unknown';
    if (!counts[ind]) {
      counts[ind] = { count: 0, highQuality: 0, transCount: 0, logCount: 0 };
    }
    counts[ind].count += 1;
    if (l.quality === 'high') counts[ind].highQuality += 1;
    if ((l.jobTitle || '').toLowerCase().includes('transport')) counts[ind].transCount += 1;
    else counts[ind].logCount += 1;
  });

  const entries = Object.entries(counts).sort((a, b) => b[1].count - a[1].count);
  const maxVal = Math.max(...entries.map(e => e[1].count), 1);

  const colors = [
    '#58A6FF',
    '#3FB950',
    '#D29922',
    '#BC8CFF',
    '#F85149',
    '#79C0FF',
    '#56D364',
    '#E3B341',
    '#D2A8FF'
  ];

  // Draw Industry Bar Chart
  useEffect(() => {
    const canvas = barCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = rect.width;
    const height = Math.max(220, entries.length * 34 + 30);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    if (entries.length === 0) {
      ctx.fillStyle = '#636C76';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No leads extracted yet. Use sidebar to extract leads.', width / 2, height / 2);
      return;
    }

    const leftPad = Math.min(120, Math.max(70, Math.floor(width * 0.34)));
    const rightPad = 65;
    const usableWidth = Math.max(40, width - leftPad - rightPad);
    const barHeight = 18;
    const gap = 16;

    entries.forEach(([industry, data], i) => {
      const y = 16 + i * (barHeight + gap);
      const barWidth = Math.max(8, (data.count / maxVal) * usableWidth);
      const color = colors[i % colors.length];

      // Background slot
      ctx.fillStyle = '#1C2128';
      ctx.beginPath();
      ctx.roundRect(leftPad, y, usableWidth, barHeight, 3);
      ctx.fill();

      // Active bar
      const grad = ctx.createLinearGradient(leftPad, 0, leftPad + barWidth, 0);
      grad.addColorStop(0, color);
      grad.addColorStop(1, `${color}dd`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(leftPad, y, barWidth, barHeight, 3);
      ctx.fill();

      // High Quality segment outline
      const hqWidth = (data.highQuality / data.count) * barWidth;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      ctx.roundRect(leftPad, y, hqWidth, barHeight, [3, 0, 0, 3]);
      ctx.fill();

      // Label (Left)
      ctx.fillStyle = '#8B949E';
      ctx.font = '500 11px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(industry, leftPad - 12, y + barHeight / 2);

      // Value & percentage (Right)
      const pct = Math.round((data.count / (leads.length || 1)) * 100);
      ctx.fillStyle = '#E6E9EF';
      ctx.font = '600 11px SFMono-Regular, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${data.count} (${pct}%)`, leftPad + barWidth + 8, y + barHeight / 2);
    });
  }, [entries, leads.length]);

  // Draw Quality Trend Over Time
  useEffect(() => {
    const canvas = trendCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = rect.width;
    const height = 180;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    if (leads.length === 0) {
      ctx.fillStyle = '#636C76';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No leads extracted yet for time trend analysis.', width / 2, height / 2);
      return;
    }

    const sorted = [...leads].sort((a, b) => (a.extractedAt || 0) - (b.extractedAt || 0));
    const padLeft = 40;
    const padRight = 20;
    const padTop = 20;
    const padBottom = 30;
    const usableW = width - padLeft - padRight;
    const usableH = height - padTop - padBottom;

    // Grid lines
    ctx.strokeStyle = '#2D333B';
    ctx.lineWidth = 1;
    [0, 25, 50, 75, 100].forEach(score => {
      const y = padTop + usableH - (score / 100) * usableH;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();

      ctx.fillStyle = '#8B949E';
      ctx.font = '9px SFMono-Regular, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${score}%`, padLeft - 6, y + 3);
    });

    // 75% Quality Danger Threshold
    const dangerY = padTop + usableH - (75 / 100) * usableH;
    ctx.strokeStyle = '#F85149';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, dangerY);
    ctx.lineTo(width - padRight, dangerY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#F85149';
    ctx.font = '9px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Quality Threshold (75%)', padLeft + 6, dangerY - 4);

    if (sorted.length < 2) return;

    // Plot line
    ctx.strokeStyle = '#58A6FF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();

    sorted.forEach((lead, i) => {
      const score = lead.qualityScore ?? 0;
      const x = padLeft + (i / (sorted.length - 1)) * usableW;
      const y = padTop + usableH - (Math.min(100, Math.max(0, score)) / 100) * usableH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Plot points
    sorted.forEach((lead, i) => {
      const score = lead.qualityScore ?? 0;
      const x = padLeft + (i / (sorted.length - 1)) * usableW;
      const y = padTop + usableH - (Math.min(100, Math.max(0, score)) / 100) * usableH;
      ctx.fillStyle = score < 75 ? '#F85149' : '#3FB950';
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [leads]);

  // ── 2. OUTLIER & MISSING CONTACT ATTRIBUTES ANALYSIS ──
  const outlierAnalysis = useMemo(() => {
    let missingLocationCount = 0;
    let missingDomainCount = 0;
    let missingSummaryCount = 0;
    let missingTechStackCount = 0;
    let missingPersonaCount = 0;

    const leadsWithMetrics = leads.map(lead => {
      const missingList: string[] = [];
      if (!lead.city || lead.city.trim().length === 0) {
        missingList.push('Location / City State');
        missingLocationCount++;
      }
      if (!lead.companyDomain || lead.companyDomain.trim().length === 0) {
        missingList.push('Corporate Domain');
        missingDomainCount++;
      }
      if (!lead.linkedinSummary) {
        missingList.push('LinkedIn Summary');
        missingSummaryCount++;
      }
      if (!lead.techStack || lead.techStack.length === 0) {
        missingList.push('Logistics Tech Stack');
        missingTechStackCount++;
      }
      if (!lead.targetPersona) {
        missingList.push('Decision Maker Persona');
        missingPersonaCount++;
      }

      const score = lead.qualityScore || 0;
      // Determine outlier review priority tier
      let priority: 'critical' | 'attention' | 'clean' = 'clean';
      if (score < 60 || missingList.length >= 3) {
        priority = 'critical';
      } else if (score < 80 || missingList.length >= 1) {
        priority = 'attention';
      }

      return {
        ...lead,
        missingFields: missingList,
        missingCount: missingList.length,
        priorityTier: priority
      };
    });

    const criticalOutliers = leadsWithMetrics.filter(l => l.priorityTier === 'critical');
    const attentionLeads = leadsWithMetrics.filter(l => l.priorityTier === 'attention');
    const cleanLeads = leadsWithMetrics.filter(l => l.priorityTier === 'clean');

    return {
      all: leadsWithMetrics,
      criticalOutliers,
      attentionLeads,
      cleanLeads,
      missingStats: {
        location: missingLocationCount,
        domain: missingDomainCount,
        summary: missingSummaryCount,
        techStack: missingTechStackCount,
        persona: missingPersonaCount,
      }
    };
  }, [leads]);

  // Filtered queue of leads for prioritized manual hygiene reviews
  const reviewQueue = useMemo(() => {
    if (activeFilter === 'critical') return outlierAnalysis.criticalOutliers;
    if (activeFilter === 'attention') return outlierAnalysis.attentionLeads;
    if (activeFilter === 'clean') return outlierAnalysis.cleanLeads;
    // Show all outliers prioritized first
    return [...outlierAnalysis.criticalOutliers, ...outlierAnalysis.attentionLeads, ...outlierAnalysis.cleanLeads];
  }, [outlierAnalysis, activeFilter]);

  // ── 3. DRAW OUTLIER SCATTER & DENSITY MATRIX CANVAS ──
  useEffect(() => {
    const canvas = matrixCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = rect.width;
    const height = 220;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const padLeft = 45;
    const padRight = 30;
    const padTop = 20;
    const padBottom = 35;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    // Grid lines for X-axis (Quality Score: 0 to 100)
    ctx.strokeStyle = '#2D333B';
    ctx.lineWidth = 1;
    [0, 25, 50, 75, 100].forEach(scoreVal => {
      const x = padLeft + (scoreVal / 100) * plotW;
      ctx.beginPath();
      ctx.moveTo(x, padTop);
      ctx.lineTo(x, padTop + plotH);
      ctx.stroke();

      ctx.fillStyle = '#636C76';
      ctx.font = '10px SFMono-Regular, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${scoreVal}`, x, padTop + plotH + 15);
    });

    // Grid lines for Y-axis (Missing Data Points: 0 to 5)
    [0, 1, 2, 3, 4, 5].forEach(missingVal => {
      const y = padTop + plotH - (missingVal / 5) * plotH;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();

      ctx.fillStyle = '#636C76';
      ctx.font = '10px SFMono-Regular, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${missingVal}`, padLeft - 8, y + 3);
    });

    // Axis Labels
    ctx.fillStyle = '#8B949E';
    ctx.font = '500 10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Quality Score (0 = Severely Incomplete → 100 = Pristine)', padLeft + plotW / 2, height - 6);

    ctx.save();
    ctx.translate(14, padTop + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('Missing Fields (0 to 5)', 0, 0);
    ctx.restore();

    // Critical Outlier Danger Zone shading (Score < 80 OR Missing >= 2)
    const critX = padLeft + (80 / 100) * plotW;
    ctx.fillStyle = 'rgba(248, 81, 73, 0.05)';
    ctx.fillRect(padLeft, padTop, critX - padLeft, plotH);

    // Threshold indicator line at Quality Score = 80
    ctx.strokeStyle = 'rgba(210, 153, 34, 0.4)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(critX, padTop);
    ctx.lineTo(critX, padTop + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#D29922';
    ctx.font = '10px SFMono-Regular, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('80 Quality Threshold', critX - 4, padTop + 12);

    if (outlierAnalysis.all.length === 0) {
      ctx.fillStyle = '#636C76';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No leads extracted to plot matrix.', padLeft + plotW / 2, padTop + plotH / 2);
      return;
    }

    // Render Lead Nodes with jitter to avoid overlap
    outlierAnalysis.all.forEach(lead => {
      // Deterministic slight jitter based on lead id hash
      const hash = (lead.id.charCodeAt(lead.id.length - 1) || 0) * 7;
      const jitterX = ((hash % 11) - 5) * 1.5;
      const jitterY = (((hash * 3) % 11) - 5) * 1.5;

      const normScore = Math.max(0, Math.min(100, lead.qualityScore || 0));
      const normMissing = Math.max(0, Math.min(5, lead.missingCount || 0));

      const cx = padLeft + (normScore / 100) * plotW + jitterX;
      const cy = padTop + plotH - (normMissing / 5) * plotH + jitterY;

      // Color coding based on priority tier
      let nodeColor = '#3FB950'; // clean
      let glowColor = 'rgba(63, 185, 80, 0.4)';
      let radius = 5;

      if (lead.priorityTier === 'critical') {
        nodeColor = '#F85149';
        glowColor = 'rgba(248, 81, 73, 0.6)';
        radius = 7;
      } else if (lead.priorityTier === 'attention') {
        nodeColor = '#D29922';
        glowColor = 'rgba(210, 153, 34, 0.5)';
        radius = 5.5;
      }

      // Outer glow for outliers
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2);
      ctx.fillStyle = glowColor;
      ctx.fill();

      // Main point
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = nodeColor;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#0E1116';
      ctx.stroke();
    });
  }, [outlierAnalysis]);

  // Handle matrix canvas mouse move to locate hovered lead
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = matrixCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const padLeft = 45;
    const padRight = 30;
    const padTop = 20;
    const padBottom = 35;
    const plotW = rect.width - padLeft - padRight;
    const plotH = 220 - padTop - padBottom;

    // Find nearest lead within 14px
    let found: typeof outlierAnalysis.all[0] | null = null;
    let minDist = 14;

    outlierAnalysis.all.forEach(lead => {
      const hash = (lead.id.charCodeAt(lead.id.length - 1) || 0) * 7;
      const jitterX = ((hash % 11) - 5) * 1.5;
      const jitterY = (((hash * 3) % 11) - 5) * 1.5;
      const normScore = Math.max(0, Math.min(100, lead.qualityScore || 0));
      const normMissing = Math.max(0, Math.min(5, lead.missingCount || 0));

      const cx = padLeft + (normScore / 100) * plotW + jitterX;
      const cy = padTop + plotH - (normMissing / 5) * plotH + jitterY;

      const dist = Math.hypot(mouseX - cx, mouseY - cy);
      if (dist < minDist) {
        minDist = dist;
        found = lead;
      }
    });

    if (found) {
      setHoveredLead(found);
      setTooltipPos({ x: mouseX, y: mouseY });
    } else {
      setHoveredLead(null);
      setTooltipPos(null);
    }
  };

  const total = leads.length || 1;

  return (
    <div className="p-4 flex flex-col gap-6">
      {/* ── 1. HYGIENE OUTLIER & MISSING ATTRIBUTES VISUALIZATION (NEW PRIORITY REVIEW COMPONENT) ── */}
      <div className="bg-[#161B22] border border-[#2D333B] rounded p-4 flex flex-col gap-4">
        {/* Component Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#2D333B]">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <div>
              <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
                Hygiene Review & Outlier Prioritization Matrix
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30">
                  {outlierAnalysis.criticalOutliers.length} Critical Outliers
                </span>
              </h3>
              <p className="text-[11px] text-[#8B949E]">
                Identifies records with outlier quality scores (&lt; 80) and missing key contact data points for prioritized manual review
              </p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-[#0E1116] p-0.5 rounded border border-[#2D333B] text-[11px]">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-2.5 py-1 rounded transition-colors ${
                activeFilter === 'all' ? 'bg-[#1C2128] text-white font-medium' : 'text-[#8B949E] hover:text-white'
              }`}
            >
              All Leads ({leads.length})
            </button>
            <button
              onClick={() => setActiveFilter('critical')}
              className={`px-2.5 py-1 rounded transition-colors flex items-center gap-1 ${
                activeFilter === 'critical' ? 'bg-rose-500/20 text-rose-400 font-medium' : 'text-[#8B949E] hover:text-rose-400'
              }`}
            >
              <AlertCircle className="w-3 h-3 text-rose-400" />
              <span>Critical ({outlierAnalysis.criticalOutliers.length})</span>
            </button>
            <button
              onClick={() => setActiveFilter('attention')}
              className={`px-2.5 py-1 rounded transition-colors flex items-center gap-1 ${
                activeFilter === 'attention' ? 'bg-amber-500/20 text-amber-400 font-medium' : 'text-[#8B949E] hover:text-amber-400'
              }`}
            >
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              <span>Needs Attention ({outlierAnalysis.attentionLeads.length})</span>
            </button>
            <button
              onClick={() => setActiveFilter('clean')}
              className={`px-2.5 py-1 rounded transition-colors flex items-center gap-1 ${
                activeFilter === 'clean' ? 'bg-emerald-500/20 text-emerald-400 font-medium' : 'text-[#8B949E] hover:text-emerald-400'
              }`}
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>Clean ({outlierAnalysis.cleanLeads.length})</span>
            </button>
          </div>
        </div>

        {/* 2-Column Matrix Display: Scatter Plot + Missing Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Interactive Scatter Canvas (2 Cols) */}
          <div className="lg:col-span-2 bg-[#0E1116] border border-[#2D333B] rounded p-3 relative flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] text-[#8B949E] mb-1">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-400" />
                <span>Outlier Scatter: Quality Score vs. Missing Data Points</span>
              </span>
              <span className="text-[10px] text-[#636C76]">Hover dot to preview • Click to inspect & fix</span>
            </div>

            <div className="relative w-full h-[220px]">
              <canvas
                ref={matrixCanvasRef}
                onMouseMove={handleCanvasMouseMove}
                onMouseLeave={() => {
                  setHoveredLead(null);
                  setTooltipPos(null);
                }}
                onClick={() => {
                  if (hoveredLead && onSelectLead) {
                    onSelectLead(hoveredLead);
                  }
                }}
                className="w-full h-[220px] cursor-pointer"
              />

              {/* Hover Tooltip */}
              {hoveredLead && tooltipPos && (
                <div
                  className="absolute z-20 pointer-events-none bg-[#1C2128] border border-[#2D333B] rounded p-2.5 shadow-2xl text-[11px] text-[#E6E9EF] max-w-[240px]"
                  style={{
                    left: `${Math.min(tooltipPos.x + 12, 340)}px`,
                    top: `${Math.max(tooltipPos.y - 60, 10)}px`
                  }}
                >
                  <div className="font-semibold text-white flex items-center justify-between gap-2">
                    <span className="truncate">{hoveredLead.firstName} {hoveredLead.lastName}</span>
                    <span className={`px-1.5 py-0.2 rounded font-mono text-[9px] font-bold ${
                      hoveredLead.priorityTier === 'critical' ? 'bg-rose-500/20 text-rose-400' :
                      hoveredLead.priorityTier === 'attention' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      Score: {hoveredLead.qualityScore}%
                    </span>
                  </div>
                  <div className="text-[10px] text-[#8B949E] truncate">{hoveredLead.jobTitle} • {hoveredLead.company}</div>

                  {hoveredLead.missingFields.length > 0 ? (
                    <div className="mt-1.5 pt-1.5 border-t border-[#2D333B]">
                      <span className="text-[9px] font-bold uppercase text-amber-400 block mb-0.5">Missing Attributes:</span>
                      <ul className="text-[10px] text-rose-300 space-y-0.5">
                        {hoveredLead.missingFields.map((f, i) => (
                          <li key={i}>• {f}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="text-[10px] text-emerald-400 mt-1">✓ Complete contact data points</div>
                  )}
                  <div className="mt-1.5 text-[9px] text-blue-400 font-medium">Click to open Lead Inspector</div>
                </div>
              )}
            </div>
          </div>

          {/* Missing Contact Data Points Breakdown (1 Col) */}
          <div className="bg-[#0E1116] border border-[#2D333B] rounded p-3 flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold text-white uppercase tracking-wider block mb-1">
                Missing Contact Data Points
              </span>
              <p className="text-[10px] text-[#8B949E] mb-3">
                Distribution of missing variables across all extracted records
              </p>

              <div className="space-y-2.5 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-[#8B949E]">Location / City State</span>
                    <span className="font-mono text-white">
                      {outlierAnalysis.missingStats.location} ({Math.round((outlierAnalysis.missingStats.location / total) * 100)}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#1C2128] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full"
                      style={{ width: `${Math.min(100, (outlierAnalysis.missingStats.location / total) * 100)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-[#8B949E]">Corporate Domain</span>
                    <span className="font-mono text-white">
                      {outlierAnalysis.missingStats.domain} ({Math.round((outlierAnalysis.missingStats.domain / total) * 100)}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#1C2128] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-400 rounded-full"
                      style={{ width: `${Math.min(100, (outlierAnalysis.missingStats.domain / total) * 100)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-[#8B949E]">LinkedIn Summary / Bio</span>
                    <span className="font-mono text-white">
                      {outlierAnalysis.missingStats.summary} ({Math.round((outlierAnalysis.missingStats.summary / total) * 100)}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#1C2128] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-400 rounded-full"
                      style={{ width: `${Math.min(100, (outlierAnalysis.missingStats.summary / total) * 100)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-[#8B949E]">Logistics Tech Stack</span>
                    <span className="font-mono text-white">
                      {outlierAnalysis.missingStats.techStack} ({Math.round((outlierAnalysis.missingStats.techStack / total) * 100)}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#1C2128] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-400 rounded-full"
                      style={{ width: `${Math.min(100, (outlierAnalysis.missingStats.techStack / total) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded bg-[#161B22] border border-[#2D333B] mt-3 text-[10px] text-[#8B949E]">
              💡 <strong>Action:</strong> Click <em>"Review & Fix"</em> on any prioritized lead below to launch Gemini Contact & Tech Stack Enrichment.
            </div>
          </div>
        </div>

        {/* Prioritized Manual Hygiene Review Queue Table */}
        <div className="mt-2">
          <div className="flex items-center justify-between text-[11px] mb-2">
            <span className="font-semibold text-white uppercase tracking-wider">
              Prioritized Manual Review Queue ({reviewQueue.length} records)
            </span>
            <span className="text-[#8B949E]">Ranked by review urgency</span>
          </div>

          <div className="overflow-x-auto max-h-[260px] border border-[#2D333B] rounded">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#0E1116] sticky top-0 z-10 border-b border-[#2D333B] text-[10px] text-[#8B949E] uppercase">
                <tr>
                  <th className="py-2 px-3">Urgency</th>
                  <th className="py-2 px-3">Score</th>
                  <th className="py-2 px-3">Decision Maker</th>
                  <th className="py-2 px-3">Company</th>
                  <th className="py-2 px-3">Missing Data Points</th>
                  <th className="py-2 px-3 text-right">Hygiene Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2D333B]/40 bg-[#161B22]">
                {reviewQueue.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#8B949E]">
                      ✓ No outlier leads in this category. All records conform to quality benchmarks.
                    </td>
                  </tr>
                ) : (
                  reviewQueue.slice(0, 15).map(lead => (
                    <tr key={lead.id} className="hover:bg-blue-500/[0.04] transition-colors">
                      <td className="py-2 px-3 whitespace-nowrap">
                        {lead.priorityTier === 'critical' ? (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                            Critical Outlier
                          </span>
                        ) : lead.priorityTier === 'attention' ? (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                            Needs Review
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            Clean
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 font-mono font-bold whitespace-nowrap">
                        <span className={lead.qualityScore < 70 ? 'text-rose-400' : lead.qualityScore < 80 ? 'text-amber-400' : 'text-emerald-400'}>
                          {lead.qualityScore}%
                        </span>
                      </td>
                      <td className="py-2 px-3 font-medium text-white whitespace-nowrap">
                        {lead.firstName} {lead.lastName}
                        <div className="text-[10px] text-[#8B949E] font-normal">{lead.jobTitle}</div>
                      </td>
                      <td className="py-2 px-3 text-[#E6E9EF] whitespace-nowrap">
                        {lead.company}
                        {lead.companyDomain ? (
                          <div className="text-[10px] text-[#8B949E] font-mono">{lead.companyDomain}</div>
                        ) : (
                          <div className="text-[10px] text-rose-400/80 italic">Missing domain</div>
                        )}
                      </td>
                      <td className="py-2 px-3">
                        <div className="flex flex-wrap gap-1 max-w-[280px]">
                          {lead.missingFields.length > 0 ? (
                            lead.missingFields.map((field, i) => (
                              <span key={i} className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-rose-500/10 text-rose-300 border border-rose-500/20">
                                {field}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] text-emerald-400 font-mono">None (All present)</span>
                          )}
                        </div>
                      </td>
                      <td className="py-2 px-3 text-right whitespace-nowrap">
                        {onSelectLead && (
                          <button
                            onClick={() => onSelectLead(lead)}
                            className="px-2.5 py-1 text-xs rounded bg-blue-600 hover:bg-blue-500 text-white font-medium inline-flex items-center gap-1 transition-colors shadow-sm"
                          >
                            <Sparkles className="w-3 h-3 text-cyan-200" />
                            <span>Review & Fix</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── 2. INDUSTRY DISTRIBUTION BAR CHART ── */}
      <div className="bg-[#161B22] border border-[#2D333B] rounded p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-400" />
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider">
              Lead Distribution by Industry Taxonomy
            </h3>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#8B949E]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-blue-500 inline-block" />
              Extracted Records
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-white/20 inline-block" />
              High Quality Slice
            </span>
          </div>
        </div>

        <div className="relative w-full overflow-hidden bg-[#0E1116] border border-[#2D333B] rounded p-2">
          <canvas ref={barCanvasRef} className="block w-full" />
        </div>

        {/* Grid summary cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-2">
          {entries.slice(0, 4).map(([industry, data], i) => (
            <div key={industry} className="p-2.5 rounded bg-[#161B22] border border-[#2D333B] text-xs">
              <div className="text-[#8B949E] text-[10px] uppercase font-semibold truncate">{industry}</div>
              <div className="text-base font-bold font-mono text-white mt-0.5">{data.count} Leads</div>
              <div className="text-[10px] text-emerald-400 mt-1 flex justify-between">
                <span>{Math.round((data.highQuality / data.count) * 100)}% Clean rate</span>
                <span className="text-[#8B949E]">{data.transCount} Trans / {data.logCount} Log</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 3. QUALITY SCORE DEGRADATION TREND OVER TIME ── */}
      <div className="bg-[#161B22] border border-[#2D333B] rounded p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-400" />
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider">
              Quality Score & Industry Degradation Trend Over Time
            </h3>
          </div>
          <div className="text-xs text-[#8B949E]">
            Tracking extraction accuracy and identifying degrading data sources over time
          </div>
        </div>

        <div className="relative w-full overflow-hidden bg-[#0E1116] border border-[#2D333B] rounded p-2">
          <canvas ref={trendCanvasRef} className="block w-full" />
        </div>

        {/* Industry Quality Degradation Risk Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {entries.map(([industry, data]) => {
            const industryLeads = leads.filter(l => (l.industry || 'Unknown') === industry);
            const avgScore = industryLeads.length > 0
              ? Math.round(industryLeads.reduce((acc, l) => acc + (l.qualityScore ?? 0), 0) / industryLeads.length)
              : 0;
            const isDegrading = avgScore < 75;

            return (
              <div key={industry} className="p-3 rounded bg-[#0E1116] border border-[#2D333B] flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">{industry}</div>
                  <div className="text-[10px] text-[#8B949E] mt-0.5">{industryLeads.length} leads extracted</div>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-bold font-mono ${isDegrading ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {avgScore}%
                  </div>
                  <div className={`text-[9px] font-medium px-1.5 py-0.5 rounded mt-0.5 inline-block ${
                    isDegrading ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  }`}>
                    {isDegrading ? 'Degrading ⚠️' : 'Stable 🟢'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
