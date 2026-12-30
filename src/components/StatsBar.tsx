import React, { useEffect, useRef } from 'react';
import { LeadRecord } from '../types';
import { CheckCircle2, AlertTriangle, CopyX, Award, Database } from 'lucide-react';

interface StatsBarProps {
  leads: LeadRecord[];
  dupesRemoved: number;
}

export const StatsBar: React.FC<StatsBarProps> = ({ leads, dupesRemoved }) => {
  const total = leads.length;
  const clean = leads.filter(l => l.quality === 'high').length;
  const flagged = leads.filter(l => l.quality !== 'high').length;
  const avgScore = total > 0 ? Math.round(leads.reduce((acc, l) => acc + l.qualityScore, 0) / total) : 0;

  // History buffers for sparklines
  const totalHistory = useRef<number[]>([0, 2, 4, 6, 8, 12, total]);
  const cleanHistory = useRef<number[]>([0, 2, 3, 5, 7, 10, clean]);
  const flaggedHistory = useRef<number[]>([0, 0, 1, 1, 1, 2, flagged]);
  const dupesHistory = useRef<number[]>([0, 0, 1, 1, 2, 2, dupesRemoved]);

  const canvasRef1 = useRef<HTMLCanvasElement>(null);
  const canvasRef2 = useRef<HTMLCanvasElement>(null);
  const canvasRef3 = useRef<HTMLCanvasElement>(null);
  const canvasRef4 = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Push new values
    const pushVal = (refArr: React.MutableRefObject<number[]>, val: number) => {
      refArr.current.push(val);
      if (refArr.current.length > 16) refArr.current.shift();
    };
    pushVal(totalHistory, total);
    pushVal(cleanHistory, clean);
    pushVal(flaggedHistory, flagged);
    pushVal(dupesHistory, dupesRemoved);

    const drawSparkline = (canvas: HTMLCanvasElement | null, data: number[], strokeColor: string) => {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (data.length < 2) return;
      const max = Math.max(...data, 1);
      const min = Math.min(...data, 0);
      const range = max - min || 1;

      ctx.beginPath();
      data.forEach((val, i) => {
        const x = (i / (data.length - 1)) * (w - 4) + 2;
        const y = h - ((val - min) / range) * (h - 6) - 3;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Dot on last element
      const lastX = w - 2;
      const lastY = h - ((data[data.length - 1] - min) / range) * (h - 6) - 3;
      ctx.fillStyle = strokeColor;
      ctx.beginPath();
      ctx.arc(lastX, lastY, 2, 0, Math.PI * 2);
      ctx.fill();
    };

    drawSparkline(canvasRef1.current, totalHistory.current, '#58A6FF');
    drawSparkline(canvasRef2.current, cleanHistory.current, '#3FB950');
    drawSparkline(canvasRef3.current, flaggedHistory.current, '#D29922');
    drawSparkline(canvasRef4.current, dupesHistory.current, '#F85149');
  }, [total, clean, flagged, dupesRemoved]);

  const cards = [
    {
      label: 'Total Leads Extracted',
      value: total,
      icon: <Database className="w-4 h-4 text-blue-400" />,
      canvasRef: canvasRef1,
      color: 'text-blue-400',
      subtext: `${total} profiles loaded in SQLite session`
    },
    {
      label: 'Clean Records',
      value: clean,
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
      canvasRef: canvasRef2,
      color: 'text-emerald-400',
      subtext: total > 0 ? `${Math.round((clean / total) * 100)}% passed full hygiene` : 'Awaiting records'
    },
    {
      label: 'Flagged / Needs Review',
      value: flagged,
      icon: <AlertTriangle className="w-4 h-4 text-amber-400" />,
      canvasRef: canvasRef3,
      color: 'text-amber-400',
      subtext: 'Missing city or partial company name'
    },
    {
      label: 'Dupes Prevented',
      value: dupesRemoved,
      icon: <CopyX className="w-4 h-4 text-rose-400" />,
      canvasRef: canvasRef4,
      color: 'text-rose-400',
      subtext: 'RapidFuzz deduplication > 92%'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((c, i) => (
        <div
          key={i}
          className="bg-[#161B22] border border-[#2D333B] hover:border-[#444c56] rounded p-3 transition-colors flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B949E]">
              {c.label}
            </span>
            <div className="p-1 rounded bg-[#1C2128] border border-[#2D333B]/50">
              {c.icon}
            </div>
          </div>

          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold font-mono text-[#E6E9EF] tracking-tight">
              {c.value.toLocaleString()}
            </span>
            <div className="w-20 h-5 relative flex items-center justify-end">
              <canvas
                ref={c.canvasRef}
                width={80}
                height={20}
                className="w-20 h-5 block opacity-80 group-hover:opacity-100 transition-opacity"
              />
            </div>
          </div>

          <div className="text-[10px] text-[#636C76] mt-1.5 flex items-center justify-between">
            <span>{c.subtext}</span>
          </div>
        </div>
      ))}
    </div>
  );
};
