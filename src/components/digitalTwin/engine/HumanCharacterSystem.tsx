import React, { Component, ReactNode, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { HumanCharacterSpec, HumanCharacterStatus } from '../../../types/digitalTwin';

export const HUMAN_GLB_PATH = '/models/human_rigged.glb';

interface HumanCharacterSystemProps {
  characters: HumanCharacterSpec[];
  selectedCharacterId: string | null;
  onSelectCharacter: (char: HumanCharacterSpec) => void;
  showLabels?: boolean;
  highlightAffected?: boolean;
  defaultScale?: number;
}

const ROLE_COLORS: Record<
  HumanCharacterSpec['roleType'],
  { shirt: string; pants: string; skin: string; trim: string; helmetOrHat?: string; backpack?: string }
> = {
  patient_general: { shirt: '#93C5FD', pants: '#BAE6FD', skin: '#F1C27D', trim: '#475569' },
  patient_monitored: { shirt: '#60A5FA', pants: '#93C5FD', skin: '#E0AC69', trim: '#334155' },
  patient_icu: { shirt: '#70BFC1', pants: '#BAE6FD', skin: '#F1C27D', trim: '#1E293B' },
  patient_mobility: { shirt: '#A5B4FC', pants: '#475569', skin: '#C68642', trim: '#1E293B' },
  doctor: { shirt: '#FFFFFF', pants: '#1E293B', skin: '#E0AC69', trim: '#0F172A' },
  nurse: { shirt: '#0D9488', pants: '#0F766E', skin: '#F1C27D', trim: '#134E4A', helmetOrHat: '#CCFBF1' },
  technician: { shirt: '#3B82F6', pants: '#1E293B', skin: '#C68642', trim: '#0F172A' },
  engineer: { shirt: '#F59E0B', pants: '#1E293B', skin: '#E0AC69', trim: '#1E293B', helmetOrHat: '#FACC15' },
  student: { shirt: '#526FC4', pants: '#334155', skin: '#E0AC69', trim: '#1E293B', backpack: '#D99B42' },
  teacher: { shirt: '#475569', pants: '#1E293B', skin: '#F1C27D', trim: '#0F172A' },
  astronaut: { shirt: '#F8FAFC', pants: '#E2E8F0', skin: '#E0AC69', trim: '#334155', helmetOrHat: '#E2E8F0' },
  worker: { shirt: '#EA580C', pants: '#334155', skin: '#C68642', trim: '#1E293B', helmetOrHat: '#FBBF24' },
  resident: { shirt: '#64748B', pants: '#334155', skin: '#E0AC69', trim: '#1E293B' },
  responder: { shirt: '#D85D65', pants: '#1E293B', skin: '#F1C27D', trim: '#7F1D1D', helmetOrHat: '#FFFFFF' },
};

const STATUS_DOT_COLOR: Record<HumanCharacterStatus, string> = {
  normal: '#319B70',
  attention: '#D99B42',
  critical: '#D85D65',
  improved: '#22C6D6',
};

function mapModeToClipName(mode: HumanCharacterSpec['animationMode']): string {
  switch (mode) {
    case 'walk':
    case 'evacuate':
      return 'Walk';
    case 'sit':
      return 'Sit';
    case 'work':
      return 'Work';
    case 'assist':
      return 'Interact';
    case 'bed':
      return 'Bed';
    default:
      return 'Idle';
  }
}

class HumanModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    // Fallback procedural 3D human renders transparently if GLB load fails
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const RoleAccessories3D: React.FC<{ roleType: HumanCharacterSpec['roleType']; isLying: boolean }> = ({
  roleType,
  isLying,
}) => {
  const palette = ROLE_COLORS[roleType] || ROLE_COLORS.resident;
  if (isLying) return null;

  return (
    <group>
      {/* Safety Hard Hat / Cap / Astronaut Visor */}
      {palette.helmetOrHat && (
        <mesh position={[0, 1.72, 0]} castShadow>
          <sphereGeometry
            args={[
              roleType === 'astronaut' ? 0.19 : 0.145,
              14,
              12,
              0,
              Math.PI * 2,
              0,
              roleType === 'astronaut' ? Math.PI : Math.PI * 0.56,
            ]}
          />
          <meshStandardMaterial
            color={palette.helmetOrHat}
            metalness={roleType === 'astronaut' ? 0.45 : 0.15}
            roughness={0.28}
            transparent={roleType === 'astronaut'}
            opacity={roleType === 'astronaut' ? 0.68 : 1}
          />
        </mesh>
      )}

      {/* Doctor Stethoscope Trim around Neck & Lab Coat Lapel */}
      {roleType === 'doctor' && (
        <mesh position={[0, 1.44, 0.03]} rotation={[Math.PI / 2.2, 0, 0]}>
          <torusGeometry args={[0.13, 0.018, 6, 16, Math.PI * 1.25]} />
          <meshStandardMaterial color="#0EA5E9" metalness={0.4} roughness={0.3} />
        </mesh>
      )}

      {/* Student Backpack */}
      {palette.backpack && (
        <mesh position={[0, 1.2, -0.18]} castShadow>
          <boxGeometry args={[0.26, 0.34, 0.14]} />
          <meshStandardMaterial color={palette.backpack} roughness={0.75} />
        </mesh>
      )}

      {/* Nurse / Engineer Hi-Vis Vest Accent or Clipboard */}
      {(roleType === 'nurse' || roleType === 'engineer') && (
        <mesh position={[0.24, 1.06, 0.18]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[0.14, 0.02, 0.19]} />
          <meshStandardMaterial color={roleType === 'nurse' ? '#F8FAFC' : '#334155'} />
        </mesh>
      )}
    </group>
  );
};

// Procedural Articulated ~1.78m Human Fallback (zero icons/dots, recognizable human limbs/head)
const ProceduralHumanBody: React.FC<{
  spec: HumanCharacterSpec;
  isMoving: boolean;
}> = ({ spec, isMoving }) => {
  const hipsRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  const palette = ROLE_COLORS[spec.roleType] || ROLE_COLORS.resident;
  const isLying = spec.animationMode === 'bed';
  const isSitting = spec.animationMode === 'sit' && !isMoving;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const phase = spec.position[0] * 1.3 + spec.position[2] * 0.7;

    if (isLying) {
      if (hipsRef.current) hipsRef.current.position.y = 0.16 + Math.sin(t * 2.1 + phase) * 0.008;
      return;
    }

    if (isMoving || spec.animationMode === 'walk' || spec.animationMode === 'evacuate') {
      const freq = spec.animationMode === 'evacuate' ? 7.2 : 4.6;
      const swing = Math.sin(t * freq + phase) * 0.45;
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.8;
      if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.8;
    } else if (isSitting) {
      if (leftLegRef.current) leftLegRef.current.rotation.x = -Math.PI / 2.2;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.PI / 2.2;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -0.55;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.55;
    } else if (spec.animationMode === 'assist' || spec.animationMode === 'work') {
      const reach = Math.sin(t * 3.0 + phase) * 0.25 - 0.85;
      if (rightArmRef.current) rightArmRef.current.rotation.x = reach;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -0.5;
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
    } else {
      if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(t * 1.3 + phase) * 0.06;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -Math.sin(t * 1.3 + phase) * 0.06;
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
    }
  });

  return (
    <group
      ref={hipsRef}
      position={isLying ? [0, 0.16, -0.08] : isSitting ? [0, -0.35, 0] : [0, 0, 0]}
      rotation={isLying ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}
    >
      {/* Left Leg */}
      <group ref={leftLegRef} position={[-0.1, 0.88, 0]}>
        <mesh position={[0, -0.42, 0]} castShadow>
          <capsuleGeometry args={[0.072, 0.68, 4, 10]} />
          <meshStandardMaterial color={palette.pants} roughness={0.75} />
        </mesh>
      </group>
      {/* Right Leg */}
      <group ref={rightLegRef} position={[0.1, 0.88, 0]}>
        <mesh position={[0, -0.42, 0]} castShadow>
          <capsuleGeometry args={[0.072, 0.68, 4, 10]} />
          <meshStandardMaterial color={palette.pants} roughness={0.75} />
        </mesh>
      </group>
      {/* Torso */}
      <mesh position={[0, 1.24, 0]} castShadow>
        <capsuleGeometry args={[0.165, 0.36, 6, 12]} />
        <meshStandardMaterial color={palette.shirt} roughness={0.62} />
      </mesh>
      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.23, 1.44, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.055, 0.4, 4, 10]} />
          <meshStandardMaterial color={palette.shirt} roughness={0.68} />
        </mesh>
      </group>
      {/* Right Arm */}
      <group ref={rightArmRef} position={[0.23, 1.44, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <capsuleGeometry args={[0.055, 0.4, 4, 10]} />
          <meshStandardMaterial color={palette.shirt} roughness={0.68} />
        </mesh>
      </group>
      {/* Head + Eyes */}
      <mesh position={[0, 1.66, 0]} castShadow>
        <sphereGeometry args={[0.125, 14, 12]} />
        <meshStandardMaterial color={palette.skin} roughness={0.58} />
      </mesh>
      <mesh position={[-0.045, 1.67, 0.115]}>
        <sphereGeometry args={[0.017, 6, 6]} />
        <meshBasicMaterial color={palette.trim} />
      </mesh>
      <mesh position={[0.045, 1.67, 0.115]}>
        <sphereGeometry args={[0.017, 6, 6]} />
        <meshBasicMaterial color={palette.trim} />
      </mesh>
      <RoleAccessories3D roleType={spec.roleType} isLying={isLying} />
    </group>
  );
};

