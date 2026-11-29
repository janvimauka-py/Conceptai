import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ProgressProvider } from './context/ProgressContext';
import { LearningProvider, useLearning } from './context/LearningContext';
import { Navbar, NavTab } from './components/common/Navbar';
import { HomePage } from './pages/HomePage';
import { LogicArenaPage } from './pages/LogicArenaPage';
import { DigitalTwinLabPage } from './pages/DigitalTwinLabPage';
import { ProgressPage } from './pages/ProgressPage';
import { ProfilePage } from './pages/ProfilePage';
import { ConfirmStepsModal } from './components/modals/ConfirmStepsModal';
import { StyleAndLevelModal } from './components/modals/StyleAndLevelModal';
import { QuizModal } from './components/modals/QuizModal';
import { ShareModal } from './components/modals/ShareModal';
import { AuthModal } from './components/modals/AuthModal';
import { ErrorRetryModal } from './components/modals/ErrorRetryModal';
import { TwinEnvironmentId } from './types/digitalTwin';
import { Box } from 'lucide-react';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeTwinEnv, setActiveTwinEnv] = useState<TwinEnvironmentId | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const {
    visualStyle,
    setVisualStyle,
    explanationLevel,
    setExplanationLevel,
    activeStoryboard,
    setActiveStoryboard,
    pendingStoryboard,
    showConfirmModal,
    setShowConfirmModal,
    showStyleModal,
    setShowStyleModal,
    showQuizModal,
    setShowQuizModal,
    showShareModal,
    setShowShareModal,
  } = useLearning();

  const handleSelectConceptPrompt = (_prompt: string, envId?: TwinEnvironmentId) => {
    if (envId) {
      setActiveTwinEnv(envId);
    }
    setActiveTab('digital_twin_lab');
  };

  const handleConfirmStoryboard = (confirmedStoryboard: any) => {
    setActiveStoryboard(confirmedStoryboard);
    setShowConfirmModal(false);
    setActiveTab('digital_twin_lab');
  };

  return (
    <div className="min-h-screen bg-conceptBg text-conceptText flex flex-col selection:bg-conceptPrimary/20 selection:text-conceptPrimary">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'digital_twin_lab') {
            setActiveTwinEnv(null);
          }
        }}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'home' && (
          <HomePage
            onNavigate={(tab) => setActiveTab(tab)}
            onSelectConceptPrompt={handleSelectConceptPrompt}
          />
        )}
        {activeTab === 'logic_arena' && <LogicArenaPage />}
        {activeTab === 'digital_twin_lab' && (
          <DigitalTwinLabPage
            initialEnvironment={activeTwinEnv}
            onClearInitialEnvironment={() => setActiveTwinEnv(null)}
          />
        )}
        {activeTab === 'progress' && <ProgressPage />}
        {activeTab === 'profile' && <ProfilePage onOpenAuth={() => setAuthModalOpen(true)} />}
      </main>

      {/* Global Modals */}
      {showConfirmModal && pendingStoryboard && (
        <ConfirmStepsModal
          isOpen={showConfirmModal}
          onClose={() => setShowConfirmModal(false)}
          storyboard={pendingStoryboard}
          onConfirm={handleConfirmStoryboard}
          onRegenerate={() => {
            setShowConfirmModal(false);
            setErrorMessage('Triggered regeneration of storyboard with refreshed camera choreography.');
            setErrorModalOpen(true);
          }}
        />
      )}

      {showStyleModal && (
        <StyleAndLevelModal
          isOpen={showStyleModal}
          onClose={() => setShowStyleModal(false)}
          currentStyle={visualStyle}
          onSelectStyle={setVisualStyle}
          currentLevel={explanationLevel}
          onSelectLevel={setExplanationLevel}
        />
      )}

      {showQuizModal && activeStoryboard && (
        <QuizModal
          isOpen={showQuizModal}
          onClose={() => setShowQuizModal(false)}
          conceptTitle={activeStoryboard.conceptTitle}
          quizQuestions={activeStoryboard.quiz}
        />
      )}

      {showShareModal && activeStoryboard && (
        <ShareModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          conceptTitle={activeStoryboard.conceptTitle}
        />
      )}

      {authModalOpen && (
        <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      )}

      {errorModalOpen && (
        <ErrorRetryModal
          isOpen={errorModalOpen}
          onClose={() => setErrorModalOpen(false)}
          errorMessage={errorMessage}
          onRetry={() => {
            // retry action
          }}
        />
      )}

      {/* Clean Educational Footer */}
      <footer className="w-full bg-white border-t border-gray-200/60 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-conceptText-muted">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-lg bg-conceptPrimary text-white flex items-center justify-center font-bold text-xs">
              <Box className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-conceptText">ConceptAI</span>
            <span>—</span>
            <span>Understand. Visualize. Master.</span>
          </div>

          <div className="flex items-center space-x-4 text-[11px]">
            <span>Press <kbd className="px-1.5 py-0.5 rounded bg-gray-100 font-mono text-gray-700">ESC</kbd> to dismiss any dialog</span>
            <span>•</span>
            <span>Cartoon, Minimal, Chalkboard & Realistic 3D</span>
            <span>•</span>
            <span className="text-conceptPrimary font-medium">Educational Studio</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <ProgressProvider>
        <LearningProvider>
          <AppContent />
        </LearningProvider>
      </ProgressProvider>
    </AuthProvider>
  );
}

export default App;
