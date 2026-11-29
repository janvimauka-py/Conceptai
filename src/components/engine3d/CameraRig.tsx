import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CameraMovement } from '../../types/storyboard';
import { OrbitControls } from '@react-three/drei';

interface CameraRigProps {
  cameraMovement: CameraMovement;
  sceneProgress: number; // 0 to 1
  enableManualOrbit?: boolean;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  cameraMovement,
  sceneProgress,
  enableManualOrbit = false,
}) => {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useFrame((state, delta) => {
    if (enableManualOrbit) return;

    const targetPos = new THREE.Vector3(...cameraMovement.position);
    const lookTarget = new THREE.Vector3(...cameraMovement.target);

    if (cameraMovement.type === 'orbit') {
      const angle = state.clock.elapsedTime * 0.35 + sceneProgress * Math.PI * 0.5;
      const radius = 8;
      targetPos.x = lookTarget.x + Math.sin(angle) * radius;
      targetPos.z = lookTarget.z + Math.cos(angle) * radius;
      targetPos.y = cameraMovement.position[1];
    } else if (cameraMovement.type === 'zoom_in') {
      const zoomFactor = 1 - sceneProgress * 0.35;
      targetPos.x = lookTarget.x + (cameraMovement.position[0] - lookTarget.x) * zoomFactor;
      targetPos.y = lookTarget.y + (cameraMovement.position[1] - lookTarget.y) * zoomFactor;
      targetPos.z = lookTarget.z + (cameraMovement.position[2] - lookTarget.z) * zoomFactor;
    } else if (cameraMovement.type === 'pan') {
      targetPos.x += Math.sin(sceneProgress * Math.PI) * 2;
    }

    camera.position.lerp(targetPos, Math.min(delta * 2.5, 0.1));
    if (controlsRef.current) {
      controlsRef.current.target.lerp(lookTarget, Math.min(delta * 2.5, 0.1));
      controlsRef.current.update();
    } else {
      camera.lookAt(lookTarget);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      maxPolarAngle={Math.PI / 2 + 0.1}
      minDistance={2}
      maxDistance={22}
    />
  );
};