// Actual Rigged GLTF (.glb) Human Loader with Independent Skeleton Clone + Clip Playback
const RiggedGLBHumanBody: React.FC<{
  spec: HumanCharacterSpec;
  isMoving: boolean;
  onReportModelMeta: (kind: 'glb_rigged' | 'procedural_fallback', clipCount: number) => void;
}> = ({ spec, isMoving, onReportModelMeta }) => {
  const gltf = useGLTF(HUMAN_GLB_PATH);
  const animRootRef = useRef<THREE.Group>(null);
  const palette = ROLE_COLORS[spec.roleType] || ROLE_COLORS.resident;

  const clonedScene = useMemo(() => {
    const clone = cloneSkinned(gltf.scene);
    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh && mesh.material) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        const nextMats = mats.map((m) => {
          const clonedMat = m.clone() as THREE.MeshStandardMaterial;
          if (clonedMat.name === 'ShirtMat') clonedMat.color.set(palette.shirt);
          else if (clonedMat.name === 'PantsMat') clonedMat.color.set(palette.pants);
          else if (clonedMat.name === 'SkinMat') clonedMat.color.set(palette.skin);
          else if (clonedMat.name === 'TrimMat') clonedMat.color.set(palette.trim);
          clonedMat.needsUpdate = true;
          return clonedMat;
        });
        mesh.material = Array.isArray(mesh.material) ? nextMats : nextMats[0];
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
      }
    });
    return clone;
  }, [gltf.scene, palette.pants, palette.shirt, palette.skin, palette.trim]);

  const { actions } = useAnimations(gltf.animations, animRootRef);

  const desiredClip = useMemo(() => {
    if (isMoving) return 'Walk';
    return mapModeToClipName(spec.animationMode);
  }, [isMoving, spec.animationMode]);

  useEffect(() => {
    onReportModelMeta('glb_rigged', gltf.animations.length);
  }, [gltf.animations.length, onReportModelMeta]);

  useEffect(() => {
    const targetAction = actions[desiredClip] || actions.Idle;
    if (!targetAction) return;
    Object.values(actions).forEach((act) => {
      if (act && act !== targetAction && act.isRunning()) {
        act.fadeOut(0.2);
      }
    });
    targetAction.reset().fadeIn(0.22).play();
  }, [actions, desiredClip]);

  return (
    <group ref={animRootRef}>
      <primitive object={clonedScene} />
      <RoleAccessories3D roleType={spec.roleType} isLying={spec.animationMode === 'bed'} />
    </group>
  );
};

