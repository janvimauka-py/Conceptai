import React from 'react';
import { Billboard, Text } from '@react-three/drei';

interface BillboardLabelProps {
  text: string;
  position?: [number, number, number];
  color?: string;
  fontSize?: number;
}

export const BillboardLabel: React.FC<BillboardLabelProps> = ({
  text,
  position = [0, 1.2, 0],
  color = '#25263A',
  fontSize = 0.32,
}) => {
  if (!text) return null;

  return (
    <Billboard position={position} follow lockX={false} lockY={false} lockZ={false}>
      {/* Background Badge for High Contrast */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[text.length * 0.22 + 0.5, fontSize * 1.6]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.92} />
      </mesh>
      {/* Border Outline */}
      <mesh position={[0, 0, -0.03]}>
        <planeGeometry args={[text.length * 0.22 + 0.56, fontSize * 1.6 + 0.06]} />
        <meshBasicMaterial color="#7479D8" transparent opacity={0.4} />
      </mesh>
      {/* Crisp Billboard Text */}
      <Text
        position={[0, 0, 0]}
        fontSize={fontSize}
        color={color}
        anchorX="center"
        anchorY="middle"
        font="https://fonts.gstatic.com/s/plusjakartasans/v8/LDIbaomQNQcsA88c7O9yZ4KMCoOg4Ko20-am.woff2"
      >
        {text}
      </Text>
    </Billboard>
  );
};
