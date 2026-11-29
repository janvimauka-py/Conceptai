import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SceneObject, VisualStyle } from '../../types/storyboard';
import { BillboardLabel } from './BillboardLabel';

interface AssetRendererProps {
  object: SceneObject;
  visualStyle: VisualStyle;
  progress: number; // 0 to 1 progress through current scene duration
  onObjectClick?: (object: SceneObject) => void;
}

export const AssetRenderer: React.FC<AssetRendererProps> = ({
  object,
  visualStyle,
  progress,
  onObjectClick,
}) => {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  // Compute interpolated position, rotation, and scale based on actions and progress
  let currentPosition: [number, number, number] = [...object.initialPosition];
  let currentRotation: [number, number, number] = object.initialRotation ? [...object.initialRotation] : [0, 0, 0];
  let currentScale: [number, number, number] = object.initialScale ? [...object.initialScale] : [1, 1, 1];
  let opacity = 1.0;
  let emissiveColor = '#000000';

  if (object.actions && object.actions.length > 0) {
    for (const action of object.actions) {
      if (action.type === 'move' && action.targetPosition) {
        const t = Math.min(1, Math.max(0, progress));
        currentPosition = [
          THREE.MathUtils.lerp(object.initialPosition[0], action.targetPosition[0], t),
          THREE.MathUtils.lerp(object.initialPosition[1], action.targetPosition[1], t),
          THREE.MathUtils.lerp(object.initialPosition[2], action.targetPosition[2], t),
        ];
      } else if (action.type === 'scale' && action.targetScale) {
        const t = Math.min(1, Math.max(0, progress));
        currentScale = [
          THREE.MathUtils.lerp(currentScale[0], action.targetScale[0], t),
          THREE.MathUtils.lerp(currentScale[1], action.targetScale[1], t),
          THREE.MathUtils.lerp(currentScale[2], action.targetScale[2], t),
        ];
      } else if (action.type === 'rotate') {
        const t = Math.min(1, Math.max(0, progress));
        currentRotation = [
          currentRotation[0],
          currentRotation[1] + t * Math.PI * 2,
          currentRotation[2],
        ];
      } else if (action.type === 'glow') {
        emissiveColor = object.color || '#7479D8';
      } else if (action.type === 'fade_in') {
        opacity = Math.min(1, progress * 2);
      }
    }
  }

  // Animation frame hook for subtle idle floating
  useFrame((state) => {
    if (meshRef.current) {
      if (hovered) {
        meshRef.current.position.y = currentPosition[1] + Math.sin(state.clock.elapsedTime * 4) * 0.08 + 0.1;
      } else {
        meshRef.current.position.y = currentPosition[1] + Math.sin(state.clock.elapsedTime * 2 + currentPosition[0]) * 0.03;
      }
    }
  });

  const baseColor = object.color || '#7479D8';
  const displayColor = hovered ? '#8CCFD4' : baseColor;

  // Material depending on visual style
  const getMaterial = () => {
    if (visualStyle === 'chalkboard') {
      return (
        <meshStandardMaterial
          color={displayColor}
          wireframe={false}
          emissive={hovered ? '#8CCFD4' : '#1E232A'}
          emissiveIntensity={hovered ? 0.6 : 0.2}
          roughness={0.9}
        />
      );
    }
    if (visualStyle === 'minimal') {
      return (
        <meshStandardMaterial
          color={displayColor}
          roughness={0.8}
          metalness={0.1}
          transparent={opacity < 1}
          opacity={opacity}
        />
      );
    }
    if (visualStyle === 'realistic') {
      return (
        <meshStandardMaterial
          color={displayColor}
          roughness={0.25}
          metalness={0.65}
          emissive={emissiveColor}
          emissiveIntensity={0.4}
          transparent={opacity < 1}
          opacity={opacity}
        />
      );
    }
    // Default: Cartoon style (soft, vibrant, rounded)
    return (
      <meshStandardMaterial
        color={displayColor}
        roughness={0.4}
        metalness={0.1}
        emissive={hovered ? '#B5A4F3' : emissiveColor}
        emissiveIntensity={hovered ? 0.3 : 0.15}
        transparent={opacity < 1}
        opacity={opacity}
      />
    );
  };

  // Render geometry based on assetType
  const renderGeometry = () => {
    switch (object.assetType) {
      case 'number_block':
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.2, 1.2, 1.2]} />
              {getMaterial()}
            </mesh>
          </group>
        );

      case 'cube':
        return (
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.3, 1.3, 1.3]} />
            {getMaterial()}
          </mesh>
        );

      case 'sphere':
      case 'graph_node':
        return (
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[0.75, 32, 32]} />
            {getMaterial()}
          </mesh>
        );

      case 'cylinder':
      case 'transformer_coil':
        return (
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.6, 0.6, 1.5, 32]} />
            {getMaterial()}
          </mesh>
        );

      case 'stack_plate':
        return (
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.8, 0.5, 1.8]} />
            {getMaterial()}
          </mesh>
        );

      case 'pointer_arrow':
      case 'arrow':
        return (
          <group rotation={[Math.PI, 0, 0]}>
            <mesh position={[0, -0.4, 0]}>
              <cylinderGeometry args={[0.15, 0.15, 0.8, 16]} />
              {getMaterial()}
            </mesh>
            <mesh position={[0, 0.3, 0]}>
              <coneGeometry args={[0.4, 0.6, 16]} />
              {getMaterial()}
            </mesh>
          </group>
        );

      case 'connecting_line':
        return (
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, 2.2, 16]} />
            {getMaterial()}
          </mesh>
        );

      case 'server_box':
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.8, 1.4, 1.2]} />
              {getMaterial()}
            </mesh>
            {/* Small status lights */}
            <mesh position={[-0.5, 0.3, 0.62]}>
              <sphereGeometry args={[0.08, 16, 16]} />
              <meshBasicMaterial color="#36A879" />
            </mesh>
            <mesh position={[-0.2, 0.3, 0.62]}>
              <sphereGeometry args={[0.08, 16, 16]} />
              <meshBasicMaterial color="#8CCFD4" />
            </mesh>
          </group>
        );

      case 'client_laptop':
        return (
          <group>
            {/* Base */}
            <mesh position={[0, -0.2, 0]}>
              <boxGeometry args={[1.6, 0.1, 1.2]} />
              {getMaterial()}
            </mesh>
            {/* Screen */}
            <mesh position={[0, 0.5, -0.5]} rotation={[-0.25, 0, 0]}>
              <boxGeometry args={[1.6, 1.1, 0.08]} />
              {getMaterial()}
            </mesh>
          </group>
        );

      case 'memory_cell':
        return (
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.0, 0.7, 0.9]} />
            {getMaterial()}
          </mesh>
        );

      case 'data_container':
        return (
          <group>
            <mesh>
              <cylinderGeometry args={[0.8, 0.8, 1.6, 24, 1, true]} />
              <meshStandardMaterial color="#8CCFD4" transparent opacity={0.35} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, -0.2, 0]}>
              <cylinderGeometry args={[0.76, 0.76, 1.1, 24]} />
              <meshStandardMaterial color="#7479D8" transparent opacity={0.65} />
            </mesh>
          </group>
        );

      case 'gate':
        return (
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.6, 1.0, 0.8]} />
            {getMaterial()}
          </mesh>
        );

      case 'generic_labeled':
      default:
        return (
          <mesh castShadow receiveShadow>
            <capsuleGeometry args={[0.5, 0.7, 16, 16]} />
            {getMaterial()}
          </mesh>
        );
    }
  };

  return (
    <group
      ref={meshRef}
      position={currentPosition}
      rotation={currentRotation}
      scale={hovered ? [currentScale[0] * 1.08, currentScale[1] * 1.08, currentScale[2] * 1.08] : currentScale}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (onObjectClick) onObjectClick(object);
      }}
    >
      {renderGeometry()}
      <BillboardLabel text={object.label} position={[0, 1.25, 0]} />
    </group>
  );
};
