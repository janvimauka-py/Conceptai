import React from 'react';
import { MinimalAISearchExperience } from '../components/home/MinimalAISearchExperience';
import { NavTab } from '../components/common/Navbar';
import { TwinEnvironmentId } from '../types/digitalTwin';

interface HomePageProps {
  onNavigate: (tab: NavTab) => void;
  onSelectConceptPrompt: (prompt: string, envId?: TwinEnvironmentId) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onSelectConceptPrompt }) => {
  return (
    <div className="pb-12">
      {/* Minimal AI-Powered ConceptAI Experience */}
      <MinimalAISearchExperience
        onNavigate={onNavigate}
        onSelectConceptPrompt={onSelectConceptPrompt}
      />
    </div>
  );
};
