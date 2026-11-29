import React from 'react';
import {
  TwinEnvironmentId,
  SmartCityState,
  SmartFactoryState,
  DataCenterState,
} from '../../../types/digitalTwin';
import { BarChart2, TrendingUp, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';

interface TwinAnalyticsPanelProps {
  environment: TwinEnvironmentId;
  cityState?: SmartCityState;
  factoryState?: SmartFactoryState;
  dataCenterState?: DataCenterState;
}

export const TwinAnalyticsPanel: React.FC<TwinAnalyticsPanelProps> = ({
  environment,
  cityState,
  factoryState,
  dataCenterState,
}) => {
  // Compute efficiency and health ratings based on environment
  let efficiencyScore = 85;
  let powerUsageKW = 0;
  let activeBottlenecks: string[] = [];

  if (environment === 'smart_city' && cityState) {
    powerUsageKW = cityState.gridPowerDemandKW;
    efficiencyScore = Math.max(
      20,
      Math.round(100 - cityState.congestionIndex * 0.5 - (cityState.airQualityIndex > 100 ? 25 : 0))
    );
    if (cityState.congestionIndex > 65) activeBottlenecks.push('Arterial Traffic Congestion Bottleneck');
    if (cityState.airQualityIndex > 120) activeBottlenecks.push('Elevated Atmospheric Particulate AQI');
    if (cityState.gridPowerDemandKW > 1100) activeBottlenecks.push('Substation Peak Grid Demand Warning');
  } else if (environment === 'smart_factory' && factoryState) {
    powerUsageKW = factoryState.factoryPowerKW;
    efficiencyScore = Math.max(
      15,
      Math.round(
        (factoryState.actualUnitsPerHour / Math.max(1, factoryState.targetUnitsPerHour)) * 90 -
          factoryState.qualityDefectRatePercent * 3
      )
    );
    if (factoryState.cncMachineTempC > 80) activeBottlenecks.push('CNC Spindle Thermal Accumulation');
    if (factoryState.qualityDefectRatePercent > 3.0) activeBottlenecks.push('Optical QC Defect Rate Spike');
    if (!factoryState.isRunning) activeBottlenecks.push('Production Line Offline');
  } else if (environment === 'data_center' && dataCenterState) {
    powerUsageKW = dataCenterState.totalPowerDrawKW;
    efficiencyScore = Math.max(
      25,
      Math.round(100 - (dataCenterState.powerUsageEffectiveness - 1.0) * 80)
    );
    if (dataCenterState.cpuGpuAvgTempC > 75) activeBottlenecks.push('High-Density Compute Thermal Stress');
    if (dataCenterState.powerUsageEffectiveness > 1.5) activeBottlenecks.push('Elevated Cooling PUE Overhead');
    if (dataCenterState.storageCapacityUsedPercent > 90) activeBottlenecks.push('NVMe SAN Capacity Threshold');
  }

  return (
    <div className="bg-white rounded-card p-6 shadow-soft border border-white/60 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
        <div className="flex items-center space-x-2">
          <BarChart2 className="w-5 h-5 text-cyan-600" />
          <h3 className="font-bold text-base text-conceptText">Digital Twin Analytics & Comparison</h3>
        </div>
        <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-slate-100 text-conceptText">
          Baseline vs Current State
        </span>
      </div>

      {/* High-Level Efficiency KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between text-conceptText-muted mb-1">
            <span className="text-xs font-semibold uppercase">System Efficiency</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-black font-mono text-emerald-600">
            {efficiencyScore}%
          </div>
          <p className="text-[11px] text-conceptText-muted mt-1">
            Calculated from operational invariants
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between text-conceptText-muted mb-1">
            <span className="text-xs font-semibold uppercase">Total Power Draw</span>
            <Zap className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="text-3xl font-black font-mono text-cyan-700">
            {powerUsageKW} <span className="text-sm font-normal">kW</span>
          </div>
          <p className="text-[11px] text-conceptText-muted mt-1">
            Real-time aggregate consumption
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between text-conceptText-muted mb-1">
            <span className="text-xs font-semibold uppercase">Detected Anomalies</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className={`text-3xl font-black font-mono ${activeBottlenecks.length > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
            {activeBottlenecks.length}
          </div>
          <p className="text-[11px] text-conceptText-muted mt-1">
            {activeBottlenecks.length === 0 ? 'All subsystems nominal' : 'Active alerts requiring intervention'}
          </p>
        </div>
      </div>

      {/* Detected Hazards & Bottlenecks */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-conceptText block mb-1">
          Active Engineering Bottlenecks & Warnings
        </span>
        {activeBottlenecks.length === 0 ? (
          <div className="flex items-center space-x-2 text-xs text-emerald-700 font-medium p-2 bg-emerald-50 rounded-xl border border-emerald-200">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>No active bottlenecks detected. Operating parameters remain within safety tolerances.</span>
          </div>
        ) : (
          <div className="space-y-1.5">
            {activeBottlenecks.map((b, i) => (
              <div
                key={i}
                className="flex items-center space-x-2 text-xs text-amber-800 font-medium p-2.5 bg-amber-50 rounded-xl border border-amber-200"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>{b}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
