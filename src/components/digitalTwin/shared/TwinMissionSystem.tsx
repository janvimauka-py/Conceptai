import React, { useState } from 'react';
import { TwinMission, TwinEnvironmentId } from '../../../types/digitalTwin';
import {
  CITY_MISSIONS,
  FACTORY_MISSIONS,
  DATACENTER_MISSIONS,
} from '../../../services/simulationEngines/whatIfAndMissions';
import { Target, CheckCircle2, Clock, Award, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

interface TwinMissionSystemProps {
  environment: TwinEnvironmentId;
  currentState: any;
  onApplyInitialSetup: (setup: Record<string, any>) => void;
}

export const TwinMissionSystem: React.FC<TwinMissionSystemProps> = ({
  environment,
  currentState,
  onApplyInitialSetup,
}) => {
  const missions: TwinMission[] =
    environment === 'smart_city'
      ? CITY_MISSIONS
      : environment === 'smart_factory'
      ? FACTORY_MISSIONS
      : DATACENTER_MISSIONS;

  const [activeMissionId, setActiveMissionId] = useState<string>(missions[0].id);
  const activeMission = missions.find((m) => m.id === activeMissionId) || missions[0];

  const isCompleted = activeMission.isComplete(currentState);

  const handleStartMission = (mission: TwinMission) => {
    setActiveMissionId(mission.id);
    onApplyInitialSetup(mission.initialSetup);
  };

  const tierColors = {
    beginner: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    intermediate: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    advanced: 'bg-purple-100 text-purple-800 border-purple-200',
  };

  return (
    <div className="bg-white rounded-card p-6 shadow-soft border border-white/60 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
        <div>
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-cyan-600" />
            <h3 className="font-bold text-base text-conceptText">Engineering Mission System</h3>
          </div>
          <p className="text-xs text-conceptText-muted mt-0.5">
            Step into the role of Lead Infrastructure Engineer. Complete objective-driven missions across 3 difficulty tiers.
          </p>
        </div>

        <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-slate-100 text-conceptText border border-slate-200">
          3 Missions Available
        </span>
      </div>

      {/* Mission Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {missions.map((m) => {
          const isSelected = activeMission.id === m.id;
          const complete = m.isComplete(currentState);

          return (
            <button
              key={m.id}
              onClick={() => handleStartMission(m)}
              className={`p-4 rounded-2xl text-left transition-all border ${
                isSelected
                  ? 'bg-cyan-50/70 border-cyan-500 shadow-xs ring-1 ring-cyan-500'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span
                  className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${tierColors[m.tier]}`}
                >
                  {m.tier}
                </span>
                {complete && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              </div>
              <h4 className="font-bold text-xs text-conceptText mb-1">{m.title}</h4>
              <p className="text-[11px] text-conceptText-muted line-clamp-2 leading-relaxed">
                {m.objective}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Mission Live Status Card */}
      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Award className="w-4 h-4 text-cyan-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-conceptText">
              Active Mission Objective: {activeMission.title}
            </span>
          </div>
          <button
            onClick={() => handleStartMission(activeMission)}
            className="text-xs text-cyan-700 font-bold hover:underline"
          >
            Reset Mission Setup
          </button>
        </div>

        <p className="text-xs md:text-sm text-conceptText font-medium leading-relaxed">
          {activeMission.objective}
        </p>

        <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs">
          <span className="font-bold text-conceptText block mb-0.5">Completion Criteria:</span>
          <span className="font-mono text-cyan-700">{activeMission.targetCriteria}</span>
        </div>

        {/* Real-time Status Feedback */}
        <div
          className={`p-4 rounded-xl border text-xs font-medium flex items-center space-x-2 transition-all ${
            isCompleted
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-amber-50 border-amber-300 text-amber-800'
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span>{activeMission.feedback.completed}</span>
            </>
          ) : (
            <>
              <Clock className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <span>{activeMission.feedback.inProgress}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
