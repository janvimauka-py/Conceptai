import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { DomainSimulationState } from '../../../../services/simulationEngines/domainRegistry';
import { InspectableTwinObject } from '../../../../types/digitalTwin';
import { getEarthTextures } from '../../../../utils/earthTextures';

export interface SceneComponentProps {
  state: DomainSimulationState;
  viewMode: 'exterior' | 'interior';
  reducedMotion: boolean;
  onSelectObject: (obj: InspectableTwinObject) => void;
  earthLayerMode?: 'all' | 'troposphere' | 'stratosphere' | 'mesosphere' | 'thermosphere' | 'exosphere';
  ozoneHoleFocus?: boolean;
}

// ============================================================================
// PART 3: DISASTER MANAGEMENT TWIN (Coastal City, Cyclone, Quake, Tsunami)
// ============================================================================
export const DisasterManagementScene: React.FC<SceneComponentProps> = ({
  state,
  viewMode,
  reducedMotion,
  onSelectObject,
}) => {
  const cycloneRef = useRef<THREE.Group>(null);
  const oceanRef = useRef<THREE.Mesh>(null);
  const heliRef = useRef<THREE.Group>(null);
  const heliRotorRef = useRef<THREE.Mesh>(null);
  const treesRef = useRef<THREE.Group>(null);
  const ambRef = useRef<THREE.Mesh>(null);

  const isFixed = state.appliedSolutions.length > 0;
  const isCyclone = state.eventId === 'cyclone_storm';
  const isTsunami = state.eventId === 'coastal_tsunami' || state.eventId === 'compound_disaster';
  const isQuake = state.earthquakeMag > 0;
  const flooded = (state.runoff.estimatedDepthM > 0.25 || isTsunami) && !isFixed;

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (cycloneRef.current) {
      cycloneRef.current.rotation.y += delta * (isCyclone ? 1.8 : 0.35);
    }
    if (oceanRef.current) {
      const surgeHeight = isTsunami && !isFixed ? 0.65 + Math.sin(t * 2.2) * 0.25 : Math.sin(t * 1.4) * 0.08;
      oceanRef.current.position.y = -0.05 + surgeHeight;
      oceanRef.current.position.z = isTsunami && !isFixed ? -7.0 + Math.sin(t * 1.2) * 1.5 : -9.5;
    }
    if (heliRef.current) {
      heliRef.current.position.x = Math.sin(t * 0.55) * 6.5;
      heliRef.current.position.z = Math.cos(t * 0.55) * 3.5;
      heliRef.current.position.y = 5.4 + Math.sin(t * 2) * 0.15;
      heliRef.current.rotation.y = Math.atan2(Math.cos(t * 0.55), -Math.sin(t * 0.55));
    }
    if (heliRotorRef.current) {
      heliRotorRef.current.rotation.y += delta * 18;
    }
    if (treesRef.current && (isCyclone || state.windSpeedKmh > 60)) {
      const sway = isFixed ? 0.04 : 0.22;
      treesRef.current.children.forEach((tree, idx) => {
        tree.rotation.z = Math.sin(t * 5 + idx) * sway;
      });
    }
    if (ambRef.current) {
      ambRef.current.position.x = ((((t * 3.5) % 24) + 24) % 24) - 12;
    }
  });

  return (
    <group>
      {/* Ocean Coastline & Sandy Beach */}
      <mesh ref={oceanRef} position={[0, -0.05, -9.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[38, 12]} />
        <meshStandardMaterial color="#0284C7" roughness={0.2} metalness={0.35} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 0.02, -4.5]} receiveShadow>
        <boxGeometry args={[38, 0.08, 3.2]} />
        <meshStandardMaterial color="#FDE68A" />
      </mesh>

      {/* Coastal Flood Surge Sheet across low roads when unmitigated */}
      {flooded && (
        <mesh position={[0, 0.18, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[36, 12]} />
          <meshStandardMaterial color="#0EA5E9" transparent opacity={0.55} />
        </mesh>
      )}

      {/* Deployable Coastal Flood Barrier (Rises when Solution Active!) */}
      <mesh
        position={[0, isFixed ? 0.9 : 0.2, -3.2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'coastal_barrier',
            name: 'Deployable Coastal Flood Barrier',
            category: 'Coastal Defense',
            status: isFixed ? 'operational' : isTsunami ? 'alert' : 'standby',
            description: 'Marine-grade hydraulic steel floodgates anchored into sheet-pile caissons protecting coastal avenues.',
            specifications: { State: isFixed ? 'RAISED (1.8m crest)' : 'Stowed at curb', Hydrostatic: 'Rated 2.6m surge' },
          });
        }}
      >
        <boxGeometry args={[34, isFixed ? 1.8 : 0.35, 0.45]} />
        <meshStandardMaterial color={isFixed ? '#10B981' : '#64748B'} />
      </mesh>

      {/* Coastal City Roads & River Bridge */}
      <mesh position={[0, 0.05, 1.5]} receiveShadow>
        <boxGeometry args={[36, 0.06, 2.2]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0.5, 1.1, 8.2]} castShadow>
        <boxGeometry args={[28, 0.35, 3.0]} />
        <meshStandardMaterial color={isFixed ? '#10B981' : '#334155'} />
      </mesh>

      {/* Residential City Blocks, School & Fire Station */}
      {[-11, -7.5, 11].map((bx, i) => (
        <mesh key={i} position={[bx, 1.5, -1.0]} castShadow>
          <boxGeometry args={[2.6, 3.0, 2.4]} />
          <meshStandardMaterial color={isQuake && !isFixed ? '#FCA5A5' : '#E2E8F0'} />
        </mesh>
      ))}
      {/* School Campus */}
      <mesh position={[-10.5, 1.1, 4.2]} castShadow>
        <boxGeometry args={[4.2, 2.2, 3.0]} />
        <meshStandardMaterial color="#FDE68A" />
      </mesh>
      {/* Fire Station with Fire Truck */}
      <group position={[10.5, 0, 4.2]}>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[3.8, 2.2, 3.2]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
        <mesh position={[-2.2, 0.5, 1.8]}>
          <boxGeometry args={[1.6, 0.8, 0.8]} />
          <meshStandardMaterial color="#DC2626" />
        </mesh>
      </group>

      {/* Coastal District General Hospital */}
      <group
        position={[11.2, 0, -1.2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'city_hospital',
            name: 'Coastal District General Hospital',
            category: 'Critical Healthcare',
            status: !state.mainGridAvailable && !isFixed ? 'warning' : 'operational',
            description: 'Seismic shear-wall medical facility with automatic diesel/solar backup.',
            specifications: { Power: state.electrical.activeSource, Temp: `${state.thermal.indoorTempC}°C` },
          });
        }}
      >
        <mesh position={[0, 1.8, 0]} castShadow>
          <boxGeometry args={[4.0, 3.6, 3.2]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 3.65, 0]}>
          <boxGeometry args={[1.8, 0.12, 0.5]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
        <mesh position={[0, 3.65, 0]}>
          <boxGeometry args={[0.5, 0.12, 1.8]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
      </group>

      {/* Emergency Operations Centre (EOC) with SatCom */}
      <group
        position={[-3.5, 0, -2.2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'eoc_tower',
            name: 'Emergency Operations Centre (EOC)',
            category: 'Command & Telemetry',
            status: isFixed ? 'operational' : isCyclone || isTsunami ? 'warning' : 'operational',
            description: 'Base-isolated command hub coordinating sirens, helicopters, and evacuation routing.',
            specifications: { 'SatCom Link': isFixed ? 'ACTIVE GREEN' : 'Standby', Power: state.electrical.activeSource },
          });
        }}
      >
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[7.2, 0.8, 5.2]} />
          <meshStandardMaterial color="#64748B" />
        </mesh>
        <mesh position={[0, 2.0, 0]}>
          <boxGeometry args={[6.8, 2.4, 4.8]} />
          <meshStandardMaterial color="#F8FAFC" transparent opacity={viewMode === 'interior' ? 0.2 : 0.35} />
        </mesh>
        <mesh position={[0, 3.8, 0]} rotation={[0.4, 0, 0]}>
          <coneGeometry args={[0.9, 0.45, 16, 1, true]} />
          <meshStandardMaterial color={isFixed ? '#10B981' : '#3B82F6'} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Elevated Community Emergency Shelter */}
      <group
        position={[5.0, 0, 2.5]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'evac_shelter',
            name: 'Elevated Community Emergency Shelter',
            category: 'Civil Protection',
            status: isFixed ? 'nominal' : 'operational',
            description: 'Raised cyclone/tsunami shelter housing residents safely above floodwaters with potable water.',
            specifications: { Elevation: '+1.8m Plinth', Microgrid: isFixed ? 'SOLAR + CISTERN ACTIVE' : 'Standard' },
          });
        }}
      >
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[6.6, 0.6, 4.8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0, 1.8, 0]} castShadow>
          <boxGeometry args={[6.0, 2.4, 4.4]} />
          <meshStandardMaterial color={isFixed ? '#10B981' : '#F59E0B'} />
        </mesh>
      </group>

      {/* Moving Ambulance along Elevated Viaduct */}
      <mesh ref={ambRef} position={[-6, 1.55, 8.2]} castShadow>
        <boxGeometry args={[1.6, 0.75, 0.85]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {/* Hovering Rescue Helicopter */}
      <group ref={heliRef} position={[0, 5.4, 0]}>
        <mesh>
          <boxGeometry args={[1.6, 0.65, 0.7]} />
          <meshStandardMaterial color="#F97316" />
        </mesh>
        <mesh position={[-1.2, 0.1, 0]}>
          <boxGeometry args={[1.2, 0.18, 0.18]} />
          <meshStandardMaterial color="#EA580C" />
        </mesh>
        <mesh ref={heliRotorRef} position={[0, 0.48, 0]}>
          <boxGeometry args={[2.8, 0.04, 0.16]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
      </group>

      {/* Swaying Coastal Trees */}
      <group ref={treesRef}>
        {[-14, -5, 2, 7.5, 14].map((tx, i) => (
          <group key={i} position={[tx, 0, -2.4]}>
            <mesh position={[0, 0.7, 0]}>
              <cylinderGeometry args={[0.12, 0.16, 1.4, 8]} />
              <meshStandardMaterial color="#78350F" />
            </mesh>
            <mesh position={[0, 1.8, 0]}>
              <coneGeometry args={[0.75, 1.6, 10]} />
              <meshStandardMaterial color="#16A34A" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Rotating Overhead Cyclone Storm Spiral */}
      {isCyclone && (
        <group ref={cycloneRef} position={[0, 8.5, -5]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[4.5, 0.9, 12, 36]} />
            <meshStandardMaterial color="#64748B" transparent opacity={0.7} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.2, 0.7, 12, 30]} />
            <meshStandardMaterial color="#94A3B8" transparent opacity={0.75} />
          </mesh>
        </group>
      )}

      <Text position={[-3.5, 4.8, -2.2]} fontSize={0.42} color="#1E293B" anchorX="center">
        COASTAL DISASTER MANAGEMENT &amp; RESCUE TWIN
      </Text>
    </group>
  );
};

