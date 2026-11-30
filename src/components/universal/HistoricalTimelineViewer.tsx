import React, { useState } from 'react';
import { Calendar, ChevronRight, History, Flag } from 'lucide-react';
import { TimelineEvent } from '../../types/universalAI';

interface HistoricalTimelineViewerProps {
  timelineEvents: TimelineEvent[];
  title?: string;
}

export const HistoricalTimelineViewer: React.FC<HistoricalTimelineViewerProps> = ({
  timelineEvents,
  title = 'Chronological Historical Timeline & Turning Points',
}) => {
  const [selectedEventIdx, setSelectedEventIdx] = useState<number>(0);

  const events = timelineEvents && timelineEvents.length > 0 ? timelineEvents : [
    { year: '1939', title: 'Outbreak of Global War', description: 'Germany invades Poland on September 1; Britain and France declare war.' },
    { year: '1941', title: 'Operation Barbarossa & Pearl Harbor', description: 'Invasion of USSR; Japanese attack on Pearl Harbor brings US into the conflict.' },
    { year: '1944', title: 'Normandy D-Day Landings', description: 'Massive Allied amphibious landings in France establish the Western Front.' },
    { year: '1945', title: 'Axis Surrender & UN Charter', description: 'Unconditional surrender of Germany and Japan; founding of the United Nations.' },
  ];

  const activeEvent = events[selectedEventIdx] || events[0];

  return (
    <div className="space-y-4 rounded-2xl bg-slate-900/90 border border-amber-500/30 p-5 md:p-6 shadow-xl backdrop-blur-md text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">{title}</h3>
            <p className="text-[11px] text-amber-400/80 font-medium">
              Sequential milestones, strategic causality, and global impacts
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-950/80 text-amber-300 border border-amber-800/60 flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          <span>Timeline</span>
        </span>
      </div>

      {/* Horizontal Milestone Strip */}
      <div className="relative py-4 overflow-x-auto">
        <div className="flex items-center justify-between min-w-[500px] relative px-4">
          {/* Connecting Line */}
          <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 bg-slate-800 z-0" />

          {events.map((ev, idx) => {
            const isSelected = selectedEventIdx === idx;
            return (
              <button
                key={idx}
                onClick={() => setSelectedEventIdx(idx)}
                className="relative z-10 flex flex-col items-center group focus:outline-none"
              >
                {/* Year Badge */}
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold mb-2 transition-all ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30 scale-110'
                      : 'bg-slate-800 text-slate-400 group-hover:text-white'
                  }`}
                >
                  {ev.year}
                </span>

                {/* Node Circle */}
                <div
                  className={`w-4 h-4 rounded-full border-2 transition-all flex items-center justify-center ${
                    isSelected
                      ? 'border-amber-400 bg-amber-400 scale-125'
                      : 'border-slate-600 bg-slate-900 group-hover:border-slate-400'
                  }`}
                >
                  {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                </div>

                {/* Short Title */}
                <span className="text-[11px] font-semibold text-slate-300 mt-2 max-w-[100px] truncate text-center">
                  {ev.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Milestone Detail Spotlight */}
      <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono text-xs font-bold">
              {activeEvent.year}
            </span>
            <h4 className="text-sm font-bold text-white">{activeEvent.title}</h4>
          </div>
          <span className="text-[10px] text-slate-400">Milestone {selectedEventIdx + 1} of {events.length}</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed pt-1">
          {activeEvent.description}
        </p>
      </div>
    </div>
  );
};
