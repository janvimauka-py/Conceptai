import React, { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  MysterySuspectProfile,
  RichMysteryCase,
} from '../../services/logicArena/mysteryCaseGenerator';

export type LabCameraPreset = 'lineup' | 'cctv' | 'board' | 'pedestal' | 'desk';

const LAB_CAMERAS: Record<LabCameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  lineup: { pos: [0, 2.35, 6.2], target: [0, 1.3, -0.3] },
  cctv: { pos: [-2.6, 2.2, 1.5], target: [-4.1, 1.75, -2.1] },
  board: { pos: [0, 2.3, 1.6], target: [0, 2.0, -3.2] },
  pedestal: { pos: [2.3, 2.2, 2.1], target: [4.1, 1.4, -1.3] },
  desk: { pos: [1.4, 2.1, 4.8], target: [0, 0.9, 2.3] },
};

const CameraRigController: React.FC<{ preset: LabCameraPreset }> = ({ preset }) => {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);
  const lastPresetRef = useRef<LabCameraPreset>(preset);
  const transitioningRef = useRef(false);

  useFrame((_, delta) => {
    if (lastPresetRef.current !== preset) {
      lastPresetRef.current = preset;
      transitioningRef.current = true;
    }
    if (transitioningRef.current && controlsRef.current) {
      const cfg = LAB_CAMERAS[preset];
      const desiredPos = new THREE.Vector3(...cfg.pos);
      const desiredTgt = new THREE.Vector3(...cfg.target);
      camera.position.lerp(desiredPos, Math.min(1, delta * 4.5));
      controlsRef.current.target.lerp(desiredTgt, Math.min(1, delta * 4.5));
      controlsRef.current.update();
      if (camera.position.distanceTo(desiredPos) < 0.08) {
        transitioningRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      minDistance={2.2}
      maxDistance={11}
      maxPolarAngle={Math.PI / 2.04}
      target={[0, 1.3, -0.3]}
    />
  );
};

// Detailed Realistic Articulated 3D Human with Visible Face, Eyes, Mouth Speech, Hair, Clothes & Gestures
const RealisticDetectiveHuman3D: React.FC<{
  suspect: MysterySuspectProfile;
  isSelected: boolean;
  isSpeaking: boolean;
  mood: 'calm' | 'nervous' | 'defensive' | 'helpful';
  onSelect: () => void;
}> = ({ suspect, isSelected, isSpeaking, mood, onSelect }) => {
  const rootRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const leftShoulderRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const mouthRef = useRef<THREE.Mesh>(null);
  const leftEyelidRef = useRef<THREE.Mesh>(null);
  const rightEyelidRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const app = suspect.appearance;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const phase = suspect.position[0] * 1.1;

    // Gentle weight shift & breathing
    if (rootRef.current) {
      rootRef.current.position.y = suspect.position[1] + Math.sin(t * 1.8 + phase) * 0.012;
      if (mood === 'nervous') {
        rootRef.current.rotation.y = Math.sin(t * 2.4 + phase) * 0.06;
      } else {
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          isSelected ? (suspect.position[0] > 0 ? -0.18 : suspect.position[0] < 0 ? 0.18 : 0) : 0,
          0.08
        );
      }
    }

    // Natural head turn + nod while speaking
    if (headGroupRef.current) {
      headGroupRef.current.rotation.y = Math.sin(t * 0.9 + phase) * (isSelected ? 0.06 : 0.14);
      headGroupRef.current.rotation.x = isSpeaking
        ? Math.sin(t * 5.2) * 0.06
        : mood === 'nervous'
        ? 0.06
        : Math.sin(t * 0.7 + phase) * 0.02;
    }

    // Blinking animation every ~4 seconds
    const blinkCycle = (t + phase) % 4.2;
    const blinkScale = blinkCycle > 4.05 ? 1 : 0.08;
    if (leftEyelidRef.current) leftEyelidRef.current.scale.y = blinkScale;
    if (rightEyelidRef.current) rightEyelidRef.current.scale.y = blinkScale;

    // Realistic mouth lip movement while answering a question
    if (mouthRef.current) {
      mouthRef.current.scale.y = isSpeaking ? 0.8 + Math.abs(Math.sin(t * 14)) * 2.2 : 0.45;
    }

    // Arm & hand gestures based on pose & speaking state
    if (leftShoulderRef.current && rightShoulderRef.current) {
      if (isSpeaking) {
        rightShoulderRef.current.rotation.x = -0.65 + Math.sin(t * 4.5) * 0.28;
        rightShoulderRef.current.rotation.z = -0.18 + Math.cos(t * 3.8) * 0.12;
        leftShoulderRef.current.rotation.x = -0.42 + Math.cos(t * 3.5) * 0.16;
      } else if (app.idlePose === 'thinking_chin') {
        rightShoulderRef.current.rotation.x = -1.15;
        rightShoulderRef.current.rotation.z = 0.35;
        leftShoulderRef.current.rotation.x = -0.35;
      } else if (app.idlePose === 'arms_crossed') {
        leftShoulderRef.current.rotation.x = -0.62;
        leftShoulderRef.current.rotation.z = -0.42;
        rightShoulderRef.current.rotation.x = -0.68;
        rightShoulderRef.current.rotation.z = 0.42;
      } else {
        leftShoulderRef.current.rotation.x = Math.sin(t * 1.4 + phase) * 0.05;
        rightShoulderRef.current.rotation.x = -Math.sin(t * 1.4 + phase) * 0.05;
        leftShoulderRef.current.rotation.z = 0.06;
        rightShoulderRef.current.rotation.z = -0.06;
      }
    }
  });

  const browTilt = mood === 'defensive' || mood === 'nervous' ? 0.22 : -0.05;

  return (
    <group
      position={[suspect.position[0], 0, suspect.position[2]]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Glowing Neon Cyber-Interrogation Ring Pedestal at Feet */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.78, 0.86, 0.08, 36]} />
        <meshStandardMaterial color="#0F172A" metalness={0.65} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.76, 0.032, 12, 48]} />
        <meshBasicMaterial color={isSelected ? '#22D3EE' : hovered ? '#60A5FA' : '#0284C7'} />
      </mesh>

      {/* Floor-Level Holographic Nameplate Plaque */}
      <group position={[0, 0.36, 0.72]}>
        <mesh>
          <boxGeometry args={[1.48, 0.34, 0.05]} />
          <meshStandardMaterial
            color={isSelected ? '#0C4A6E' : '#0F172A'}
            emissive={isSelected ? '#0284C7' : '#0F172A'}
            emissiveIntensity={isSelected ? 0.55 : 0.2}
          />
        </mesh>
        <Text position={[0, 0.05, 0.04]} fontSize={0.135} color="#FFFFFF" anchorX="center" fontWeight={800}>
          {suspect.name}
        </Text>
        <Text position={[0, -0.08, 0.04]} fontSize={0.088} color="#7DD3FC" anchorX="center">
          {suspect.roleTitle}
        </Text>
      </group>

      {/* Articulated Human Figure Standing on Pedestal */}
      <group ref={rootRef} position={[0, 0.08, 0]}>
        {/* Trousers / Legs & Shoes */}
        {[-0.12, 0.12].map((lx, i) => (
          <group key={i} position={[lx, 0.88, 0]}>
            <mesh position={[0, -0.4, 0]} castShadow>
              <cylinderGeometry args={[0.095, 0.075, 0.82, 14]} />
              <meshStandardMaterial color={app.pantsColor} roughness={0.78} />
            </mesh>
            <mesh position={[0, -0.82, 0.04]} castShadow>
              <boxGeometry args={[0.12, 0.08, 0.24]} />
              <meshStandardMaterial color="#090D16" roughness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Upper Torso (Inner Shirt + Lab Coat / Hoodie / Blazer) */}
        <mesh position={[0, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.21, 0.17, 0.62, 16]} />
          <meshStandardMaterial color={app.shirtColor} roughness={0.65} />
        </mesh>

        {/* Outer Coat / Lab Coat / Hoodie Shell */}
        <mesh position={[-0.085, 1.18, 0.015]} castShadow>
          <boxGeometry args={[0.19, 0.72, 0.25]} />
          <meshStandardMaterial color={app.coatColor} roughness={0.58} />
        </mesh>
        <mesh position={[0.085, 1.18, 0.015]} castShadow>
          <boxGeometry args={[0.19, 0.72, 0.25]} />
          <meshStandardMaterial color={app.coatColor} roughness={0.58} />
        </mesh>
        <mesh position={[0, 1.2, -0.06]} castShadow>
          <boxGeometry args={[0.38, 0.72, 0.14]} />
          <meshStandardMaterial color={app.coatColor} roughness={0.58} />
        </mesh>

        {/* ID Security Lanyard & Badge on Chest */}
        <mesh position={[0.09, 1.32, 0.145]}>
          <boxGeometry args={[0.07, 0.1, 0.015]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0.09, 1.35, 0.155]}>
          <boxGeometry args={[0.05, 0.02, 0.008]} />
          <meshBasicMaterial color="#0EA5E9" />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 1.6, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.078, 0.14, 14]} />
          <meshStandardMaterial color={app.skinColor} roughness={0.55} />
        </mesh>

        {/* Articulated Left & Right Arms + Hands */}
        <group ref={leftShoulderRef} position={[-0.25, 1.5, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.062, 0.052, 0.44, 12]} />
            <meshStandardMaterial color={app.coatColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.46, 0.06]} rotation={[0.4, 0, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.04, 0.22, 10]} />
            <meshStandardMaterial color={app.skinColor} roughness={0.55} />
          </mesh>
        </group>

        <group ref={rightShoulderRef} position={[0.25, 1.5, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <cylinderGeometry args={[0.062, 0.052, 0.44, 12]} />
            <meshStandardMaterial color={app.coatColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.46, 0.06]} rotation={[0.4, 0, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.04, 0.22, 10]} />
            <meshStandardMaterial color={app.skinColor} roughness={0.55} />
          </mesh>
        </group>

        {/* SCULPTED EXPRESSIVE HEAD & FACE */}
        <group ref={headGroupRef} position={[0, 1.75, 0]}>
          {/* Head & Jawline */}
          <mesh castShadow>
            <sphereGeometry args={[0.145, 22, 20]} />
            <meshStandardMaterial color={app.skinColor} roughness={0.52} />
          </mesh>
          <mesh position={[0, -0.075, 0.03]}>
            <boxGeometry args={[0.14, 0.09, 0.16]} />
            <meshStandardMaterial color={app.skinColor} roughness={0.54} />
          </mesh>
          {/* Ears */}
          <mesh position={[-0.145, -0.01, 0]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshStandardMaterial color={app.skinColor} roughness={0.55} />
          </mesh>
          <mesh position={[0.145, -0.01, 0]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshStandardMaterial color={app.skinColor} roughness={0.55} />
          </mesh>
          {/* Nose Bridge */}
          <mesh position={[0, -0.015, 0.145]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[0.026, 0.055, 0.03]} />
            <meshStandardMaterial color={app.skinColor} roughness={0.52} />
          </mesh>

          {/* Eyes (Sclera + Dark Iris + Blinking Eyelids) */}
          {[-0.048, 0.048].map((ex, ei) => (
            <group key={ei} position={[ex, 0.022, 0.128]}>
              <mesh>
                <sphereGeometry args={[0.02, 10, 10]} />
                <meshBasicMaterial color="#F8FAFC" />
              </mesh>
              <mesh position={[0, 0, 0.013]}>
                <sphereGeometry args={[0.011, 8, 8]} />
                <meshBasicMaterial color="#1E293B" />
              </mesh>
              <mesh
                ref={ei === 0 ? leftEyelidRef : rightEyelidRef}
                position={[0, 0.01, 0.016]}
              >
                <boxGeometry args={[0.042, 0.036, 0.012]} />
                <meshStandardMaterial color={app.skinColor} />
              </mesh>
            </group>
          ))}

          {/* Expressive Eyebrows */}
          <mesh position={[-0.048, 0.055, 0.135]} rotation={[0, 0, browTilt]}>
            <boxGeometry args={[0.048, 0.012, 0.014]} />
            <meshStandardMaterial color={app.hairColor} />
          </mesh>
          <mesh position={[0.048, 0.055, 0.135]} rotation={[0, 0, -browTilt]}>
            <boxGeometry args={[0.048, 0.012, 0.014]} />
            <meshStandardMaterial color={app.hairColor} />
          </mesh>

          {/* Eyeglasses Frame (for Dr. Rao, Dr. Patel, etc.) */}
          {app.hasGlasses && (
            <group position={[0, 0.02, 0.145]}>
              <mesh position={[-0.048, 0, 0]}>
                <torusGeometry args={[0.03, 0.0045, 8, 20]} />
                <meshStandardMaterial color="#1E293B" metalness={0.6} />
              </mesh>
              <mesh position={[0.048, 0, 0]}>
                <torusGeometry args={[0.03, 0.0045, 8, 20]} />
                <meshStandardMaterial color="#1E293B" metalness={0.6} />
              </mesh>
              <mesh position={[0, 0.004, 0]}>
                <boxGeometry args={[0.035, 0.005, 0.005]} />
                <meshStandardMaterial color="#1E293B" />
              </mesh>
            </group>
          )}

          {/* Animated Mouth (opens cleanly while speaking dialogue) */}
          <mesh ref={mouthRef} position={[0, -0.068, 0.132]}>
            <boxGeometry args={[0.048, 0.014, 0.016]} />
            <meshStandardMaterial color={isSpeaking ? '#991B1B' : '#7F1D1D'} />
          </mesh>

          {/* Sculpted Beard / Mustache */}
          {app.hasBeard && (
            <group position={[0, -0.088, 0.08]}>
              <mesh>
                <boxGeometry args={[0.14, 0.065, 0.11]} />
                <meshStandardMaterial color={app.hairColor} roughness={0.85} />
              </mesh>
            </group>
          )}

          {/* Sculpted Distinct Hair Styles */}
          <mesh position={[0, 0.07, -0.02]} castShadow>
            <sphereGeometry args={[0.15, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color={app.hairColor} roughness={0.78} />
          </mesh>
          {app.hairStyle === 'wavy_young' && (
            <mesh position={[0, 0.135, 0.03]} rotation={[0.2, 0, 0]}>
              <boxGeometry args={[0.24, 0.075, 0.22]} />
              <meshStandardMaterial color={app.hairColor} roughness={0.82} />
            </mesh>
          )}
          {app.hairStyle === 'bob_cut' && (
            <mesh position={[0, 0.0, -0.06]}>
              <boxGeometry args={[0.31, 0.2, 0.16]} />
              <meshStandardMaterial color={app.hairColor} roughness={0.7} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
};

export const MysteryLab3DScene: React.FC<{
  mysteryCase: RichMysteryCase;
  selectedSuspectId: string | null;
  speakingSuspectId: string | null;
  suspectMoodMap: Record<string, 'calm' | 'nervous' | 'defensive' | 'helpful'>;
  selectedEvidenceId: string | null;
  cameraPreset: LabCameraPreset;
  onSelectSuspect: (id: string) => void;
  onSelectEvidence: (id: string) => void;
}> = ({
  mysteryCase,
  selectedSuspectId,
  speakingSuspectId,
  suspectMoodMap,
  selectedEvidenceId,
  cameraPreset,
  onSelectSuspect,
  onSelectEvidence,
}) => {
  const artifactRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (artifactRef.current) {
      artifactRef.current.rotation.y = clock.elapsedTime * 1.1;
      artifactRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.9) * 0.2;
    }
  });

  return (
    <>
      <color attach="background" args={['#09111E']} />
      <fog attach="fog" args={['#09111E', 10, 26]} />
      <ambientLight intensity={0.75} />
      <hemisphereLight args={['#E0F2FE', '#0F172A', 0.55]} />
      <directionalLight position={[4, 9, 6]} intensity={1.55} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <pointLight position={[0, 3.2, 1.5]} intensity={1.8} color="#38BDF8" distance={14} />

      <CameraRigController preset={cameraPreset} />

      {/* Research Facility Room Architecture */}
      <group position={[0, 0, 0]}>
        {/* Polished Dark Lab Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 14]} />
          <meshStandardMaterial color="#0F172A" roughness={0.38} metalness={0.25} />
        </mesh>

        {/* Back Concrete & Glass Wall */}
        <mesh position={[0, 2.3, -3.6]} receiveShadow>
          <boxGeometry args={[16, 4.8, 0.25]} />
          <meshStandardMaterial color="#1E293B" roughness={0.75} />
        </mesh>

        {/* 1. LEFT BACK WALL: 4-CHANNEL CCTV MONITOR CONSOLE */}
        <group
          position={[-4.1, 1.75, -3.2]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectEvidence('ev_cctv');
          }}
        >
          <mesh castShadow>
            <boxGeometry args={[2.7, 1.75, 0.16]} />
            <meshStandardMaterial
              color="#0B1220"
              emissive={selectedEvidenceId === 'ev_cctv' ? '#0284C7' : '#0F172A'}
              emissiveIntensity={selectedEvidenceId === 'ev_cctv' ? 0.65 : 0.2}
            />
          </mesh>
          {[
            [-0.64, 0.4, 'CAM 01'],
            [0.64, 0.4, 'CAM 02'],
            [-0.64, -0.4, 'CAM 03'],
            [0.64, -0.4, 'CAM 04'],
          ].map(([cx, cy, label]) => (
            <group key={String(label)} position={[Number(cx), Number(cy), 0.1]}>
              <mesh>
                <planeGeometry args={[1.15, 0.7]} />
                <meshBasicMaterial color={label === 'CAM 03' ? '#0C4A6E' : '#1E293B'} />
              </mesh>
              <Text position={[-0.45, 0.24, 0.02]} fontSize={0.1} color="#7DD3FC" anchorX="left">
                {String(label)}
              </Text>
            </group>
          ))}
        </group>

        {/* 2. CENTER BACK WALL: TOP SECRET CORK EVIDENCE BOARD */}
        <group
          position={[0, 2.05, -3.4]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectEvidence('ev_board');
          }}
        >
          <mesh castShadow>
            <boxGeometry args={[3.9, 1.95, 0.12]} />
            <meshStandardMaterial
              color="#78350F"
              emissive={selectedEvidenceId === 'ev_board' ? '#92400E' : '#000000'}
              emissiveIntensity={0.35}
            />
          </mesh>
          <mesh position={[0, 0, 0.07]}>
            <planeGeometry args={[3.6, 1.7]} />
            <meshStandardMaterial color="#B45309" roughness={0.9} />
          </mesh>
          {/* Pinned Clues & Photos */}
          {[-1.1, -0.2, 0.75, 1.3].map((px, i) => (
            <mesh key={i} position={[px, (i % 2 === 0 ? 0.35 : -0.25), 0.09]} rotation={[0, 0, (i - 1.5) * 0.08]}>
              <planeGeometry args={[0.56, 0.44]} />
              <meshBasicMaterial color="#F8FAFC" />
            </mesh>
          ))}
          <Text position={[1.0, 0.56, 0.12]} rotation={[0, 0, -0.15]} fontSize={0.2} color="#EF4444" fontWeight={900} anchorX="center">
            TOP SECRET
          </Text>
        </group>

        {/* 3. RIGHT PEDESTAL: GLASS PROTOTYPE DISPLAY CASE */}
        <group
          position={[4.1, 0, -1.6]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectEvidence('ev_case');
          }}
        >
          <mesh position={[0, 0.6, 0]} castShadow>
            <boxGeometry args={[1.35, 1.2, 1.35]} />
            <meshStandardMaterial color="#1E293B" metalness={0.5} />
          </mesh>
          <mesh position={[0, 1.8, 0]}>
            <boxGeometry args={[1.25, 1.15, 1.25]} />
            <meshStandardMaterial
              color="#7DD3FC"
              transparent
              opacity={0.28}
              roughness={0.1}
              metalness={0.4}
            />
          </mesh>
          {/* Glowing Hologram Chip Replica / Tamper Marker */}
          <mesh ref={artifactRef} position={[0, 1.75, 0]}>
            <octahedronGeometry args={[0.26]} />
            <meshStandardMaterial
              color={selectedEvidenceId === 'ev_case' ? '#10B981' : '#38BDF8'}
              emissive={selectedEvidenceId === 'ev_case' ? '#10B981' : '#0284C7'}
              emissiveIntensity={0.8}
              wireframe
            />
          </mesh>
          <Text position={[0, 0.78, 0.7]} fontSize={0.13} color="#BAE6FD" anchorX="center" fontWeight={800}>
            {mysteryCase.stolenArtifactName}
          </Text>
        </group>

        {/* 4. FOREGROUND STUDIO DESK + CONCEPTAI MUG */}
        <group
          position={[0, 0, 2.3]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectEvidence('ev_desk');
          }}
        >
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.8, 0.84, 1.2]} />
            <meshStandardMaterial color="#1E293B" roughness={0.45} metalness={0.3} />
          </mesh>
          <mesh position={[1.85, 0.96, 0.25]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.22, 16]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          <Text position={[1.85, 0.97, 0.37]} fontSize={0.045} color="#FFFFFF" anchorX="center">
            CONCEPTAI
          </Text>
          <mesh position={[-1.4, 0.87, 0.15]}>
            <boxGeometry args={[0.55, 0.04, 0.4]} />
            <meshStandardMaterial color="#E2E8F0" />
          </mesh>
        </group>

        {/* 3 REALISTIC SUSPECTS ON GLOWING INTERROGATION PEDESTALS */}
        {mysteryCase.suspects.map((suspect) => (
          <RealisticDetectiveHuman3D
            key={suspect.id}
            suspect={suspect}
            isSelected={selectedSuspectId === suspect.id}
            isSpeaking={speakingSuspectId === suspect.id}
            mood={suspectMoodMap[suspect.id] || 'calm'}
            onSelect={() => onSelectSuspect(suspect.id)}
          />
        ))}
      </group>
    </>
  );
};
