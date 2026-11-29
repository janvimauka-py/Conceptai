import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  buildDomainHumanCharacters,
  DomainSimulationState,
  ManagedDomainEnvId,
} from '../../../services/simulationEngines/domainRegistry';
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
import { EnvironmentalEffects3D } from '../engine/EnvironmentalEffectsEngine';
import { WebGLErrorBoundary } from '../engine/WebGLErrorBoundary';
import { getCityTextures } from '../../../utils/cityProceduralTextures';

interface Domain3DCanvasProps {
  state: DomainSimulationState;
  viewMode: 'exterior' | 'interior';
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

// Reusable animated domain rotor/train/plane wrapper with controlled earthquake vibration support
const DomainGeometryRouter: React.FC<{
  state: DomainSimulationState;
  viewMode: 'exterior' | 'interior';
  reducedMotion: boolean;
  onSelectObject: (obj: InspectableTwinObject) => void;
}> = ({ state, viewMode, reducedMotion, onSelectObject }) => {
  const textures = useMemo(() => getCityTextures(), []);
  const animRef1 = useRef<THREE.Group>(null);
  const animRef2 = useRef<THREE.Group>(null);
  const quakeGroupRef = useRef<THREE.Group>(null);

  const isPowerOut = !state.mainGridAvailable;
  const hasCritical = state.electrical.criticalLoadPowered;
  const isFixed = state.appliedSolutions.length > 0;
  const hot = state.thermal.thermalAlert;
  const flooded = state.runoff.estimatedDepthM > 0.25;

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (reducedMotion) return;

    if (animRef1.current) {
      if (state.envId === 'renewable_energy') {
        animRef1.current.rotation.z += delta * (state.windSpeedKmh > 90 ? 0.15 : 2.2);
      } else if (state.envId === 'railway_network') {
        animRef1.current.position.x += delta * (isPowerOut && !isFixed ? 0.2 : 4.2);
        if (animRef1.current.position.x > 16) animRef1.current.position.x = -16;
      } else if (state.envId === 'airport_hub') {
        animRef1.current.position.z += delta * 2.4;
        if (animRef1.current.position.z > 13) animRef1.current.position.z = -13;
      } else if (state.envId === 'mining_facility') {
        animRef1.current.rotation.y += delta * (isPowerOut && !isFixed ? 0.1 : 5.0);
      } else if (state.envId === 'smart_factory') {
        animRef1.current.rotation.y = Math.sin(t * 2.2) * (isPowerOut && !isFixed ? 0 : 0.7);
      } else if (state.envId === 'smart_agriculture') {
        animRef1.current.rotation.y += delta * 0.25;
      } else if (state.envId === 'ocean_port') {
        animRef1.current.position.z = Math.sin(t * 1.1) * 2.2;
      } else if (state.envId === 'infrastructure_bridge') {
        const swayAmp = isFixed ? 0.004 : state.windSpeedKmh > 60 ? 0.032 : 0.005;
        animRef1.current.rotation.z = Math.sin(t * 3.5) * swayAmp;
      }
    }

    if (animRef2.current && state.envId === 'airport_hub') {
      animRef2.current.rotation.y += delta * 2.5;
    }

    // Controlled educational earthquake sinusoidal shake when magnitude > 0
    if (quakeGroupRef.current) {
      if (state.earthquakeMag > 0) {
        const amp = isFixed ? 0.025 : 0.11;
        quakeGroupRef.current.position.x = Math.sin(t * 18) * amp;
        quakeGroupRef.current.position.z = Math.cos(t * 15) * amp;
      } else {
        quakeGroupRef.current.position.set(0, 0, 0);
      }
    }
  });

  const envId: ManagedDomainEnvId = state.envId;

  return (
    <group ref={quakeGroupRef}>
      {/* E1. SMART FACTORY (Enclosed Plant Hall + Robotic Assembly + Warehouse + Cooling/Boiler + Loading Bay) */}
      {envId === 'smart_factory' && (
        <group>
          <mesh
            position={[0, 2.6, 0]}
            castShadow
            receiveShadow
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'factory_hall',
                name: 'Automated Assembly & Warehouse Hall',
                category: 'Industrial Facility',
                status: hot ? 'alert' : isPowerOut ? 'warning' : 'operational',
                description:
                  'Portal-frame plant enclosing robotic assembly lines, high-bay storage, boiler room, chiller yard, and truck loading bay.',
                specifications: {
                  'Chiller State': hot ? 'OVERHEATED' : 'Nominal Cooling',
                  'Plant Power': state.electrical.activeSource.replace('_', ' '),
                },
              });
            }}
          >
            <boxGeometry args={[20, 5.2, 13]} />
            <meshStandardMaterial
              color="#E2E8F0"
              transparent
              opacity={viewMode === 'interior' ? 0.16 : 0.24}
              roughness={0.5}
            />
          </mesh>
          {/* Interior Floor Machinery: Conveyor, Robot Arm, CNC, Warehouse & Boiler/Cooling Room */}
          <mesh position={[-2, 0.45, 0]} castShadow>
            <boxGeometry args={[12, 0.6, 1.3]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <group ref={animRef1} position={[-2, 0.75, 2.2]}>
            <mesh position={[0, 0.7, 0]}>
              <boxGeometry args={[0.45, 1.4, 0.45]} />
              <meshStandardMaterial color="#526FC4" />
            </mesh>
          </group>
          {/* CNC Station */}
          <mesh position={[-5.5, 1.4, -2.8]} castShadow>
            <boxGeometry args={[3.2, 2.8, 2.6]} />
            <meshStandardMaterial color={hot ? '#D85D65' : '#475569'} />
          </mesh>
          {/* Boiler & Chiller Cooling Room */}
          <mesh position={[6.2, 1.3, -3.5]} castShadow>
            <cylinderGeometry args={[1.1, 1.1, 2.6, 14]} />
            <meshStandardMaterial color={isFixed ? '#319B70' : hot ? '#D85D65' : '#70BFC1'} />
          </mesh>
          {/* Warehouse Pallet Racks */}
          <mesh position={[6.0, 1.8, 2.5]} castShadow>
            <boxGeometry args={[4.5, 3.6, 3.0]} />
            <meshStandardMaterial color="#D99B42" />
          </mesh>
          <Text position={[0, 5.8, 0]} fontSize={0.42} color="#22283A" anchorX="center">
            INDUSTRIAL PLANT ({state.thermal.indoorTempC}°C)
          </Text>
        </group>
      )}

      {/* E2. MINING FACILITY */}
      {envId === 'mining_facility' && (
        <group>
          {/* Surface Headframe Steel Tower */}
          <mesh position={[-4, 4.5, -2]} castShadow>
            <boxGeometry args={[2.2, 9.0, 2.2]} />
            <meshStandardMaterial color="#64748B" wireframe />
          </mesh>
          {/* Main Shaft Ventilation Stack & Rotating Blower */}
          <mesh position={[3, 2.2, -3]} castShadow>
            <cylinderGeometry args={[1.4, 1.8, 4.4, 16]} />
            <meshStandardMaterial color={isPowerOut && !isFixed ? '#D85D65' : '#D99B42'} />
          </mesh>
          <group ref={animRef1} position={[3, 4.6, -3]}>
            <mesh>
              <boxGeometry args={[2.2, 0.12, 0.3]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
          </group>
          {/* Jaw Rock Crusher & Conveyor */}
          <mesh position={[0, 0.9, 2.5]} castShadow>
            <boxGeometry args={[12, 0.8, 1.4]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <Text position={[0, 6.2, -2]} fontSize={0.4} color="#22283A" anchorX="center">
            MINE SHAFT &amp; VENTILATION ({isPowerOut && !isFixed ? 'FAN OFF' : 'ACTIVE'})
          </Text>
        </group>
      )}

      {/* E3. AUTOMOTIVE EV & 800V FAST CHARGING HUB */}
      {envId === 'automotive_ev' && (
        <group>
          {/* Solar-Shaded Fast Charging Canopy */}
          <mesh position={[0, 3.4, 0]} castShadow>
            <boxGeometry args={[12, 0.25, 6.5]} />
            <meshStandardMaterial
              map={textures.solarGrid}
              color={isFixed ? '#FFFFFF' : '#64748B'}
              transparent={viewMode === 'interior'}
              opacity={viewMode === 'interior' ? 0.3 : 1}
            />
          </mesh>
          {/* Canopy Support Pillars */}
          {[-4.5, 4.5].map((px, i) => (
            <mesh key={i} position={[px, 1.7, 0]}>
              <cylinderGeometry args={[0.25, 0.3, 3.4, 10]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
          ))}
          {/* EV Chassis + 800V Battery Pack + Fast Chargers */}
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[4.4, 0.65, 1.9]} />
            <meshStandardMaterial color="#319B70" />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[3.0, 0.22, 1.5]} />
            <meshStandardMaterial color={hot ? '#D85D65' : '#70BFC1'} />
          </mesh>
          <mesh position={[3.2, 1.1, 1.8]} castShadow>
            <boxGeometry args={[0.8, 2.2, 0.7]} />
            <meshStandardMaterial color="#526FC4" />
          </mesh>
          <Text position={[0, 4.2, 0]} fontSize={0.4} color="#22283A" anchorX="center">
            800V EV FAST-CHARGING HUB ({state.thermal.indoorTempC}°C)
          </Text>
        </group>
      )}

      {/* J. TELECOM & DATA CENTRE CAMPUS (Server Hall + NOC + CRAC Chillers + Mobile 5G Tower) */}
      {envId === 'data_center' && (
        <group>
          <mesh position={[-1.5, 2.4, 0]}>
            <boxGeometry args={[16, 4.8, 11]} />
            <meshStandardMaterial
              color="#334155"
              transparent
              opacity={viewMode === 'interior' ? 0.16 : 0.24}
            />
          </mesh>
          {/* Interior Server Racks & NOC Console */}
          {[-5.5, -2.5, 0.5, 3.5].map((rx, i) => (
            <mesh key={i} position={[rx, 1.4, -2]} castShadow>
              <boxGeometry args={[1.3, 2.8, 1.6]} />
              <meshStandardMaterial
                color="#0F172A"
                emissive={hot ? '#D85D65' : hasCritical ? '#319B70' : '#475569'}
                emissiveIntensity={0.5}
              />
            </mesh>
          ))}
          <mesh position={[-4.5, 0.8, 3.2]}>
            <boxGeometry args={[3.4, 1.1, 1.0]} />
            <meshStandardMaterial color="#526FC4" />
          </mesh>
          {/* CRAC Chillers & Backup Gen outside */}
          <mesh position={[-11.5, 1.5, -2]} castShadow>
            <boxGeometry args={[2.4, 3.0, 4.2]} />
            <meshStandardMaterial color={hot ? '#D85D65' : '#70BFC1'} />
          </mesh>
          {/* 5G Mobile Telecom Tower */}
          <group position={[11, 0, -2]}>
            <mesh position={[0, 5.0, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.5, 10, 8]} />
              <meshStandardMaterial color="#CBD5E1" wireframe />
            </mesh>
            <mesh position={[0, 9.8, 0]}>
              <sphereGeometry args={[0.35, 10, 10]} />
              <meshBasicMaterial color={state.commsCutActive && !isFixed ? '#D85D65' : '#319B70'} />
            </mesh>
          </group>
          <Text position={[0, 5.5, 0]} fontSize={0.42} color="#22283A" anchorX="center">
            DATA CENTRE &amp; TELECOM HUB ({state.thermal.indoorTempC}°C)
          </Text>
        </group>
      )}

      {/* F1. AIRPORT HUB */}
      {envId === 'airport_hub' && (
        <group>
          {/* Parallel Asphalt Runway */}
          <mesh position={[-4, 0.04, 0]} receiveShadow>
            <boxGeometry args={[4.4, 0.08, 30]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          {/* Moving Jet Airliner */}
          <group ref={animRef1} position={[-4, 0.45, -8]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.35, 0.35, 3.2, 12]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
            <mesh>
              <boxGeometry args={[4.2, 0.06, 0.7]} />
              <meshStandardMaterial color="#E2E8F0" />
            </mesh>
          </group>
          {/* Passenger Terminal + Cutaway Baggage Handling */}
          <group position={[6, 0, 0]}>
            <mesh position={[0, 2.0, 0]}>
              <boxGeometry args={[7, 4.0, 14]} />
              <meshStandardMaterial
                map={textures.dayFacadeBlue}
                transparent
                opacity={viewMode === 'interior' ? 0.18 : 0.26}
              />
            </mesh>
            <mesh position={[0, 0.45, 0]}>
              <boxGeometry args={[3.2, 0.5, 10]} />
              <meshStandardMaterial color={hasCritical ? '#D99B42' : '#475569'} />
            </mesh>
          </group>
          {/* ATC Control Tower with Radar */}
          <group position={[-10.5, 0, -4]}>
            <mesh position={[0, 3.5, 0]}>
              <cylinderGeometry args={[0.5, 0.85, 7, 12]} />
              <meshStandardMaterial color="#CBD5E1" />
            </mesh>
            <group ref={animRef2} position={[0, 7.6, 0]}>
              <mesh>
                <boxGeometry args={[1.2, 0.25, 0.1]} />
                <meshStandardMaterial color={hasCritical ? '#319B70' : '#D85D65'} />
              </mesh>
            </group>
          </group>
          <Text position={[6, 4.6, 0]} fontSize={0.42} color="#22283A" anchorX="center">
            AIRPORT TERMINAL &amp; BAGGAGE
          </Text>
        </group>
      )}

      {/* F2. RAILWAY NETWORK */}
      {envId === 'railway_network' && (
        <group>
          {/* Ballast Track Corridor & Twin Steel Rails */}
          <mesh position={[0, 0.05, 0]} receiveShadow>
            <boxGeometry args={[34, 0.12, 3.6]} />
            <meshStandardMaterial color={flooded ? '#0284C7' : '#57534E'} />
          </mesh>
          {/* Station Platform & Canopy */}
          <mesh position={[0, 0.4, 3.6]} castShadow>
            <boxGeometry args={[18, 0.8, 4.0]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>
          <mesh position={[0, 2.8, 3.6]} castShadow>
            <boxGeometry args={[16, 0.25, 3.6]} />
            <meshStandardMaterial
              color="#526FC4"
              transparent={viewMode === 'interior'}
              opacity={viewMode === 'interior' ? 0.35 : 1}
            />
          </mesh>
          {/* Animated 3-Car Commuter Train */}
          <group ref={animRef1} position={[-8, 0.65, 0]}>
            {[-2.8, 0, 2.8].map((tx, i) => (
              <mesh key={i} position={[tx, 0, 0]} castShadow>
                <boxGeometry args={[2.5, 0.85, 1.0]} />
                <meshStandardMaterial color="#FFFFFF" />
              </mesh>
            ))}
          </group>
          {/* Maintenance Depot */}
          <mesh position={[9, 1.6, -5]} castShadow>
            <boxGeometry args={[6, 3.2, 4]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <Text position={[0, 3.8, 3.6]} fontSize={0.4} color="#22283A" anchorX="center">
            RAILWAY STATION &amp; CATENARY CORRIDOR
          </Text>
        </group>
      )}

      {/* F3. INFRASTRUCTURE BRIDGE, HIGHWAYS, FLYOVER & TUNNEL */}
      {envId === 'infrastructure_bridge' && (
        <group>
          {/* River Below Bridge */}
          <mesh position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[12, 30]} />
            <meshStandardMaterial color="#0284C7" roughness={0.2} />
          </mesh>
          <group ref={animRef1}>
            {/* Bridge Roadway Deck */}
            <mesh position={[0, 1.2, 0]} castShadow>
              <boxGeometry args={[26, 0.45, 5.2]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            {/* Twin Pylons */}
            {[-5, 5].map((px, i) => (
              <mesh key={i} position={[px, 4.2, 0]} castShadow>
                <boxGeometry args={[0.7, 8.2, 5.4]} />
                <meshStandardMaterial color={isFixed ? '#319B70' : '#E2E8F0'} />
              </mesh>
            ))}
          </group>
          {/* Hillside Tunnel Entrance */}
          <mesh position={[-12, 1.8, -5]} castShadow>
            <boxGeometry args={[4.2, 3.6, 4.2]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <Text position={[0, 8.8, 0]} fontSize={0.4} color="#22283A" anchorX="center">
            SUSPENSION BRIDGE &amp; DAMPERS
          </Text>
        </group>
      )}

      {/* F4. OCEAN SEAPORT */}
      {envId === 'ocean_port' && (
        <group>
          {/* Harbor Ocean Water */}
          <mesh position={[0, -0.2 + (flooded ? 0.8 : 0), -5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[34, 16]} />
            <meshStandardMaterial color="#0A3C59" roughness={0.2} metalness={0.5} />
          </mesh>
          {/* Quay Concrete Dock + Coastal Surge Seawall */}
          <mesh position={[0, 0.35, 5]} receiveShadow>
            <boxGeometry args={[30, 0.7, 10]} />
            <meshStandardMaterial color="#64748B" />
          </mesh>
          {isFixed && (
            <mesh position={[0, 1.25, 0.1]}>
              <boxGeometry args={[30, 1.8, 0.4]} />
              <meshStandardMaterial color="#319B70" />
            </mesh>
          )}
          {/* Container Vessel & Quay Gantry Cranes */}
          <mesh position={[0, 0.9, -4.2]} castShadow>
            <boxGeometry args={[16, 1.8, 3.6]} />
            <meshStandardMaterial color="#B91C1C" />
          </mesh>
          <mesh ref={animRef1} position={[0, 3.8, -1]} castShadow>
            <boxGeometry args={[3.2, 0.5, 5.2]} />
            <meshStandardMaterial color="#F59E0B" />
          </mesh>
          <mesh position={[8, 1.5, 6.5]} castShadow>
            <boxGeometry args={[7, 3.0, 4]} />
            <meshStandardMaterial color="#E2E8F0" />
          </mesh>
          <Text position={[0, 5.0, 0]} fontSize={0.42} color="#FFFFFF" anchorX="center">
            OCEAN SEAPORT &amp; COASTAL BARRIER
          </Text>
        </group>
      )}

      {/* G. ENERGY INFRASTRUCTURE (Wind, Solar, Hydro, Thermal, BESS & Grid Control) */}
      {envId === 'renewable_energy' && (
        <group>
          {/* Wind Turbines */}
          <group position={[-7, 0, -4]}>
            <mesh position={[0, 3.2, 0]}>
              <cylinderGeometry args={[0.12, 0.25, 6.4, 12]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
            <group ref={animRef1} position={[0, 6.4, 0.35]}>
              {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
                <group key={i} rotation={[0, 0, ang]}>
                  <mesh position={[0, 1.6, 0]}>
                    <boxGeometry args={[0.16, 3.2, 0.04]} />
                    <meshStandardMaterial color="#FFFFFF" />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
          {/* Tracking Solar Farm */}
          {[-2, 1, 4].map((sx, i) => (
            <mesh key={i} position={[sx, 0.9, -3.5]} rotation={[0.45, 0, 0]}>
              <boxGeometry args={[2.2, 0.08, 2.6]} />
              <meshStandardMaterial map={textures.solarGrid} />
            </mesh>
          ))}
          {/* Utility BESS Battery Bank & Grid Control Room */}
          <mesh position={[-5, 1.0, 4.5]} castShadow>
            <boxGeometry args={[4.5, 2.0, 3.2]} />
            <meshStandardMaterial color={isFixed ? '#319B70' : '#475569'} />
          </mesh>
          {/* Downstream Connected Community Homes */}
          <mesh position={[10, 1.0, 6]} castShadow>
            <boxGeometry args={[3.5, 2.0, 3.0]} />
            <meshStandardMaterial color={hasCritical ? '#FDE047' : '#334155'} />
          </mesh>
          <Text position={[0, 7.6, -2]} fontSize={0.42} color="#22283A" anchorX="center">
            REGIONAL ENERGY &amp; GRID DISPATCH
          </Text>
        </group>
      )}

      {/* H. AGRICULTURE & FOOD INFRASTRUCTURE (Crops, Pivot, Greenhouses, Cold Storage) */}
      {envId === 'smart_agriculture' && (
        <group>
          {[-6, -3, 0, 3, 6].map((x, i) => (
            <mesh key={i} position={[x, 0.15, -2]}>
              <boxGeometry args={[1.1, 0.3, 12]} />
              <meshStandardMaterial color={state.waterLeakActive && !isFixed ? '#927B43' : '#2E7D32'} />
            </mesh>
          ))}
          <group ref={animRef1} position={[0, 0, -2]}>
            <mesh position={[3, 1.6, 0]}>
              <boxGeometry args={[6.0, 0.12, 0.15]} />
              <meshStandardMaterial color="#CBD5E1" />
            </mesh>
          </group>
          {/* Climate Greenhouse */}
          <mesh position={[-6, 1.4, 6]} castShadow>
            <boxGeometry args={[5.5, 2.8, 4.2]} />
            <meshStandardMaterial color="#BAE6FD" transparent opacity={0.55} />
          </mesh>
          {/* Harvest Cold Storage Warehouse */}
          <mesh position={[6, 1.5, 6]}>
            <boxGeometry args={[5.5, 3.0, 4.2]} />
            <meshStandardMaterial
              color={hot ? '#D85D65' : '#F8FAFC'}
              transparent
              opacity={viewMode === 'interior' ? 0.2 : 0.3}
            />
          </mesh>
          <Text position={[6, 3.5, 6]} fontSize={0.34} color="#22283A" anchorX="center">
            COLD STORAGE ({state.thermal.indoorTempC}°C)
          </Text>
        </group>
      )}

      {/* I. WATER & WASTEWATER INFRASTRUCTURE (Dam, Treatment Basins, Pumps) */}
      {envId === 'water_management' && (
        <group>
          {/* Reservoir Impoundment & Concrete Dam */}
          <mesh position={[0, 1.8, -5]} castShadow>
            <boxGeometry args={[18, 3.6, 2.0]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>
          <mesh position={[0, 1.6, -9.5]}>
            <boxGeometry args={[18, 3.0, 7.0]} />
            <meshStandardMaterial color="#0284C7" transparent opacity={0.85} />
          </mesh>
          {/* Circular Water & Wastewater Treatment Clarifier Basins */}
          {[-4.5, 4.5].map((bx, i) => (
            <group key={i} position={[bx, 0.6, 3.2]}>
              <mesh>
                <cylinderGeometry args={[3.0, 3.0, 1.2, 24]} />
                <meshStandardMaterial color="#64748B" />
              </mesh>
              <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[2.7, 24]} />
                <meshStandardMaterial color={i === 0 ? '#0EA5E9' : '#475569'} />
              </mesh>
            </group>
          ))}
          <Text position={[0, 4.2, -5]} fontSize={0.42} color="#22283A" anchorX="center">
            DAM, TREATMENT &amp; PUMPING ({state.hydraulic.pressurePSI} PSI)
          </Text>
        </group>
      )}

      {/* K. ENVIRONMENTAL INFRASTRUCTURE (Levees, Embankments, Retention & Green Corridors) */}
      {envId === 'earth_climate' && (
        <group>
          {/* River Basin & Terraced Flood Embankments */}
          <mesh position={[0, -0.1 + (flooded ? 0.7 : 0), 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[10, 28]} />
            <meshStandardMaterial color="#0284C7" />
          </mesh>
          {[-5.5, 5.5].map((lx, i) => (
            <mesh key={i} position={[lx, isFixed ? 1.3 : 0.45, 0]} castShadow>
              <boxGeometry args={[1.6, isFixed ? 2.6 : 0.9, 26]} />
              <meshStandardMaterial color={isFixed ? '#319B70' : '#94A3B8'} />
            </mesh>
          ))}
          {/* Green Bioswale Corridor & Retention Park */}
          <mesh position={[-11, 0.1, 2]}>
            <boxGeometry args={[7, 0.2, 16]} />
            <meshStandardMaterial color="#2E7D32" />
          </mesh>
          <Text position={[0, 3.2, 0]} fontSize={0.42} color="#22283A" anchorX="center">
            COASTAL EMBANKMENTS &amp; GREEN CORRIDORS
          </Text>
        </group>
      )}

      {/* L. DISASTER MANAGEMENT (EOC Command, Elevated Shelter, Emergency Access Viaduct) */}
      {envId === 'disaster_management' && (
        <group>
          {/* Elevated Emergency Operations Centre (EOC) */}
          <group position={[-3.5, 0, -2.5]}>
            <mesh position={[0, 0.4, 0]}>
              <boxGeometry args={[8.5, 0.8, 6.5]} />
              <meshStandardMaterial color="#64748B" />
            </mesh>
            <mesh position={[0, 2.2, 0]}>
              <boxGeometry args={[8.0, 2.8, 6.0]} />
              <meshStandardMaterial
                color="#F8FAFC"
                transparent
                opacity={viewMode === 'interior' ? 0.18 : 0.26}
              />
            </mesh>
            {/* EOC SatCom Dish */}
            <mesh position={[0, 4.2, 0]} rotation={[0.4, 0, 0]}>
              <coneGeometry args={[1.0, 0.5, 16, 1, true]} />
              <meshStandardMaterial color="#526FC4" side={THREE.DoubleSide} />
            </mesh>
          </group>
          {/* Elevated Community Disaster Shelter + Medical Pod */}
          <mesh position={[5.2, 1.8, 2.5]} castShadow>
            <boxGeometry args={[7.2, 3.0, 5.5]} />
            <meshStandardMaterial color={isFixed ? '#319B70' : '#D99B42'} />
          </mesh>
          {/* Elevated Emergency Access Road Viaduct */}
          <mesh position={[0.5, 1.1, 8.2]} castShadow>
            <boxGeometry args={[28, 0.35, 3.2]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <Text position={[-3.5, 5.0, -2.5]} fontSize={0.42} color="#22283A" anchorX="center">
            EMERGENCY OPERATIONS CENTRE &amp; SHELTERS
          </Text>
        </group>
      )}
    </group>
  );
};

export const Domain3DCanvas: React.FC<Domain3DCanvasProps> = ({
  state,
  viewMode,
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
  const characters = useMemo(() => buildDomainHumanCharacters(state), [state]);
  const [debugSummary, setDebugSummary] = useState<HumanDebugSummary | null>(null);
  const selectedChar = useMemo(
    () => characters.find((c) => c.id === selectedCharacterId) || characters[0] || null,
    [characters, selectedCharacterId]
  );
  const affectedCount = useMemo(
    () => characters.filter((c) => c.status !== 'normal').length,
    [characters]
  );
  const isNight = !state.mainGridAvailable && state.appliedSolutions.length === 0;
  const isRain = state.rainfallMMHr > 10;

  return (
    <div
      className={`relative w-full ${
        compactMode ? 'h-full' : 'h-[560px] md:h-[680px] lg:h-[720px]'
      } rounded-card-lg overflow-hidden bg-slate-900 border border-slate-300 shadow-soft select-none`}
    >
      <WebGLErrorBoundary environmentName={state.envId}>
        <Canvas
          shadows={qualityPreset !== 'low'}
          camera={{ position: [16, 11, 18], fov: 44 }}
          gl={{ preserveDrawingBuffer: true, antialias: qualityPreset !== 'low' }}
        >
          <color
            attach="background"
            args={[isNight ? '#141B2D' : isRain ? '#748498' : '#DCE8F5']}
          />
          <ambientLight intensity={isNight ? 0.35 : isRain ? 0.65 : 0.88} />
          <directionalLight
            position={[22, 32, 18]}
            intensity={isNight ? 0.4 : 1.45}
            castShadow={qualityPreset !== 'low'}
          />

          {/* Ground Pad */}
          <mesh position={[0, -0.15, 0]} receiveShadow>
            <boxGeometry args={[38, 0.3, 30]} />
            <meshStandardMaterial
              color="#CBD5E1"
              roughness={0.85}
              transparent={showUnderground}
              opacity={showUnderground ? 0.25 : 1}
            />
          </mesh>

          <DomainGeometryRouter
            state={state}
            viewMode={viewMode}
            reducedMotion={reducedMotion}
            onSelectObject={onSelectObject}
          />

          <EnvironmentalEffects3D
            rainIntensityMMHr={state.rainfallMMHr}
            windSpeedKmh={state.windSpeedKmh}
            floodWaterDepthM={state.runoff.estimatedDepthM}
            ambientTempC={state.ambientTempC}
            earthquakeMagnitude={state.earthquakeMag}
            qualityPreset={qualityPreset}
            reducedMotion={reducedMotion}
            areaWidth={38}
            areaDepth={30}
          />

          <UndergroundNetworkLayer
            visible={showUnderground}
            spanWidth={32}
            spanDepth={24}
            floodedDrains={state.runoff.isDrainageOverloaded}
            powerLost={!state.mainGridAvailable}
            waterLeakActive={state.waterLeakActive && state.appliedSolutions.length === 0}
            fibreCutActive={state.commsCutActive && state.appliedSolutions.length === 0}
            onInspectObject={onSelectObject}
          />

          <HumanCharacterSystem
            characters={characters}
            selectedCharacterId={selectedCharacterId}
            onSelectCharacter={onSelectCharacter}
            showLabels={!compactMode}
            highlightAffected={highlightAffected}
            defaultScale={1.22}
          />

          <OrbitControls
            enableDamping
            dampingFactor={0.07}
            maxPolarAngle={Math.PI / 2 - 0.04}
            minDistance={5}
            maxDistance={46}
          />

          {!compactMode && (
            <HumanDebugSceneProbe
              environmentName={`${state.envId} Domain Twin`}
              onReport={setDebugSummary}
            />
          )}
        </Canvas>
      </WebGLErrorBoundary>

      {!compactMode && selectedChar && (highlightAffected || selectedCharacterId) && (
        <HumanViewportOverlayCard
          character={selectedChar}
          onClose={() => onClearCharacter?.()}
          onOpenSolutions={onOpenSolutions}
          highlightAffected={highlightAffected}
          onToggleHighlightAffected={onToggleHighlightAffected}
          affectedCount={affectedCount}
          totalCount={characters.length}
        />
      )}

      {!compactMode && <HumanDebugOverlayBadge summary={debugSummary} />}

      {!compactMode && (
        <div className="absolute top-3 left-3 bg-deepNavy/90 backdrop-blur-md text-white px-3 py-1.5 rounded-lg border border-white/15 text-xs font-bold flex items-center gap-2">
          <span className="capitalize">{state.envId.replace('_', ' ')} Twin</span>
          <span className="text-slate-300 font-mono pl-2 border-l border-white/20">
            Power: {state.electrical.activeSource.replace('_', ' ')} | Runoff: {state.runoff.peakRunoffM3s} m³/s | {state.thermal.indoorTempC}°C
          </span>
        </div>
      )}
    </div>
  );
};
