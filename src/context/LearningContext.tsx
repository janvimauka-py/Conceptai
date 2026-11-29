import React, { createContext, useContext, useState } from 'react';
import { Storyboard, VisualStyle, ExplanationLevel } from '../types/storyboard';

interface LearningContextType {
  visualStyle: VisualStyle;
  setVisualStyle: (style: VisualStyle) => void;
  explanationLevel: ExplanationLevel;
  setExplanationLevel: (level: ExplanationLevel) => void;
  activeStoryboard: Storyboard | null;
  setActiveStoryboard: (sb: Storyboard | null) => void;
  activeSceneIndex: number;
  setActiveSceneIndex: (idx: number) => void;
  isGenerating: boolean;
  setIsGenerating: (g: boolean) => void;
  generationError: string | null;
  setGenerationError: (err: string | null) => void;
  pendingStoryboard: Storyboard | null;
  setPendingStoryboard: (sb: Storyboard | null) => void;
  showConfirmModal: boolean;
  setShowConfirmModal: (s: boolean) => void;
  showStyleModal: boolean;
  setShowStyleModal: (s: boolean) => void;
  showQuizModal: boolean;
  setShowQuizModal: (s: boolean) => void;
  showShareModal: boolean;
  setShowShareModal: (s: boolean) => void;
}

const LearningContext = createContext<LearningContextType | undefined>(undefined);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [visualStyle, setVisualStyle] = useState<VisualStyle>('cartoon');
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>('simple');
  const [activeStoryboard, setActiveStoryboard] = useState<Storyboard | null>(null);
  const [activeSceneIndex, setActiveSceneIndex] = useState<number>(0);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [pendingStoryboard, setPendingStoryboard] = useState<Storyboard | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [showStyleModal, setShowStyleModal] = useState<boolean>(false);
  const [showQuizModal, setShowQuizModal] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);

  return (
    <LearningContext.Provider
      value={{
        visualStyle,
        setVisualStyle,
        explanationLevel,
        setExplanationLevel,
        activeStoryboard,
        setActiveStoryboard,
        activeSceneIndex,
        setActiveSceneIndex,
        isGenerating,
        setIsGenerating,
        generationError,
        setGenerationError,
        pendingStoryboard,
        setPendingStoryboard,
        showConfirmModal,
        setShowConfirmModal,
        showStyleModal,
        setShowStyleModal,
        showQuizModal,
        setShowQuizModal,
        showShareModal,
        setShowShareModal,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
};

export const useLearning = () => {
  const context = useContext(LearningContext);
  if (!context) {
    throw new Error('useLearning must be used within a LearningProvider');
  }
  return context;
};
