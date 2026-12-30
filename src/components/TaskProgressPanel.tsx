import React from 'react';
import { LeadRecord } from '../types';
import { Play, Pause, FastForward, CheckCircle, Activity, Layers } from 'lucide-react';

interface TaskProgressPanelProps {
  isExtracting: boolean;
  progress: number;
  currentStep: number;
  totalSteps: number;
  leads: LeadRecord[];
  onStart: () => void;
  onPause: () => void;
  onStepNext: () => void;
}

export const TaskProgressPanel: React.FC<TaskProgressPanelProps> = ({
  isExtracting,
  progress,
  currentStep,
  totalSteps,
  leads,
  onStart,
  onPause,
  onStepNext
}) => {
  const transCount = leads.filter(l => (l.jobTitle || '').toLowerCase().includes('transport')).length;
  const logCount = leads.filter(l => (l.jobTitle || '').toLowerCase().includes('logistic')).length;
  const otherCount = leads.length - transCount - logCount;
  const totalLeads = leads.length || 1;

  const transPct = Math.round((transCount / totalLeads) * 100);
  const logPct = Math.round((logCount / totalLeads) * 100);

  const getStatusBadge = () => {
    if (isExtracting) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 animate-pulse">
          <Activity className="w-3 h-3 animate-spin" /> Celery Executing
        </span>
      );
    }
    if (progress >= 100) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-blue-500/15 text-blue-400 border border-blue-500/30">
          <CheckCircle className="w-3 h-3" /> Batch Complete
        </span>
      );
    }
    if (progress > 0) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30">
          <Pause className="w-3 h-3" /> Task Paused
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-[#1C2128] text-[#8B949E] border border-[#2D333B]">
        Idle (Ready)
      </span>
    );
  };

  return (
    <div className="bg-[#161B22] border border-[#2D333B] rounded p-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2D333B]/70">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <span className="font-semibold text-xs tracking-tight text-white uppercase">
            Celery Task Pipeline Monitor
          </span>
          <span className="text-[11px] font-mono text-[#8B949E] hidden sm:inline">
            task: 0x{Math.abs(Math.sin(currentStep || 1) * 10000000 | 0).toString(16)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {getStatusBadge()}
          <div className="flex items-center gap-1 pl-2 border-l border-[#2D333B]">
            {isExtracting ? (
              <button
                onClick={onPause}
                className="px-2 py-1 text-xs rounded bg-[#1C2128] hover:bg-[#2D333B] border border-[#2D333B] text-[#E6E9EF] flex items-center gap-1 transition-colors"
                title="Pause Celery Worker"
              >
                <Pause className="w-3 h-3 text-amber-400" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                onClick={onStart}
                className="px-2 py-1 text-xs rounded bg-blue-600 hover:bg-blue-500 border border-blue-500 text-white font-medium flex items-center gap-1 transition-colors"
                title="Start Extraction Task"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{progress > 0 && progress < 100 ? 'Resume' : 'Run Batch'}</span>
              </button>
            )}
            <button
              onClick={onStepNext}
              disabled={isExtracting}
              className="px-2 py-1 text-xs rounded bg-[#1C2128] hover:bg-[#2D333B] disabled:opacity-40 border border-[#2D333B] text-[#8B949E] hover:text-[#E6E9EF] flex items-center gap-1 transition-colors"
              title="Simulate single record step"
            >
              <FastForward className="w-3 h-3" />
              <span>Step</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Progress Bar */}
      <div className="mt-3">
        <div className="flex justify-between items-center text-xs mb-1.5 font-mono">
          <span className="text-[#8B949E] flex items-center gap-2">
            <span>
              {isExtracting
                ? `Ingesting Lead ${currentStep} of ${totalSteps} via Sales Navigator Proxy...`
                : progress >= 100
                ? 'Batch run finalized. Ready for next query.'
                : 'Awaiting task trigger.'}
            </span>
          </span>
          <span className="font-semibold text-white">{progress}%</span>
        </div>

        {/* Outer bar */}
        <div className="h-2 w-full bg-[#0E1116] rounded-full overflow-hidden p-0.5 border border-[#2D333B]/60">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 rounded-full transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      </div>

      {/* Sub-Track Progress (Transportation vs Logistics) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-[#2D333B]/40">
        <div>
          <div className="flex justify-between text-[11px] mb-1">
            <span className="text-[#8B949E] flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              Transportation Managers
            </span>
            <span className="font-mono text-white text-[11px]">
              {transCount} ({transPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full bg-[#0E1116] rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-400 rounded-full transition-all duration-300"
              style={{ width: `${transPct}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-[11px] mb-1">
            <span className="text-[#8B949E] flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
              Logistics & Supply Chain Managers
            </span>
            <span className="font-mono text-white text-[11px]">
              {logCount} ({logPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full bg-[#0E1116] rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-400 rounded-full transition-all duration-300"
              style={{ width: `${logPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
