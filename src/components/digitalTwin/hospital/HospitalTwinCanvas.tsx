import React, { useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  HospitalSimulationState,
  buildHospitalHumanCharacters,
} from '../../../services/simulationEngines/hospitalSimulationEngine';
import {
  HumanCharacterSpec,
  InspectableTwinObject,
  QualityPreset,
} from '../../../types/digitalTwin';
import { HumanCharacterSystem } from '../engine/HumanCharacterSystem';
import { HumanViewportOverlayCard } from '../engine/HumanViewportOverlayCard';
import {
  HumanDebugOverlayBadge,
  HumanDebugSceneProbe,
  HumanDebugSummary,
} from '../engine/HumanCharacterDebugCheck';
import { UndergroundNetworkLayer } from '../engine/UndergroundNetworkLayer';
import { WebGLErrorBoundary } from '../engine/WebGLErrorBoundary';
import { getCityTextures } from '../../../utils/cityProceduralTextures';
import { Camera, Maximize2, Minimize2 } from 'lucide-react';

export type HospitalCameraPresetId = 'icu_room' | 'cutaway_both' | 'floor1_utility' | 'floor2_all';

interface HospitalTwinCanvasProps {
  state: HospitalSimulationState;
  viewMode: 'exterior' | 'interior';
  selectedFloor: number;
  showUnderground: boolean;
  selectedCharacterId: string | null;
  onSelectCharacter: (c: HumanCharacterSpec) => void;
  onClearCharacter?: () => void;
  onSelectObject: (obj: InspectableTwinObject) => void;
  highlightAffected?: boolean;
  onToggleHighlightAffected?: () => void;
  onOpenSolutions?: () => void;
  qualityPreset?: QualityPreset;
  reducedMotion?: boolean;
  compactMode?: boolean;
}

const HOSPITAL_CAMERAS: Record<
  HospitalCameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  icu_room: {
    label: 'ICU Room',
    pos: [-1.4, 6.6, 2.4],
    target: [-4.8, 4.45, -2.6],
  },
  floor2_all: {
    label: 'Floor 2 Wards',
    pos: [0.5, 11.8, 12.2],
    target: [0, 3.8, -1.0],
  },
  cutaway_both: {
    label: '2-Floor Cutaway',
    pos: [10.8, 11.2, 13.8],
    target: [0.6, 2.2, -1.2],
  },
  floor1_utility: {
    label: 'Floor 1 Electrical & ER',
    pos: [2.8, 8.2, 11.2],
    target: [1.2, 1.0, -0.5],
  },
};

