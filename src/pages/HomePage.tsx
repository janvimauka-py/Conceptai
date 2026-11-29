import React from 'react';
import { AIQuestionInput } from '../components/home/AIQuestionInput';
import { HowItWorksCarousel } from '../components/home/HowItWorksCarousel';
import { HomeDashboardSections } from '../components/home/HomeDashboardSections';
import { NavTab } from '../components/common/Navbar';

interface HomePageProps {
  onNavigate: (tab: NavTab) => void;
  onSelectConceptPrompt: (prompt: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onSelectConceptPrompt }) => {
  return (
    <div className="space-y-8 pb-12">
      {/* AI Generative Search Hero */}
      <AIQuestionInput
        onStoryboardReady={() => {
          // handled via context
        }}
      />

      {/* 3-Slide "How It Works" Carousel */}
      <HowItWorksCarousel />

      {/* Main Home Dashboard: Daily Challenge, Continue, Recommendations */}
      <HomeDashboardSections
        onNavigate={onNavigate}
        onSelectConceptPrompt={(prompt) => {
          onSelectConceptPrompt(prompt);
          onNavigate('digital_twin_lab');
        }}
      />
    </div>
  );
};