// ============================================================================
// PART 4: INFRASTRUCTURE BRIDGE TWIN (Mountain Valley, Suspension Bridge, Tunnels)
// ============================================================================
export const InfrastructureBridgeScene: React.FC<SceneComponentProps> = ({
  state,
  reducedMotion,
  onSelectObject,
}) => {
  const deckGroupRef = useRef<THREE.Group>(null);
  const carsRef = useRef<THREE.Group>(null);
  const riverRef = useRef<THREE.Mesh>(null);

  const isFixed = state.appliedSolutions.length > 0;
  const isWindQuake = state.windSpeedKmh > 60 || state.earthquakeMag > 0;
  const isOverload = state.eventId === 'excessive_loading';
  const hasCracks = state.eventId === 'structural_cracks';
  const hasCorrosion = state.eventId === 'cable_corrosion';

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (deckGroupRef.current) {
      const sway = isWindQuake ? (isFixed ? 0.004 : 0.036) : 0.003;
      deckGroupRef.current.rotation.z = Math.sin(t * 3.4) * sway;
      deckGroupRef.current.position.y = isOverload && !isFixed ? -0.15 : 0;
    }
    if (carsRef.current) {
      carsRef.current.children.forEach((car, i) => {
        const speed = isFixed ? 3.5 : isOverload ? 0.6 : 3.2;
        const dir = i % 2 === 0 ? 1 : -1;
        car.position.x = ((((t * speed * dir + i * 5) % 28) + 28) % 28) - 14;
      });
    }
    if (riverRef.current) {
      riverRef.current.position.z = Math.sin(t * 0.8) * 0.4;
    }
  });

  return (
    <group>
      {/* Flowing Mountain River */}
      <mesh ref={riverRef} position={[0, -0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 34]} />
        <meshStandardMaterial color="#0284C7" roughness={0.18} metalness={0.3} />
      </mesh>

      {/* Left & Right High Mountains + Green Forests */}
      {[-13.5, 13.5].map((mx, sideIdx) => (
        <group key={sideIdx} position={[mx, 0, 0]}>
          <mesh position={[0, 3.6, -7]} castShadow>
            <coneGeometry args={[6.5, 7.5, 6]} />
            <meshStandardMaterial color="#475569" roughness={0.9} />
          </mesh>
          <mesh position={[sideIdx === 0 ? -1.8 : 1.8, 4.8, 6]} castShadow>
            <coneGeometry args={[5.5, 9.6, 6]} />
            <meshStandardMaterial color="#64748B" roughness={0.9} />
          </mesh>
          {/* Mountain Road Tunnel Portal */}
          <mesh position={[0, 1.6, 0]} castShadow>
            <boxGeometry args={[4.6, 3.2, 5.0]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[sideIdx === 0 ? 2.32 : -2.32, 1.3, 0]}>
            <boxGeometry args={[0.1, 2.2, 3.6]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          {/* Pine Forest Trees */}
          {[-4, -2, 3, 5].map((tz, ti) => (
            <group key={ti} position={[sideIdx === 0 ? 2 : -2, 0.2, tz]}>
              <mesh position={[0, 1.2, 0]}>
                <coneGeometry args={[0.8, 2.2, 8]} />
                <meshStandardMaterial color="#15803D" />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Concrete River Foundation Piers */}
      {[-5.5, 5.5].map((px, i) => (
        <mesh
          key={i}
          position={[px, 0.4, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'concrete_piers',
              name: 'River Foundation Piers & Caissons',
              category: 'Substructure',
              status: state.eventId === 'foundation_scour' && !isFixed ? 'alert' : 'operational',
              description: 'Sulfate-resistant reinforced concrete caissons anchoring towers into deep bedrock.',
              specifications: { Material: 'M60 Marine Concrete + Rip-Rap Scour Mat', Depth: '32m into bedrock' },
            });
          }}
        >
          <boxGeometry args={[1.8, 1.6, 5.8]} />
          <meshStandardMaterial color={state.eventId === 'foundation_scour' && !isFixed ? '#EF4444' : '#94A3B8'} />
        </mesh>
      ))}

      {/* Animated Suspension Bridge Span */}
      <group ref={deckGroupRef}>
        {/* Main Roadway Box-Girder Deck */}
        <mesh
          position={[0, 1.2, 0]}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'bridge_deck',
              name: 'Aerodynamic Steel Box-Girder Deck',
              category: 'Trafficway',
              status: hasCracks && !isFixed ? 'alert' : 'operational',
              description: 'Streamlined weathering-steel box girder carrying highway traffic and pedestrian walkways.',
              specifications: { Material: 'Orthotropic Weathering Steel', 'Span Length': '1,991m (Scaled)' },
            });
          }}
        >
          <boxGeometry args={[28, 0.45, 5.0]} />
          <meshStandardMaterial color={hasCracks && !isFixed ? '#F59E0B' : '#334155'} />
        </mesh>

        {/* Metallic Expansion Joints */}
        {[-10, 0, 10].map((jx, i) => (
          <mesh
            key={i}
            position={[jx, 1.44, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'expansion_joints',
                name: 'Modular Steel Expansion Joints',
                category: 'Thermal Movement',
                status: 'operational',
                description: 'Interlocking stainless finger plates absorbing summer/winter thermal deck expansion.',
                specifications: { Material: 'Forged Stainless Steel + Neoprene', Travel: '±450 mm' },
              });
            }}
          >
            <boxGeometry args={[0.22, 0.05, 5.05]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
          </mesh>
        ))}

        {/* Twin Tall Pylon Towers + Tuned Mass Dampers */}
        {[-5.5, 5.5].map((px, i) => (
          <group key={i} position={[px, 0, 0]}>
            <mesh
              position={[0, 4.6, -2.3]}
              castShadow
              onClick={(e) => {
                e.stopPropagation();
                onSelectObject({
                  id: 'bridge_pylons',
                  name: 'Main Reinforced Pylon Towers',
                  category: 'Primary Compression',
                  status: 'operational',
                  description: 'High-strength H-frame towers transferring parabolic cable forces into vertical compression.',
                  specifications: { Material: 'Post-tensioned Concrete + Steel Core', Height: '298m (Scaled)' },
                });
              }}
            >
              <boxGeometry args={[0.65, 8.8, 0.65]} />
              <meshStandardMaterial color="#E2E8F0" />
            </mesh>
            <mesh position={[0, 4.6, 2.3]} castShadow>
              <boxGeometry args={[0.65, 8.8, 0.65]} />
              <meshStandardMaterial color="#E2E8F0" />
            </mesh>
            {/* Cross-brace & Tuned Mass Damper */}
            <mesh
              position={[0, 7.8, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectObject({
                  id: 'tuned_dampers',
                  name: 'Tuned Mass Dampers (TMD)',
                  category: 'Vibration Control',
                  status: isFixed ? 'nominal' : isWindQuake ? 'warning' : 'operational',
                  description: '40-ton steel pendulum dampers counteracting wind vortex flutter and seismic vibration.',
                  specifications: { Damping: isFixed ? '92% Active Attenuation' : 'Passive Standby' },
                });
              }}
            >
              <boxGeometry args={[0.7, 0.7, 5.2]} />
              <meshStandardMaterial color={isFixed ? '#10B981' : '#CBD5E1'} />
            </mesh>
          </group>
        ))}

        {/* Stay & Suspension Steel Cables */}
        {[-5.5, 5.5].map((px, ti) =>
          [-4, -2.5, -1.2, 1.2, 2.5, 4].map((offset, ci) => (
            <React.Fragment key={`${ti}-${ci}`}>
              <mesh
                position={[px + offset * 0.5, 4.6, -2.2]}
                rotation={[0, 0, Math.atan2(offset, 6.2)]}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectObject({
                    id: 'main_cables',
                    name: 'High-Tensile Steel Stay Cables',
                    category: 'Primary Tension',
                    status: hasCorrosion && !isFixed ? 'alert' : 'operational',
                    description: 'Galvanized 1,860 MPa steel strand cables with HDPE dry-air corrosion sheathing.',
                    specifications: { Material: 'Galvanized Steel + HDPE', Corrosion: hasCorrosion && !isFixed ? 'Moisture Alert' : 'Dry-Air <40% RH' },
                  });
                }}
              >
                <cylinderGeometry args={[0.035, 0.035, Math.hypot(offset, 6.4), 6]} />
                <meshStandardMaterial color={hasCorrosion && !isFixed ? '#EF4444' : isFixed ? '#10B981' : '#94A3B8'} />
              </mesh>
              <mesh position={[px + offset * 0.5, 4.6, 2.2]} rotation={[0, 0, Math.atan2(offset, 6.2)]}>
                <cylinderGeometry args={[0.035, 0.035, Math.hypot(offset, 6.4), 6]} />
                <meshStandardMaterial color={hasCorrosion && !isFixed ? '#EF4444' : isFixed ? '#10B981' : '#94A3B8'} />
              </mesh>
            </React.Fragment>
          ))
        )}

        {/* Glowing Highway Streetlights */}
        {[-9, -3, 3, 9].map((lx, i) => (
          <group key={i} position={[lx, 2.2, -2.2]}>
            <mesh position={[0, -0.4, 0]}>
              <cylinderGeometry args={[0.04, 0.05, 1.6, 6]} />
              <meshStandardMaterial color="#CBD5E1" />
            </mesh>
            <mesh position={[0, 0.4, 0.2]}>
              <sphereGeometry args={[0.1, 8, 8]} />
              <meshBasicMaterial color="#FDE047" />
            </mesh>
          </group>
        ))}

        {/* Moving Cars & Heavy Trucks */}
        <group ref={carsRef}>
          {[-6, 0, 6, 10].map((cx, i) => (
            <mesh key={i} position={[cx, 1.65, i % 2 === 0 ? -0.9 : 0.9]} castShadow>
              <boxGeometry args={[i === 2 ? 2.2 : 1.2, i === 2 ? 0.75 : 0.45, 0.65]} />
              <meshStandardMaterial color={['#3B82F6', '#EF4444', '#F59E0B', '#10B981'][i]} />
            </mesh>
          ))}
        </group>
      </group>

      <Text position={[0, 9.5, 0]} fontSize={0.44} color="#1E293B" anchorX="center">
        SUSPENSION BRIDGE, TUNNELS &amp; STRUCTURAL HEALTH TWIN
      </Text>
    </group>
  );
};

