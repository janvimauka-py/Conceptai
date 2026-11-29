import React from 'react';
import {
  TwinEnvironmentId,
  SmartCityState,
  SmartFactoryState,
  DataCenterState,
} from '../../../types/digitalTwin';
import { Activity, Gauge, Zap, Thermometer, Wind, Wifi, ShieldAlert } from 'lucide-react';

interface SensorTelemetryDashboardProps {
  environment: TwinEnvironmentId;
  cityState?: SmartCityState;
  factoryState?: SmartFactoryState;
  dataCenterState?: DataCenterState;
}

export const SensorTelemetryDashboard: React.FC<SensorTelemetryDashboardProps> = ({
  environment,
  cityState,
  factoryState,
  dataCenterState,
}) => {
  return (
    <div className="bg-white rounded-card p-6 shadow-soft border border-white/60 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
        <div className="flex items-center space-x-2">
          <Activity className="w-5 h-5 text-cyan-600 animate-pulse" />
          <h3 className="font-bold text-base text-conceptText">Live Sensor Telemetry Bus</h3>
        </div>
        <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 uppercase tracking-widest border border-slate-200">
          Simulated Data • Deterministic Physics Engine
        </span>
      </div>

      {/* SMART CITY SENSOR READINGS */}
      {environment === 'smart_city' && cityState && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Grid Power Draw
            </span>
            <div className="text-2xl font-black font-mono text-cyan-600 mt-1">
              {cityState.gridPowerDemandKW} <span className="text-xs font-normal">kW</span>
            </div>
            <p className="text-[11px] text-emerald-600 font-medium mt-1">
              Solar offsets: +{cityState.solarGenerationKW} kW
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Traffic Congestion Index
            </span>
            <div
              className={`text-2xl font-black font-mono mt-1 ${
                cityState.congestionIndex > 70 ? 'text-red-500' : 'text-emerald-600'
              }`}
            >
              {cityState.congestionIndex}%
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Signal: {cityState.trafficSignalState.toUpperCase()}
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Air Quality Index (AQI)
            </span>
            <div
              className={`text-2xl font-black font-mono mt-1 ${
                cityState.airQualityIndex > 100 ? 'text-amber-500' : 'text-emerald-600'
              }`}
            >
              {cityState.airQualityIndex} <span className="text-xs font-normal">AQI</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              CO₂: {cityState.co2EmissionsPPM} ppm
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Potable Water Mains
            </span>
            <div className="text-2xl font-black font-mono text-blue-600 mt-1">
              {cityState.waterPressurePSI} <span className="text-xs font-normal">PSI</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Reservoir: {cityState.waterReservoirLevel}% full
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Floodwater Surge Level
            </span>
            <div
              className={`text-2xl font-black font-mono mt-1 ${
                cityState.floodWaterLevelM > 0.4 ? 'text-red-500' : 'text-emerald-600'
              }`}
            >
              +{cityState.floodWaterLevelM} <span className="text-xs font-normal">m</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Rain: {cityState.rainfallMMHr} mm/hr • Drains: {cityState.drainageCapacityPercent}%
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Substation Transformer Temp
            </span>
            <div
              className={`text-2xl font-black font-mono mt-1 ${
                cityState.transformerTempC > 80 ? 'text-red-500' : 'text-amber-600'
              }`}
            >
              {cityState.transformerTempC} <span className="text-xs font-normal">°C</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Ambient: {cityState.ambientTempC} °C
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Bridge Structural Sway
            </span>
            <div
              className={`text-2xl font-black font-mono mt-1 ${
                cityState.bridgeSwayMM > 150 ? 'text-red-500' : 'text-indigo-600'
              }`}
            >
              {cityState.bridgeSwayMM} <span className="text-xs font-normal">mm</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Wind: {cityState.windSpeedKmh} km/h
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Wind Turbine Generation
            </span>
            <div className="text-2xl font-black font-mono text-emerald-600 mt-1">
              {cityState.windGenerationKW} <span className="text-xs font-normal">kW</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              {cityState.windSpeedKmh > 95 ? 'Cut-out brake active' : 'Nominal tracking'}
            </p>
          </div>
        </div>
      )}

      {/* SMART FACTORY SENSOR READINGS */}
      {environment === 'smart_factory' && factoryState && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Hourly Output
            </span>
            <div className="text-2xl font-black font-mono text-cyan-600 mt-1">
              {factoryState.actualUnitsPerHour}{' '}
              <span className="text-xs font-normal">units/hr</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Target: {factoryState.targetUnitsPerHour} u/h
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              CNC Spindle Temperature
            </span>
            <div
              className={`text-2xl font-black font-mono mt-1 ${
                factoryState.cncMachineTempC > 80 ? 'text-red-500' : 'text-emerald-600'
              }`}
            >
              {factoryState.cncMachineTempC} <span className="text-xs font-normal">°C</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Vibration: {factoryState.vibrationMMs} mm/s
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Quality Defect Rate
            </span>
            <div
              className={`text-2xl font-black font-mono mt-1 ${
                factoryState.qualityDefectRatePercent > 3.0 ? 'text-amber-500' : 'text-emerald-600'
              }`}
            >
              {factoryState.qualityDefectRatePercent}%
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Tolerance: ±0.02 mm
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Drive Power Draw
            </span>
            <div className="text-2xl font-black font-mono text-conceptText mt-1">
              {factoryState.factoryPowerKW} <span className="text-xs font-normal">kW</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Hydraulics: {factoryState.hydraulicPressureBar} bar
            </p>
          </div>
        </div>
      )}

      {/* DATA CENTER SENSOR READINGS */}
      {environment === 'data_center' && dataCenterState && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Power Usage Effectiveness
            </span>
            <div
              className={`text-2xl font-black font-mono mt-1 ${
                dataCenterState.powerUsageEffectiveness > 1.5 ? 'text-amber-500' : 'text-emerald-600'
              }`}
            >
              {dataCenterState.powerUsageEffectiveness}{' '}
              <span className="text-xs font-normal">PUE</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Total Draw: {dataCenterState.totalPowerDrawKW} kW
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Server Die Core Temp
            </span>
            <div
              className={`text-2xl font-black font-mono mt-1 ${
                dataCenterState.cpuGpuAvgTempC > 75 ? 'text-red-500' : 'text-emerald-600'
              }`}
            >
              {dataCenterState.cpuGpuAvgTempC} <span className="text-xs font-normal">°C</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Cooling: {dataCenterState.cracCoolingCapacityKW} kW
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Spine Fabric Throughput
            </span>
            <div className="text-2xl font-black font-mono text-cyan-600 mt-1">
              {dataCenterState.networkThroughputGbps}{' '}
              <span className="text-xs font-normal">Gbps</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Workload: {dataCenterState.serverWorkloadPercent}%
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-conceptText-muted uppercase block">
              Flash SAN IOPS
            </span>
            <div className="text-2xl font-black font-mono text-purple-600 mt-1">
              {Math.round(dataCenterState.storageIops / 1000)}{' '}
              <span className="text-xs font-normal">k IOPS</span>
            </div>
            <p className="text-[11px] text-conceptText-muted mt-1">
              Storage Utilized: {dataCenterState.storageCapacityUsedPercent}%
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
