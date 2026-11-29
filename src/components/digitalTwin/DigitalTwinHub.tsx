import React from 'react';
import { TwinEnvironmentId } from '../../types/digitalTwin';
import { Building2, Factory, Server, ArrowRight, Activity, ShieldCheck, Sparkles } from 'lucide-react';

interface DigitalTwinHubProps {
  onSelectEnvironment: (env: TwinEnvironmentId) => void;
}

export const DigitalTwinHub: React.FC<DigitalTwinHubProps> = ({ onSelectEnvironment }) => {
  const environments = [
    {
      id: 'smart_city' as TwinEnvironmentId,
      title: 'Smart City Twin',
      subtitle: 'Urban Grid, Transportation, & Utilities',
      description: 'Simulate urban traffic flows, power grid distribution, streetlight networks, municipal water pressure, and localized air quality.',
      icon: <Building2 className="w-8 h-8 text-cyan-600" />,
      color: 'from-cyan-500/10 to-blue-500/5',
      badge: 'Urban Infrastructure',
      metrics: ['Adaptive Traffic Signals', 'Substation Micro-grid', 'Aqueduct Hydraulics'],
    },
    {
      id: 'smart_factory' as TwinEnvironmentId,
      title: 'Smart Factory Twin',
      subtitle: 'Industry 4.0 Automated Manufacturing Line',
      description: 'Operate variable-speed conveyor systems, multi-axis robotic pick-and-place arms, high-speed CNC milling machines, and optical inspection stations.',
      icon: <Factory className="w-8 h-8 text-amber-600" />,
      color: 'from-amber-500/10 to-orange-500/5',
      badge: 'Industrial Automation',
      metrics: ['Conveyor Speed Control', 'CNC Spindle Thermal Model', 'Automated Quality QC'],
    },
    {
      id: 'data_center' as TwinEnvironmentId,
      title: 'Data Center Twin',
      subtitle: 'Hyperscale Compute & Mission-Critical Thermal',
      description: 'Manage 42U high-density server racks, dual-socket CPU/GPU workloads, CRAC chilled-water cooling loops, PDU power busways, and PUE efficiency.',
      icon: <Server className="w-8 h-8 text-purple-600" />,
      color: 'from-purple-500/10 to-indigo-500/5',
      badge: 'Hyperscale Systems',
      metrics: ['PUE Energy Modeling', 'Cold Aisle Containment', 'Compute Load Shedding'],
    },
  ];

  return (
    <div className="space-y-8 pb-12 animate-fade-in">
      {/* Hero Welcome Header */}
      <div className="bg-gradient-to-br from-white via-white to-cyan-50/30 rounded-card-lg p-6 md:p-10 shadow-soft border border-white/80 relative overflow-hidden">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-cyan-100/80 text-cyan-800 text-xs font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
            <span>Digital Twin Engineering Laboratory</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-conceptText tracking-tight">
            Welcome to <span className="text-cyan-600">Digital Twin Lab</span>
          </h1>
          <p className="text-sm md:text-base text-conceptText-muted font-medium">
            Explore. Simulate. Experiment. Understand.
          </p>
          <p className="text-xs md:text-sm text-conceptText-muted max-w-2xl leading-relaxed pt-1">
            Step into production-grade virtual replicas of physical infrastructure. Manipulate live variables,
            trigger stress failures, test what-if engineering hypotheses, and analyze deterministic physics telemetry in real time.
          </p>
        </div>
      </div>

      {/* 3 Major Environment Selection Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {environments.map((env) => (
          <div
            key={env.id}
            onClick={() => onSelectEnvironment(env.id)}
            className="bg-white rounded-card-lg p-6 md:p-8 shadow-soft border border-slate-200/80 hover:border-cyan-500/60 hover:shadow-soft-lg transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="p-3 rounded-2xl bg-slate-100 group-hover:bg-cyan-50 transition-colors">
                  {env.icon}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                  {env.badge}
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-conceptText group-hover:text-cyan-700 transition-colors">
                  {env.title}
                </h3>
                <p className="text-xs font-semibold text-cyan-600 mt-0.5">{env.subtitle}</p>
                <p className="text-xs text-conceptText-muted mt-2 leading-relaxed">
                  {env.description}
                </p>
              </div>

              <div className="space-y-1.5 pt-2">
                {env.metrics.map((m, idx) => (
                  <div key={idx} className="flex items-center space-x-2 text-[11px] text-slate-600 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                    <span>{m}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-700 group-hover:underline">
                Launch Interactive Simulation
              </span>
              <div className="w-8 h-8 rounded-full bg-cyan-50 group-hover:bg-cyan-600 group-hover:text-white text-cyan-700 flex items-center justify-center transition-all">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
