import React from 'react';
import { VisualStyle } from '../../types/storyboard';

interface StyleEnvironmentProps {
  style: VisualStyle;
}

export const StyleEnvironment: React.FC<StyleEnvironmentProps> = ({ style }) => {
  switch (style) {
    case 'cartoon':
      return (
        <>
          <color attach="background" args={['#F5F5FA']} />
          <ambientLight intensity={1.2} />
          <directionalLight
            position={[10, 15, 10]}
            intensity={1.6}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <pointLight position={[-10, 5, -5]} intensity={0.6} color="#8CCFD4" />
          <gridHelper args={[30, 30, '#D8DAEE', '#E8EAF6']} position={[0, -2, 0]} />
        </>
      );

    case 'minimal':
      return (
        <>
          <color attach="background" args={['#FAFAFC']} />
          <ambientLight intensity={0.9} />
          <directionalLight position={[6, 12, 8]} intensity={1.2} />
          <gridHelper args={[24, 24, '#E2E4EE', '#F0F1F7']} position={[0, -2, 0]} />
        </>
      );

    case 'chalkboard':
      return (
        <>
          <color attach="background" args={['#181B22']} />
          <ambientLight intensity={0.7} color="#D1D5DB" />
          <pointLight position={[0, 10, 5]} intensity={1.5} color="#E0E7FF" />
          <directionalLight position={[-5, 5, 5]} intensity={0.8} color="#8CCFD4" />
          <gridHelper args={[26, 26, '#374151', '#1F2937']} position={[0, -2, 0]} />
        </>
      );

    case 'realistic':
      return (
        <>
          <color attach="background" args={['#EDEFF5']} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[8, 14, 10]} intensity={1.8} castShadow />
          <directionalLight position={[-8, -5, -6]} intensity={0.4} color="#8CCFD4" />
          <gridHelper args={[28, 28, '#CBD5E1', '#E2E8F0']} position={[0, -2, 0]} />
        </>
      );

    default:
      return (
        <>
          <color attach="background" args={['#F5F5FA']} />
          <ambientLight intensity={1.0} />
          <directionalLight position={[10, 10, 10]} intensity={1.2} />
        </>
      );
  }
};