function createEcgMonitorTexture(
  status: 'grid' | 'backup' | 'lost',
  sourceLabel: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = status === 'lost' ? '#1E0A0C' : '#0B1726';
    ctx.fillRect(0, 0, 256, 160);

    ctx.strokeStyle = status === 'lost' ? '#D85D65' : status === 'backup' ? '#D99B42' : '#319B70';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 248, 152);

    ctx.fillStyle = status === 'lost' ? '#FCA5A5' : status === 'backup' ? '#FCD34D' : '#4ADE80';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(status === 'lost' ? 'POWER FAULT!' : 'HR 76  SpO2 98%', 14, 34);

    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#E2E8F0';
    ctx.fillText(`BUS: ${sourceLabel}`, 14, 58);

    // Draw ECG waveform trace
    ctx.beginPath();
    ctx.strokeStyle = status === 'lost' ? '#EF4444' : status === 'backup' ? '#FBBF24' : '#22C55E';
    ctx.lineWidth = 3;
    for (let x = 14; x < 242; x += 2) {
      let y = 112;
      if (status !== 'lost') {
        const phase = (x - 14) % 56;
        if (phase > 18 && phase < 22) y = 98;
        else if (phase >= 22 && phase < 26) y = 76;
        else if (phase >= 26 && phase < 30) y = 128;
        else if (phase >= 30 && phase < 36) y = 104;
      }
      if (x === 14) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const DetailedHospitalBed: React.FC<{
  position: [number, number, number];
  blanketColor?: string;
}> = ({ position, blanketColor = '#DBEAFE' }) => {
  return (
    <group position={position}>
      {/* Wheeled Steel Chassis Base */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[1.18, 0.14, 2.08]} />
        <meshStandardMaterial color="#64748B" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* 4 Bed Wheels */}
      {[
        [-0.5, 0.08, -0.9],
        [0.5, 0.08, -0.9],
        [-0.5, 0.08, 0.9],
        [0.5, 0.08, 0.9],
      ].map((wp, idx) => (
        <mesh key={idx} position={wp as [number, number, number]}>
          <cylinderGeometry args={[0.08, 0.08, 0.08, 10]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
      ))}
      {/* Motorized Bed Deck & Mattress (Top reaches exactly y = 0.63 above local floor!) */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.22, 0.22, 2.15]} />
        <meshStandardMaterial color={blanketColor} roughness={0.75} />
      </mesh>
      {/* Soft Head Pillow */}
      <mesh position={[0, 0.67, -0.82]} castShadow>
        <boxGeometry args={[0.66, 0.09, 0.36]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
      </mesh>
      {/* Headboard & Footboard Panels */}
      <mesh position={[0, 0.72, -1.1]} castShadow>
        <boxGeometry args={[1.28, 0.62, 0.08]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.62, 1.1]} castShadow>
        <boxGeometry args={[1.28, 0.44, 0.08]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.4} />
      </mesh>
      {/* Chrome Side Safety Bedrails */}
      {[-0.64, 0.64].map((rx, idx) => (
        <mesh key={idx} position={[rx, 0.66, -0.2]} castShadow>
          <boxGeometry args={[0.04, 0.22, 1.15]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.65} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
};

// Smooth Camera Controller moving between ICU Room, Floor 2 Wards, 2-Floor Cutaway, Floor 1, and Exterior
const HospitalCameraController: React.FC<{
  viewMode: 'exterior' | 'interior';
  selectedFloor: number;
  showUnderground: boolean;
  cameraPreset: HospitalCameraPresetId;
}> = ({ viewMode, selectedFloor, showUnderground, cameraPreset }) => {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (!controlsRef.current) return;
    if (showUnderground && viewMode === 'exterior') {
      camera.position.set(14, 7, 19);
      controlsRef.current.target.set(0, -1, 0);
    } else if (viewMode === 'interior') {
      const p = HOSPITAL_CAMERAS[cameraPreset] || HOSPITAL_CAMERAS.icu_room;
      camera.position.set(...p.pos);
      controlsRef.current.target.set(...p.target);
    } else {
      camera.position.set(17, 12.5, 19);
      controlsRef.current.target.set(0, 2.5, 0);
    }
    controlsRef.current.update();
  }, [viewMode, selectedFloor, showUnderground, cameraPreset, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      maxPolarAngle={Math.PI / 2 - 0.03}
      minDistance={3.2}
      maxDistance={42}
    />
  );
};

// Detailed Multi-Room Floor 1 Interior (ER, MRI Suite, Pharmacy, Electrical Switchgear, UPS & Backup Generator)
const HospitalFloor1Interior: React.FC<{
  state: HospitalSimulationState;
  onSelectObject: (obj: InspectableTwinObject) => void;
}> = ({ state, onSelectObject }) => {
  const smokeRef = useRef<THREE.Group>(null);
  const fireBeaconRef = useRef<THREE.Mesh>(null);

  const hasCritical = state.electrical.criticalLoadPowered;
  const hasNonEss = state.electrical.nonEssentialLoadPowered;
  const genRunning = state.electrical.activeSource === 'BACKUP_GENERATOR';
  const hasEvacFix = state.appliedSolutions.includes('accessible_fire_exits');

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (smokeRef.current && state.smokeZoneActive) {
      smokeRef.current.children.forEach((puff, i) => {
        puff.position.y = 1.2 + Math.sin(t * 1.4 + i) * 0.45;
      });
    }
    if (fireBeaconRef.current && state.fireAlarmActive) {
      const flash = Math.sin(t * 9) > 0;
      (fireBeaconRef.current.material as THREE.MeshBasicMaterial).color.set(
        flash ? '#D85D65' : '#450A0A'
      );
    }
  });

  return (
    <group position={[0, 0.1, 0]}>
      {/* Floor 1 Structural Slab (Surface y = 0.20) */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[20, 0.2, 12]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
      </mesh>

      {/* Center hallway partition */}
      <mesh position={[-3.5, 1.2, -1.5]}>
        <boxGeometry args={[12.5, 2.2, 0.15]} />
        <meshStandardMaterial color="#F8FAFC" />
      </mesh>

      {/* 1. EMERGENCY DEPARTMENT & AMBULANCE ENTRANCE */}
      <group
        position={[-6, 0.1, 3]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'hosp_er',
            name: 'Emergency Department & Triage Bay',
            category: 'Hospital Clinical Floor 1',
            status: hasCritical ? 'operational' : 'alert',
            description:
              'Acute ambulance arrival bay, stabilization stretchers, and emergency lighting circuit.',
            specifications: {
              Lighting: hasNonEss ? 'Full Normal' : 'Emergency Strip Active',
              Power: state.electrical.activeSource.replace('_', ' '),
            },
          });
        }}
      >
        <Text position={[0, 2.7, 0]} fontSize={0.34} color="#22283A" anchorX="center">
          EMERGENCY DEPT (ER)
        </Text>
        <DetailedHospitalBed position={[-1.5, 0, -1.0]} blanketColor="#E2E8F0" />
        {/* Accessible Ramp / Wide Emergency Exit Door */}
        <mesh position={[-3.2, 0.08, 2.8]} rotation={[0.12, 0, 0]}>
          <boxGeometry args={[2.2, 0.12, 2.4]} />
          <meshStandardMaterial color={hasEvacFix ? '#319B70' : '#94A3B8'} />
        </mesh>
      </group>

      {/* 2. DIAGNOSTIC MRI & CT SCAN SUITE */}
      <group
        position={[-3.5, 0.1, -3.8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'hosp_mri',
            name: 'MRI & CT Diagnostic Imaging Suite',
            category: 'Hospital Diagnostics',
            status: state.mriEquipmentFault
              ? 'alert'
              : state.electrical.semiCriticalLoadPowered
              ? 'operational'
              : 'standby',
            description:
              'High-field 3T superconducting MRI scanner requiring stable power conditioning and cryo-chiller cooling.',
            specifications: {
              'Circuit Class': 'Semi-Critical Feeder',
              'Supply State': state.mriEquipmentFault
                ? 'BREAKER ISOLATED FAULT'
                : state.electrical.semiCriticalLoadPowered
                ? 'Energized'
                : 'Shed During Backup',
            },
            cascadeRisk:
              'Heavy inductive imaging loads are shed during generator-only operation unless ATS circuit separation is active.',
          });
        }}
      >
        <mesh position={[0, 1.0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.95, 0.95, 1.5, 20]} />
          <meshStandardMaterial color={state.mriEquipmentFault ? '#D85D65' : '#F8FAFC'} />
        </mesh>
        <mesh position={[0, 1.0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.45, 0.45, 1.55, 16]} />
          <meshBasicMaterial color="#1E293B" />
        </mesh>
        <Text position={[0, 2.6, 0]} fontSize={0.32} color="#22283A" anchorX="center">
          MRI SUITE {state.mriEquipmentFault ? '(FAULT)' : ''}
        </Text>
      </group>

      {/* 3. PHARMACY & MEDICAL SUPPLY STORAGE */}
      <group position={[0.2, 0.1, 2.8]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[2.2, 1.6, 0.8]} />
          <meshStandardMaterial color="#CBD5E1" />
        </mesh>
        <mesh position={[1.7, 1.0, 0]} castShadow>
          <boxGeometry args={[1.0, 1.9, 0.9]} />
          <meshStandardMaterial color={hasCritical ? '#70BFC1' : '#D85D65'} metalness={0.3} />
        </mesh>
        <Text position={[0.5, 2.4, 0]} fontSize={0.28} color="#22283A" anchorX="center">
          PHARMACY &amp; STORAGE
        </Text>
      </group>

      {/* 4. ELECTRICAL SWITCHGEAR, UPS BATTERY ROOM & BACKUP DIESEL GENERATOR */}
      <group
        position={[6.5, 0.1, -1.8]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'hosp_electrical_room',
            name: 'Main Switchgear, UPS & Backup Generator Plant',
            category: 'Critical Life-Safety Power',
            status: hasCritical ? (genRunning ? 'warning' : 'operational') : 'alert',
            description:
              'Automatic Transfer Switchboard separating Critical ICU/OR feeders from Non-Essential bus, backed by battery UPS and diesel generator.',
            specifications: {
              'Active Source': state.electrical.activeSource.replace('_', ' '),
              'UPS SoH / Runtime': `${state.upsHealthPercent}% / ${state.electrical.upsRuntimeMinutes} min`,
              'Gen Load': `${state.electrical.generatorLoadPercent}%`,
              'Circuit Separation': state.circuitSeparationEnabled ? 'ATS ISOLATED' : 'Coupled',
            },
            cascadeRisk:
              'Unmaintained batteries or non-essential load coupling can overload generators during utility blackouts.',
          });
        }}
      >
        {/* Main Switchgear Cabinets */}
        <mesh position={[-1.3, 1.1, -1.4]} castShadow>
          <boxGeometry args={[1.8, 2.2, 0.9]} />
          <meshStandardMaterial color="#334155" metalness={0.4} />
        </mesh>
        {/* Switchgear Status Indicator Strip */}
        <mesh position={[-1.3, 1.6, -0.92]}>
          <boxGeometry args={[1.4, 0.25, 0.04]} />
          <meshBasicMaterial
            color={hasCritical ? (genRunning ? '#D99B42' : '#319B70') : '#D85D65'}
          />
        </mesh>
        {/* UPS Battery Racks */}
        <mesh position={[1.3, 0.95, -1.4]} castShadow>
          <boxGeometry args={[1.6, 1.8, 0.9]} />
          <meshStandardMaterial
            color={state.upsHealthPercent > 30 ? '#526FC4' : '#D85D65'}
            emissive={state.electrical.activeSource === 'UPS_BATTERY' ? '#D99B42' : '#000000'}
            emissiveIntensity={0.6}
          />
        </mesh>
        {/* Diesel Backup Generator Engine */}
        <mesh position={[0, 0.95, 2.0]} castShadow>
          <boxGeometry args={[3.2, 1.8, 1.5]} />
          <meshStandardMaterial
            color={genRunning ? '#319B70' : !state.generatorAvailable ? '#D85D65' : '#475569'}
            emissive={genRunning ? '#319B70' : '#000000'}
            emissiveIntensity={genRunning ? 0.5 : 0}
          />
        </mesh>
        <Text position={[0, 2.7, -1.4]} fontSize={0.3} color="#22283A" anchorX="center">
          SWITCHGEAR &amp; UPS ({state.upsHealthPercent}%)
        </Text>
        <Text position={[0, 2.4, 2.0]} fontSize={0.3} color="#22283A" anchorX="center">
          BACKUP GEN ({genRunning ? 'RUNNING' : state.generatorAvailable ? 'STANDBY' : 'FAULT'})
        </Text>
      </group>

      {/* Emergency Exit Strips & Fire Alarm Beacon */}
      <mesh position={[-9.7, 0.12, 3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.5, 11]} />
        <meshBasicMaterial color={state.fireAlarmActive || hasEvacFix ? '#319B70' : '#94A3B8'} />
      </mesh>
      {state.fireAlarmActive && (
        <mesh ref={fireBeaconRef} position={[-2, 2.6, 2]}>
          <sphereGeometry args={[0.25, 10, 10]} />
          <meshBasicMaterial color="#D85D65" />
        </mesh>
      )}
      {state.smokeZoneActive && (
        <group ref={smokeRef} position={[1.5, 0.4, 2]}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[(i - 1.5) * 1.1, 1.3, (i % 2) * 0.6]}>
              <sphereGeometry args={[0.9, 10, 8]} />
              <meshStandardMaterial color="#64748B" transparent opacity={0.55} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

// Detailed Multi-Room Floor 2 Interior (Explicit ICU Room + OR + Nursing Station + East Wards)
const HospitalFloor2Interior: React.FC<{
  state: HospitalSimulationState;
  cutawayEastAtrium?: boolean;
  onSelectObject: (obj: InspectableTwinObject) => void;
}> = ({ state, cutawayEastAtrium = false, onSelectObject }) => {
  const hasCritical = state.electrical.criticalLoadPowered;
  const hasNonEss = state.electrical.nonEssentialLoadPowered;
  const isPowerOut = !state.mainGridAvailable;

  const ecgStatus: 'grid' | 'backup' | 'lost' = !hasCritical
    ? 'lost'
    : state.electrical.activeSource === 'MAIN_GRID'
    ? 'grid'
    : 'backup';

  const ecgTexture = useMemo(
    () => createEcgMonitorTexture(ecgStatus, state.electrical.activeSource.replace('_', ' ')),
    [ecgStatus, state.electrical.activeSource]
  );

  useEffect(() => {
    return () => ecgTexture.dispose();
  }, [ecgTexture]);

  return (
    <group position={[0, 3.4, 0]}>
      {/* Floor 2 Structural Deck (Leaves East Bay over Switchgear open when cutawayEastAtrium=true!) */}
      <mesh position={[cutawayEastAtrium ? -2.2 : 0, 0, 0]} receiveShadow>
        <boxGeometry args={[cutawayEastAtrium ? 15.6 : 20, 0.2, 12]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.6} />
      </mesh>

      {/* ICU Room Back Wall (z = -5.6) with Large Hospital Window & Medical Gas Wall Console */}
      <group position={[-4.8, 0.1, -5.6]}>
        {/* Lower wall & side framing around glazed window */}
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[9.4, 1.0, 0.16]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
        <mesh position={[-3.3, 1.7, 0]}>
          <boxGeometry args={[2.8, 1.4, 0.16]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[3.3, 1.7, 0]}>
          <boxGeometry args={[2.8, 1.4, 0.16]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        {/* ICU Back Observation Glazed Window (Shows Daylight Blue or Night Sky during Blackout) */}
        <mesh position={[0, 1.68, 0]}>
          <boxGeometry args={[3.6, 1.3, 0.08]} />
          <meshStandardMaterial
            color={isPowerOut ? '#1E293B' : '#BAE6FD'}
            emissive={isPowerOut ? '#0F172A' : '#7DD3FC'}
            emissiveIntensity={isPowerOut ? 0.15 : 0.45}
            transparent
            opacity={0.78}
            roughness={0.15}
          />
        </mesh>
        {/* Window Perimeter Frame */}
        <mesh position={[0, 2.38, 0]}>
          <boxGeometry args={[3.8, 0.14, 0.2]} />
          <meshStandardMaterial color="#64748B" />
        </mesh>

        {/* Medical Gas Wall Headboard Console (Oxygen Green / Air Cyan / Vacuum Amber Valves) */}
        <mesh position={[0, 1.25, 0.12]}>
          <boxGeometry args={[2.2, 0.34, 0.12]} />
          <meshStandardMaterial color="#CBD5E1" />
        </mesh>
        {[-0.6, 0, 0.6].map((vx, i) => (
          <mesh key={i} position={[vx, 1.25, 0.2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.06, 10]} />
            <meshBasicMaterial color={i === 0 ? '#319B70' : i === 1 ? '#22C6D6' : '#D99B42'} />
          </mesh>
        ))}

        {/* Wall Emergency Lighting Sconce (Activates bright Amber during Power Failure!) */}
        <mesh position={[-3.2, 2.15, 0.12]}>
          <boxGeometry args={[0.9, 0.14, 0.1]} />
          <meshBasicMaterial color={isPowerOut ? '#F59E0B' : '#94A3B8'} />
        </mesh>
        <mesh position={[3.2, 2.15, 0.12]}>
          <boxGeometry args={[0.9, 0.14, 0.1]} />
          <meshBasicMaterial color={isPowerOut ? '#F59E0B' : '#94A3B8'} />
        </mesh>
      </group>

      {/* Hinged Glazed ICU Entrance Door on West Side Wall */}
      <group position={[-9.5, 0.1, -2.2]}>
        <mesh position={[0, 1.2, -2.0]}>
          <boxGeometry args={[0.16, 2.4, 2.6]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        {/* Open Hinged Door Leaf & Frame */}
        <mesh position={[0.02, 1.2, 1.8]}>
          <boxGeometry args={[0.16, 2.4, 1.6]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[0.55, 1.05, 0.9]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[0.08, 2.1, 1.05]} />
          <meshStandardMaterial color="#70BFC1" transparent opacity={0.65} />
        </mesh>
      </group>

      {/* Low Translucent Divider Separating ICU from Central Hall */}
      <mesh position={[0.4, 0.9, -2.5]}>
        <boxGeometry args={[0.14, 1.6, 5.8]} />
        <meshStandardMaterial color="#CBD5E1" transparent opacity={0.45} />
      </mesh>

      {/* 1. INTENSIVE CARE UNIT (ICU) ROOM — Center-West Showcase */}
      <group
        position={[-4.8, 0.1, -2.55]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'hosp_icu_unit',
            name: 'Intensive Care Unit (ICU) Patient Room A',
            category: 'Critical Care Floor 2',
            status: !hasCritical
              ? 'alert'
              : isPowerOut || state.thermal.thermalAlert
              ? 'warning'
              : 'operational',
            description:
              'Single-patient ICU clinical room featuring motorized bed, multiparameter ECG bedside monitor, ventilator tower, IV infusion pump, oxygen wall rail, and normal + emergency lighting.',
            specifications: {
              'Power Feed': hasCritical
                ? `${state.electrical.activeSource.replace('_', ' ')}`
                : 'CRITICAL LOSS',
              'Room Temp': `${state.thermal.indoorTempC} °C`,
              'UPS Runtime': `${state.electrical.upsRuntimeMinutes} min`,
              'Lighting Mode': hasNonEss ? 'Normal Ceiling Lit' : 'Emergency Wall Fixtures Active',
            },
          });
        }}
      >
        <Text position={[0, 2.95, -2.2]} fontSize={0.3} color="#22283A" anchorX="center">
          ICU PATIENT ROOM A
        </Text>

        {/* Overhead Ceiling Room Lamp Panel + PointLight (Normal -> Extinguishes on Power Failure!) */}
        <mesh position={[0, 2.8, 0.1]}>
          <boxGeometry args={[2.2, 0.08, 1.0]} />
          <meshBasicMaterial color={hasNonEss ? '#FEF9C3' : '#334155'} />
        </mesh>
        {hasNonEss && <pointLight position={[0, 2.6, 0.3]} intensity={1.8} distance={9} color="#FFFBEB" />}

        {/* Emergency Floor Strip along ICU walkway */}
        <mesh position={[0, 0.03, 1.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.6, 0.18]} />
          <meshBasicMaterial color={isPowerOut ? '#F59E0B' : '#CBD5E1'} />
        </mesh>

        {/* Detailed ICU Hospital Bed (Surface at local y=0.63 => world 4.13) */}
        <DetailedHospitalBed position={[0, 0, 0]} blanketColor="#E0F2FE" />

        {/* Bedside Life-Support Monitor & Ventilator Cart (to patient's right at local +1.15) */}
        <group position={[1.15, 0, -0.55]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[0.52, 1.1, 0.5]} />
            <meshStandardMaterial color="#1E293B" roughness={0.5} />
          </mesh>
          {/* Tilted Monitor Screen Head */}
          <mesh position={[0, 1.32, 0.04]} castShadow>
            <boxGeometry args={[0.56, 0.38, 0.14]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          {/* Live Dynamic ECG Screen Face (facing camera/front-left!) */}
          <mesh position={[0, 1.32, 0.12]}>
            <planeGeometry args={[0.5, 0.31]} />
            <meshBasicMaterial map={ecgTexture} />
          </mesh>
          {/* Side Status Beacon atop Monitor */}
          <mesh position={[0, 1.56, 0.04]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshBasicMaterial
              color={!hasCritical ? '#D85D65' : isPowerOut ? '#D99B42' : '#319B70'}
            />
          </mesh>
        </group>

        {/* IV Drip Pole & Hanging Saline Bag (left of headboard) */}
        <group position={[-0.95, 0, -0.65]}>
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.025, 0.035, 1.9, 8]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.7} />
          </mesh>
          <mesh position={[0, 1.85, 0]}>
            <boxGeometry args={[0.35, 0.03, 0.03]} />
            <meshStandardMaterial color="#CBD5E1" />
          </mesh>
          <mesh position={[0.12, 1.68, 0]}>
            <boxGeometry args={[0.1, 0.22, 0.06]} />
            <meshStandardMaterial color="#BAE6FD" transparent opacity={0.85} />
          </mesh>
        </group>
      </group>

      {/* 2. OPERATING THEATRE (South-West Bay) */}
      <group position={[-6.0, 0.1, 3.6]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[2.0, 0.55, 0.9]} />
          <meshStandardMaterial color="#70BFC1" />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <cylinderGeometry args={[0.7, 0.7, 0.12, 16]} />
          <meshBasicMaterial color={hasCritical ? '#FEF08A' : '#334155'} />
        </mesh>
        <Text position={[0, 2.5, 1.6]} fontSize={0.28} color="#22283A" anchorX="center">
          OPERATING THEATRE ({state.thermal.indoorTempC}°C)
        </Text>
      </group>

      {/* 3. CENTRAL NURSING STATION */}
      <group position={[-1.8, 0.1, 1.0]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[2.0, 1.0, 1.0]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 1.25, -0.25]}>
          <boxGeometry args={[0.9, 0.45, 0.08]} />
          <meshBasicMaterial
            color={!hasCritical ? '#D85D65' : isPowerOut ? '#D99B42' : '#526FC4'}
          />
        </mesh>
        <Text position={[0, 1.8, 0]} fontSize={0.25} color="#22283A" anchorX="center">
          NURSING STATION
        </Text>
      </group>

      {/* 4. MONITORED & GENERAL WARDS (East Wing — aligned with [2.2, 4.13, -2.55] & [5.8, 4.13, -2.55]) */}
      {!cutawayEastAtrium && (
        <group position={[4.0, 0.1, -2.55]}>
          <Text position={[0, 2.6, -2.2]} fontSize={0.3} color="#22283A" anchorX="center">
            MONITORED &amp; GENERAL WARDS {hasNonEss ? '(Lit)' : '(Emergency Lights)'}
          </Text>
          <DetailedHospitalBed position={[-1.8, 0, 0]} blanketColor="#DBEAFE" />
          <DetailedHospitalBed position={[1.8, 0, 0]} blanketColor="#F1F5F9" />
          {[-1.8, 1.8].map((bx, i) => (
            <mesh key={i} position={[bx, 1.4, -1.25]}>
              <boxGeometry args={[0.9, 0.14, 0.08]} />
              <meshBasicMaterial color={hasNonEss ? '#FEF9C3' : '#F59E0B'} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

export const HospitalTwinCanvas: React.FC<HospitalTwinCanvasProps> = ({
  state,
  viewMode,
  selectedFloor,
  showUnderground,
  selectedCharacterId,
  onSelectCharacter,
  onClearCharacter,
  onSelectObject,
  highlightAffected = false,
  onToggleHighlightAffected,
  onOpenSolutions,
  qualityPreset = 'standard',
  reducedMotion = false,
  compactMode = false,
}) => {
  const textures = useMemo(() => getCityTextures(), []);
  const allCharacters = useMemo(() => buildHospitalHumanCharacters(state), [state]);
  const [cameraPreset, setCameraPreset] = useState<HospitalCameraPresetId>('icu_room');
  const [floorOverrideTick, setFloorOverrideTick] = useState<{ floor: number; customPreset: HospitalCameraPresetId | null }>({
    floor: selectedFloor,
    customPreset: null,
  });
  const [debugSummary, setDebugSummary] = useState<HumanDebugSummary | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen denied or unsupported
    }
  };

  const activePreset: HospitalCameraPresetId =
    floorOverrideTick.floor === selectedFloor && floorOverrideTick.customPreset
      ? floorOverrideTick.customPreset
      : selectedFloor === 0
      ? 'floor1_utility'
      : cameraPreset;

  const handleSelectCameraPreset = (pid: HospitalCameraPresetId) => {
    setCameraPreset(pid);
    setFloorOverrideTick({ floor: selectedFloor, customPreset: pid });
  };

  // Filter humans shown clearly on exterior/floor views without floor slabs trapping visibility
  const visibleCharacters = useMemo(() => {
    if (viewMode === 'exterior') {
      return allCharacters.filter((c) => c.floorIndex <= 0);
    }
    if (activePreset === 'cutaway_both') {
      // Floor 2 ICU & Nurse/Doctor + Floor 1 East Switchgear Engineer
      return allCharacters.filter(
        (c) =>
          c.id === 'hosp_icu_patient' ||
          c.id === 'hosp_icu_nurse' ||
          c.id === 'hosp_doctor' ||
          c.id === 'hosp_engineer'
      );
    }
    if (activePreset === 'floor1_utility') {
      return allCharacters.filter((c) => c.floorIndex <= 0);
    }
    return allCharacters.filter((c) => c.floorIndex === 1);
  }, [allCharacters, viewMode, activePreset]);

  const selectedChar = useMemo(
    () =>
      allCharacters.find((c) => c.id === selectedCharacterId) || visibleCharacters[0] || null,
    [allCharacters, visibleCharacters, selectedCharacterId]
  );

  const affectedCount = useMemo(
    () => visibleCharacters.filter((c) => c.status !== 'normal').length,
    [visibleCharacters]
  );

  const isPowerOut = !state.mainGridAvailable;
  const hasCritical = state.electrical.criticalLoadPowered;
  const isNightEffect =
    isPowerOut && viewMode === 'interior' && !state.electrical.nonEssentialLoadPowered;

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${
        isFullscreen
          ? 'h-screen rounded-none'
          : compactMode
          ? 'h-full rounded-card-lg'
          : 'h-[560px] md:h-[680px] lg:h-[720px] rounded-card-lg'
      } overflow-hidden bg-[#1E2433] border border-slate-300 shadow-soft select-none`}
    >
      <WebGLErrorBoundary environmentName="Hospital & ICU Twin">
        <Canvas
          shadows={qualityPreset !== 'low'}
          camera={{ position: HOSPITAL_CAMERAS.icu_room.pos, fov: 42 }}
          gl={{ preserveDrawingBuffer: true, antialias: qualityPreset !== 'low' }}
        >
          <color attach="background" args={[isNightEffect ? '#141A29' : '#DFE6F0']} />
          <ambientLight intensity={isNightEffect ? 0.38 : 0.8} />
          <directionalLight
            position={[22, 30, 18]}
            intensity={isNightEffect ? 0.42 : 1.45}
            castShadow={qualityPreset !== 'low'}
            shadow-mapSize-width={qualityPreset === 'high' ? 2048 : 1024}
            shadow-mapSize-height={qualityPreset === 'high' ? 2048 : 1024}
          />
          {isPowerOut && (
            <pointLight
              position={[-4.5, 5.2, -2.5]}
              intensity={2.4}
              color={hasCritical ? '#F59E0B' : '#D85D65'}
              distance={22}
            />
          )}

          {/* Hospital Campus Terrain & Paved Ambulance Access Road */}
          <mesh position={[0, -0.15, 0]} receiveShadow>
            <boxGeometry args={[36, 0.3, 28]} />
            <meshStandardMaterial
              color="#CBD5E1"
              roughness={0.85}
              transparent={showUnderground}
              opacity={showUnderground ? 0.25 : 1}
            />
          </mesh>
          <mesh position={[0, 0.02, 8.8]} receiveShadow>
            <boxGeometry args={[34, 0.05, 4.2]} />
            <meshStandardMaterial
              color="#334155"
              roughness={0.8}
              transparent={showUnderground}
              opacity={showUnderground ? 0.35 : 1}
            />
          </mesh>

          {/* Parked Emergency Ambulance */}
          <group position={[-11.5, 0.1, 7.6]}>
            <mesh position={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[2.8, 1.1, 1.25]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.55, 0.64]}>
              <boxGeometry args={[2.6, 0.18, 0.02]} />
              <meshBasicMaterial color="#D85D65" />
            </mesh>
            <mesh position={[0.4, 1.18, 0]}>
              <boxGeometry args={[0.4, 0.14, 0.4]} />
              <meshBasicMaterial
                color={state.fireAlarmActive || !hasCritical ? '#D85D65' : '#526FC4'}
              />
            </mesh>
          </group>

          {/* Exterior Medical Oxygen Cryo Tank, Water Cistern & Diagnostic/Blood Bank/Pharmacy Pavilion */}
          <group
            position={[12.5, 0, -3]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'hosp_o2_plant',
                name: 'Cryogenic Medical Oxygen Storage & Manifold Plant',
                category: 'Medical Gas Infrastructure',
                position: [12.5, 2.5, -3],
                status:
                  state.eventId === 'oxygen_interruption' &&
                  !state.appliedSolutions.includes('oxygen_manifold_redundancy')
                    ? 'alert'
                    : 'operational',
                description:
                  'Vacuum-insulated liquid oxygen tank with ambient vaporizers and dual-bank pressure regulators feeding ICU ventilators and operating rooms.',
                specifications: {
                  'Manifold PSI':
                    state.eventId === 'oxygen_interruption' &&
                    !state.appliedSolutions.includes('oxygen_manifold_redundancy')
                      ? '32 PSI (LOW)'
                      : '55 PSI (Nominal)',
                  'Reserve Autonomy': '72 Hours',
                },
              });
            }}
          >
            <mesh position={[0, 2.2, 0]} castShadow>
              <cylinderGeometry args={[1.1, 1.1, 4.4, 16]} />
              <meshStandardMaterial
                color={
                  state.eventId === 'oxygen_interruption' &&
                  !state.appliedSolutions.includes('oxygen_manifold_redundancy')
                    ? '#F59E0B'
                    : '#F8FAFC'
                }
                metalness={0.35}
              />
            </mesh>
            <mesh position={[0, 4.5, 0]}>
              <sphereGeometry args={[1.1, 16, 12]} />
              <meshStandardMaterial color="#F8FAFC" metalness={0.35} />
            </mesh>
            <Text position={[0, 6.0, 0]} fontSize={0.32} color="#22283A" anchorX="center">
              O2 PLANT
            </Text>
          </group>

          {/* Selectable Radiology (MRI/CT/X-Ray/Ultrasound) & Blood Bank / Pharmacy Wing Marker */}
          <group
            position={[-12.8, 0, -4.5]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'hosp_imaging_pharmacy_wing',
                name: 'Diagnostic Imaging (MRI/CT/X-Ray/Ultrasound), Blood Bank & Pharmacy',
                category: 'Clinical Diagnostics & Support',
                position: [-12.8, 1.6, -4.5],
                status: state.mriEquipmentFault ? 'alert' : 'operational',
                description:
                  'Shielded diagnostic wing housing MRI/CT scanners, digital X-ray, ultrasound bays, temperature-monitored Blood Bank, and 24/7 clinical pharmacy.',
                specifications: {
                  'MRI / CT Feeder': state.mriEquipmentFault ? 'ISOLATION FAULT' : 'Balanced 480V',
                  'Blood Bank Temp': '4.0 °C (Monitored)',
                },
              });
            }}
          >
            <mesh position={[0, 1.3, 0]} castShadow>
              <boxGeometry args={[3.4, 2.6, 4.2]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.35} />
            </mesh>
            <mesh position={[0, 2.75, 0]}>
              <boxGeometry args={[3.6, 0.25, 4.4]} />
              <meshStandardMaterial color={state.mriEquipmentFault ? '#D85D65' : '#0EA5E9'} />
            </mesh>
            <Text position={[0, 3.25, 0]} fontSize={0.28} color="#1E293B" anchorX="center">
              MRI / CT / BLOOD BANK
            </Text>
          </group>

          <group position={[12.5, 0, 3.2]}>
            <mesh position={[0, 1.8, 0]} castShadow>
              <cylinderGeometry args={[1.6, 1.6, 3.6, 20]} />
              <meshStandardMaterial
                color={state.hydraulic.supplyShortage ? '#D99B42' : '#526FC4'}
                roughness={0.4}
              />
            </mesh>
            <Text position={[0, 4.1, 0]} fontSize={0.32} color="#22283A" anchorX="center">
              WATER CISTERN ({state.waterStoragePercent}%)
            </Text>
          </group>

          {/* EXTERIOR vs MULTI-FLOOR CUTAWAY VIEW */}
          {viewMode === 'exterior' ? (
            <group>
              {/* Glazed Transparent Front Atrium so Ground Floor ER/Staff Stay Visible */}
              <HospitalFloor1Interior state={state} onSelectObject={onSelectObject} />
              <mesh position={[0, 3.4, 0]} castShadow receiveShadow>
                <boxGeometry args={[20.4, 6.8, 12.4]} />
                <meshStandardMaterial
                  map={
                    isPowerOut && !state.electrical.nonEssentialLoadPowered
                      ? textures.nightFacadeDark
                      : textures.dayFacadeWarm
                  }
                  color="#F8FAFC"
                  transparent
                  opacity={0.42}
                  roughness={0.35}
                />
              </mesh>
              <mesh position={[-6.5, 1.8, 6.8]} castShadow>
                <boxGeometry args={[5.5, 0.25, 2.2]} />
                <meshStandardMaterial color="#70BFC1" transparent opacity={0.75} />
              </mesh>
              <mesh position={[4, 7.2, -2]} castShadow>
                <boxGeometry args={[4.2, 1.1, 2.8]} />
                <meshStandardMaterial
                  color={state.thermal.thermalAlert ? '#D85D65' : '#64748B'}
                  metalness={0.4}
                />
              </mesh>
              <Text position={[0, 7.8, 6.3]} fontSize={0.75} color="#D85D65" anchorX="center">
                ✚ METROPOLITAN HOSPITAL
              </Text>
            </group>
          ) : (
            <group>
              {(activePreset === 'floor1_utility' || activePreset === 'cutaway_both') && (
                <HospitalFloor1Interior state={state} onSelectObject={onSelectObject} />
              )}
              {activePreset !== 'floor1_utility' && (
                <>
                  {activePreset !== 'cutaway_both' && (
                    <mesh position={[0, 1.6, 0]}>
                      <boxGeometry args={[20, 3.2, 12]} />
                      <meshStandardMaterial color="#94A3B8" transparent opacity={0.28} />
                    </mesh>
                  )}
                  <HospitalFloor2Interior
                    state={state}
                    cutawayEastAtrium={activePreset === 'cutaway_both'}
                    onSelectObject={onSelectObject}
                  />
                </>
              )}
            </group>
          )}

          <UndergroundNetworkLayer
            visible={showUnderground}
            spanWidth={28}
            spanDepth={20}
            powerLost={!state.mainGridAvailable}
            waterLeakActive={state.waterLeakActive && !state.backupPumpsOnline}
            onInspectObject={onSelectObject}
          />

          {/* Actual Rigged 3D Human Characters */}
          <HumanCharacterSystem
            characters={visibleCharacters}
            selectedCharacterId={selectedCharacterId}
            onSelectCharacter={onSelectCharacter}
            showLabels={!compactMode}
            highlightAffected={highlightAffected}
          />

          <HospitalCameraController
            viewMode={viewMode}
            selectedFloor={selectedFloor}
            showUnderground={showUnderground}
            cameraPreset={activePreset}
          />

          {!compactMode && (
            <HumanDebugSceneProbe
              environmentName={`Hospital Twin (${viewMode} / ${activePreset})`}
              onReport={setDebugSummary}
            />
          )}
        </Canvas>
      </WebGLErrorBoundary>

      {/* Top HUD Bar + Quick Camera Viewpoints */}
      {!compactMode && (
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="bg-deepNavy/90 backdrop-blur-md text-white px-3 py-1.5 rounded-lg border border-white/15 text-xs font-bold flex items-center gap-2 pointer-events-auto">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                !hasCritical
                  ? 'bg-studioDanger animate-ping'
                  : state.eventId === 'normal'
                  ? 'bg-studioSuccess'
                  : 'bg-studioWarning animate-pulse'
              }`}
            />
            <span>
              {viewMode === 'exterior'
                ? 'Hospital Exterior View'
                : HOSPITAL_CAMERAS[activePreset].label}
            </span>
            <span className="text-slate-300 font-mono pl-2 border-l border-white/20">
              {state.electrical.activeSource.replace('_', ' ')} | {state.thermal.indoorTempC}°C
            </span>
          </div>

          {viewMode === 'interior' && (
            <div className="bg-deepNavy/85 backdrop-blur-md p-1 rounded-xl border border-white/15 flex items-center gap-1 pointer-events-auto">
              <Camera className="w-3.5 h-3.5 text-aquaCyan ml-1.5 mr-0.5" />
              {(Object.keys(HOSPITAL_CAMERAS) as HospitalCameraPresetId[]).map((pid) => (
                <button
                  key={pid}
                  onClick={() => handleSelectCameraPreset(pid)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors ${
                    activePreset === pid
                      ? 'bg-[#526FC4] text-white'
                      : 'text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {HOSPITAL_CAMERAS[pid].label}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            className="bg-deepNavy/85 backdrop-blur-md p-2 rounded-xl border border-white/15 text-white hover:bg-white/15 transition-colors pointer-events-auto"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      )}

      {/* Compact Interactive Human Impact Floating Card inside 3D Viewport */}
      {!compactMode && selectedChar && (highlightAffected || selectedCharacterId) && (
        <HumanViewportOverlayCard
          character={selectedChar}
          onClose={() => onClearCharacter?.()}
          onOpenSolutions={onOpenSolutions}
          highlightAffected={highlightAffected}
          onToggleHighlightAffected={onToggleHighlightAffected}
          affectedCount={affectedCount}
          totalCount={visibleCharacters.length}
        />
      )}

      {!compactMode && <HumanDebugOverlayBadge summary={debugSummary} />}

      {!compactMode && (
        <div className="absolute bottom-3 left-3 bg-deepNavy/85 backdrop-blur-md text-slate-200 px-3 py-1.5 rounded-lg border border-white/15 text-[11px] font-medium pointer-events-none">
          {reducedMotion ? 'Reduced Motion' : 'Interactive 3D'} • Click Patient, Doctor, Nurse or Rooms
        </div>
      )}
    </div>
  );
};