const SingleHuman3D: React.FC<{
  spec: HumanCharacterSpec;
  isSelected: boolean;
  onSelect: () => void;
  showLabels?: boolean;
  highlightAffected?: boolean;
  defaultScale?: number;
}> = ({ spec, isSelected, onSelect, showLabels, highlightAffected, defaultScale = 1.0 }) => {
  const rootRef = useRef<THREE.Group>(null);
  const currentPosRef = useRef<THREE.Vector3>(new THREE.Vector3(...spec.position));
  const lastModeRef = useRef<string>(spec.animationMode);
  const lastSpawnKeyRef = useRef<string>(`${spec.id}:${spec.position.join(',')}`);
  const [hovered, setHovered] = useState(false);
  const [isMovingToTarget, setIsMovingToTarget] = useState(false);
  const [modelMeta, setModelMeta] = useState<{ kind: 'glb_rigged' | 'procedural_fallback'; clips: number }>({
    kind: 'procedural_fallback',
    clips: 0,
  });

  const dotColor = STATUS_DOT_COLOR[spec.status];
  const isLyingInBed = spec.animationMode === 'bed';
  const isAffected = spec.status !== 'normal';
  const showOutline = isSelected || (highlightAffected && isAffected);
  const charScale = spec.scale ?? defaultScale;

  // Reset origin if character identity/floor teleports
  useEffect(() => {
    const nextKey = `${spec.id}:${spec.floorIndex}`;
    if (lastSpawnKeyRef.current !== nextKey) {
      lastSpawnKeyRef.current = nextKey;
      currentPosRef.current.set(...spec.position);
      if (rootRef.current) rootRef.current.position.copy(currentPosRef.current);
    }
    lastModeRef.current = spec.animationMode;
  }, [spec.id, spec.floorIndex, spec.position, spec.animationMode]);

  const handleReportMeta = useMemo(
    () => (kind: 'glb_rigged' | 'procedural_fallback', clips: number) => {
      setModelMeta((prev) =>
        prev.kind === kind && prev.clips === clips ? prev : { kind, clips }
      );
    },
    []
  );

  // Smooth locomotion toward spec.targetPosition + gentle walk/evacuate patrol
  useFrame(({ clock }, delta) => {
    if (!rootRef.current) return;
    const t = clock.elapsedTime;
    const phase = spec.position[0] * 1.1 + spec.position[2] * 0.6;

    const goal = spec.targetPosition
      ? new THREE.Vector3(...spec.targetPosition)
      : new THREE.Vector3(...spec.position);

    const dist = currentPosRef.current.distanceTo(goal);
    if (dist > 0.08 && !isLyingInBed) {
      const step = Math.min(dist, delta * (spec.animationMode === 'evacuate' ? 2.8 : 1.7));
      const dir = goal.clone().sub(currentPosRef.current).normalize();
      currentPosRef.current.addScaledVector(dir, step);
      rootRef.current.position.copy(currentPosRef.current);
      if (Math.abs(dir.x) + Math.abs(dir.z) > 0.01) {
        rootRef.current.rotation.y = Math.atan2(dir.x, dir.z);
      }
      if (!isMovingToTarget) setIsMovingToTarget(true);
    } else {
      if (isMovingToTarget) setIsMovingToTarget(false);
      if ((spec.animationMode === 'walk' || spec.animationMode === 'evacuate') && !spec.targetPosition) {
        const patrolX = Math.sin(t * (spec.animationMode === 'evacuate' ? 1.2 : 0.65) + phase) * 0.7;
        rootRef.current.position.set(goal.x + patrolX, goal.y, goal.z);
        const velX = Math.cos(t * (spec.animationMode === 'evacuate' ? 1.2 : 0.65) + phase);
        rootRef.current.rotation.y = velX >= 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        rootRef.current.position.copy(goal);
        if (typeof spec.facingYaw === 'number') {
          rootRef.current.rotation.y = spec.facingYaw;
        }
      }
    }

    rootRef.current.userData.humanDebug = {
      id: spec.id,
      label: spec.label,
      role: spec.role,
      roleType: spec.roleType,
      animationMode: spec.animationMode,
      activeClip: isMovingToTarget ? 'Walk' : mapModeToClipName(spec.animationMode),
      modelKind: modelMeta.kind,
      animationsCount: modelMeta.clips,
      scale: charScale,
      status: spec.status,
      selectable: true,
    };
  });

  return (
    <group
      ref={rootRef}
      name={`human_${spec.id}`}
      position={spec.position}
      rotation={[0, spec.facingYaw ?? 0, 0]}
      scale={[charScale, charScale, charScale]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHovered(true);
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        setHovered(false);
      }}
    >
      {/* Subtle Floor Halo / Selection & Impact Highlight Ring */}
      {!isLyingInBed ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[0.34, showOutline ? 0.56 : 0.44, 24]} />
          <meshBasicMaterial
            color={isSelected ? '#526FC4' : dotColor}
            transparent
            opacity={showOutline ? 0.92 : hovered ? 0.8 : 0.42}
            side={THREE.DoubleSide}
          />
        </mesh>
      ) : (
        /* Translucent Hospital Blanket Sheet over legs when in Bed, keeping upper body/arms/head clear */
        <mesh position={[0, 0.24, 0.34]} castShadow>
          <boxGeometry args={[0.62, 0.16, 0.96]} />
          <meshStandardMaterial color="#E0F2FE" roughness={0.8} />
        </mesh>
      )}

      {/* Subtle Rim Highlight Glow Shell when Affected / Selected in Human Impact Mode */}
      {showOutline && !isLyingInBed && (
        <mesh position={[0, 0.92, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 1.85, 16, 1, true]} />
          <meshBasicMaterial
            color={isSelected ? '#526FC4' : dotColor}
            transparent
            opacity={isSelected ? 0.22 : 0.16}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Actual Rigged GLB Model with Recognizable Articulated 3D Fallback */}
      <HumanModelErrorBoundary
        fallback={<ProceduralHumanBody spec={spec} isMoving={isMovingToTarget} />}
      >
        <Suspense fallback={<ProceduralHumanBody spec={spec} isMoving={isMovingToTarget} />}>
          <RiggedGLBHumanBody
            spec={spec}
            isMoving={isMovingToTarget}
            onReportModelMeta={handleReportMeta}
          />
        </Suspense>
      </HumanModelErrorBoundary>

      {/* Subtle Overhead Status Pip (never replaces the 3D human body) */}
      <mesh position={[0, isLyingInBed ? 0.65 : 2.02, 0]}>
        <sphereGeometry args={[0.065, 10, 10]} />
        <meshBasicMaterial color={isSelected ? '#526FC4' : dotColor} />
      </mesh>

      {/* Clean Clickable Pill Label */}
      {(hovered || isSelected || showLabels || showOutline) && (
        <Html distanceFactor={15} position={[0, isLyingInBed ? 0.85 : 2.25, 0]} center>
          <div
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap border shadow-md flex items-center gap-1.5 cursor-pointer pointer-events-auto transition-transform ${
              isSelected
                ? 'bg-[#526FC4] text-white border-white scale-105'
                : 'bg-[#17213B]/90 text-white border-white/25 hover:scale-105'
            }`}
          >
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: dotColor }}
            />
            <span>{spec.label}</span>
          </div>
        </Html>
      )}
    </group>
  );
};

export const HumanCharacterSystem: React.FC<HumanCharacterSystemProps> = ({
  characters,
  selectedCharacterId,
  onSelectCharacter,
  showLabels = false,
  highlightAffected = false,
  defaultScale = 1.0,
}) => {
  return (
    <group name="HumanCharacterSystemRoot">
      {characters.map((char) => (
        <SingleHuman3D
          key={char.id}
          spec={char}
          isSelected={selectedCharacterId === char.id}
          onSelect={() => onSelectCharacter(char)}
          showLabels={showLabels}
          highlightAffected={highlightAffected}
          defaultScale={defaultScale}
        />
      ))}
    </group>
  );
};

useGLTF.preload(HUMAN_GLB_PATH);