// ============================================================================
// PART 5: EARTH & CLIMATE TWIN (Rotating Earth, 5 Atmospheric Layers & Ozone Hole)
// ============================================================================
export const EarthClimateScene: React.FC<SceneComponentProps> = ({
  state,
  reducedMotion,
  onSelectObject,
  earthLayerMode = 'all',
  ozoneHoleFocus = false,
}) => {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const uvRaysRef = useRef<THREE.Group>(null);
  const earthTextures = useMemo(() => getEarthTextures(), []);

  const isFixed = state.appliedSolutions.length > 0;
  const isOzoneEvent = state.eventId === 'ozone_depletion' || ozoneHoleFocus;
  const isWarming = state.eventId === 'global_warming' || state.eventId === 'glacier_melt' || state.ambientTempC > 32;

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.14;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.19;
    }
    if (uvRaysRef.current) {
      uvRaysRef.current.children.forEach((ray, i) => {
        ray.position.y = -3.8 - ((t * 1.4 + i * 0.4) % 1.4);
      });
    }
  });

  const showLayer = (name: string) => earthLayerMode === 'all' || earthLayerMode === name;

  return (
    <group rotation={[ozoneHoleFocus ? -1.15 : 0.15, 0, 0]}>
      {/* Main Realistic 3D Earth */}
      <mesh
        ref={earthRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject({
            id: 'earth_core',
            name: 'Planet Earth (Continents, Oceans & Cryosphere)',
            category: 'Planetary System',
            status: isWarming && !isFixed ? 'warning' : 'operational',
            description: 'Rotating planetary biosphere with oceans, land masses, polar ice caps, and protective atmosphere.',
            specifications: { 'Surface Temp': `${state.ambientTempC}°C Scenario`, 'Sea Level Offset': isWarming && !isFixed ? '+0.8m Simulated' : 'Nominal' },
          });
        }}
      >
        <sphereGeometry args={[3.4, 48, 48]} />
        <meshStandardMaterial
          map={earthTextures.colorMap}
          roughness={0.72}
          emissive={isWarming && !isFixed ? '#EA580C' : '#000000'}
          emissiveIntensity={isWarming && !isFixed ? 0.16 : 0}
        />
      </mesh>

      {/* Layer 1: Troposphere & Clouds (0–12 km) */}
      {showLayer('troposphere') && (
        <mesh
          ref={cloudsRef}
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'troposphere_layer',
              name: '1. Troposphere (0–12 km)',
              category: 'Atmospheric Layer 1',
              status: 'operational',
              description: 'Lowest atmospheric layer holding 80% of air mass, weather clouds, rain, and greenhouse heat balance.',
              specifications: { Altitude: '0 – 12 km', Temperature: '+15°C down to -56°C' },
            });
          }}
        >
          <sphereGeometry args={[3.56, 36, 36]} />
          <meshStandardMaterial color="#FFFFFF" transparent opacity={0.22} wireframe={false} />
        </mesh>
      )}

      {/* Layer 2: Stratosphere & OZONE LAYER (12–50 km) with Antarctic Ozone Hole */}
      {showLayer('stratosphere') && (
        <group>
          <mesh
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'stratosphere_ozone',
                name: '2. Stratosphere & Ozone Layer (12–50 km)',
                category: 'Atmospheric Layer 2',
                status: isOzoneEvent && !isFixed ? 'alert' : 'operational',
                description: 'Protective O3 gas layer absorbing 98% of harmful solar UV-B radiation. Distinct from CO2 climate change!',
                specifications: { Altitude: '12 – 50 km', 'Antarctic O3': isOzoneEvent && !isFixed ? 'DEPLETED (<120 DU Hole)' : 'Healthy (~300 DU)' },
              });
            }}
          >
            <sphereGeometry args={[3.82, 36, 36]} />
            <meshBasicMaterial
              color={isOzoneEvent && !isFixed ? '#38BDF8' : '#22D3EE'}
              transparent
              opacity={0.18}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Antarctic South Pole Ozone Hole Visualization */}
          <mesh position={[0, -3.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[isOzoneEvent && !isFixed ? 0.1 : 1.05, 1.35, 32]} />
            <meshBasicMaterial
              color={isOzoneEvent && !isFixed ? '#A855F7' : '#22D3EE'}
              transparent
              opacity={isOzoneEvent && !isFixed ? 0.72 : 0.45}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Incoming UV-B Radiation Rays over Antarctica when Ozone Hole active */}
          {isOzoneEvent && (
            <group ref={uvRaysRef}>
              {[-0.6, 0, 0.6].map((rx, i) => (
                <mesh key={i} position={[rx, -4.4, (i - 1) * 0.4]}>
                  <cylinderGeometry args={[0.04, 0.04, 1.4, 8]} />
                  <meshBasicMaterial color={isFixed ? '#22D3EE' : '#C084FC'} transparent opacity={isFixed ? 0.35 : 0.9} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      )}

      {/* Layer 3: Mesosphere (50–85 km) */}
      {showLayer('mesosphere') && (
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelectObject({
              id: 'mesosphere_layer',
              name: '3. Mesosphere (50–85 km)',
              category: 'Atmospheric Layer 3',
              status: 'operational',
              description: 'Coldest layer (-90°C) where incoming meteors burn up safely before reaching the surface.',
              specifications: { Altitude: '50 – 85 km', Temp: '-90°C' },
            });
          }}
        >
          <sphereGeometry args={[4.12, 32, 32]} />
          <meshBasicMaterial color="#6366F1" transparent opacity={0.11} wireframe />
        </mesh>
      )}

      {/* Layer 4: Thermosphere & Polar Auroras (85–600 km) */}
      {showLayer('thermosphere') && (
        <group>
          <mesh
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'thermosphere_layer',
                name: '4. Thermosphere & Ionosphere (85–600 km)',
                category: 'Atmospheric Layer 4',
                status: 'operational',
                description: 'Hosts Aurora displays and orbital space stations while absorbing solar X-rays.',
                specifications: { Altitude: '85 – 600 km', Feature: 'Auroras & LEO Stations' },
              });
            }}
          >
            <sphereGeometry args={[4.45, 28, 28]} />
            <meshBasicMaterial color="#34D399" transparent opacity={0.09} />
          </mesh>
          <mesh position={[0, 3.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.6, 0.08, 12, 36]} />
            <meshBasicMaterial color="#34D399" transparent opacity={0.75} />
          </mesh>
        </group>
      )}

      {/* Layer 5: Exosphere & Orbiting Climate Satellites (600+ km) */}
      {showLayer('exosphere') && (
        <group>
          <mesh
            onClick={(e) => {
              e.stopPropagation();
              onSelectObject({
                id: 'exosphere_layer',
                name: '5. Exosphere (600+ km)',
                category: 'Atmospheric Layer 5',
                status: 'operational',
                description: 'Outermost transition shell merging into interplanetary space where weather satellites orbit.',
                specifications: { Altitude: '600 – 10,000 km', Satellites: 'GHG & Ozone Monitors' },
              });
            }}
          >
            <sphereGeometry args={[4.85, 24, 24]} />
            <meshBasicMaterial color="#94A3B8" transparent opacity={0.07} wireframe />
          </mesh>
          <mesh position={[4.85, 0.8, 0]}>
            <boxGeometry args={[0.25, 0.25, 0.25]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}

      <Text position={[0, 5.5, 0]} fontSize={0.42} color="#1E293B" anchorX="center">
        3D EARTH, 5 ATMOSPHERIC LAYERS &amp; OZONE LAYER EXPLORATION
      </Text>
    </group>
  );
};
