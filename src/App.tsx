import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ProgressProvider } from './context/ProgressContext';
import { LearningProvider, useLearning } from './context/LearningContext';
import { Navbar, NavTab } from './components/common/Navbar';
import { LeftSidebar } from './components/common/LeftSidebar';
import { AIAssistantDrawer } from './components/common/AIAssistantDrawer';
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
import { Box, Bot } from 'lucide-react';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeTwinEnv, setActiveTwinEnv] = useState<TwinEnvironmentId | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);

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

  const handleSearchClick = () => {
    setActiveTab('home');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const searchInput = document.querySelector<HTMLInputElement>(
        'input[placeholder*="Search any concept"], input[placeholder*="Ask anything"]'
      );
      searchInput?.focus();
    }, 80);
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab !== 'digital_twin_lab') {
      setActiveTwinEnv(null);
    }
  };

  return (
    <div className="min-h-screen text-slate-900 flex flex-col selection:bg-blue-500/20 selection:text-blue-700">
      {/* Top Floating Glass Navigation */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onSearchClick={handleSearchClick}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      {/* Main Layout Shell: Left Vertical Sidebar + Main Content */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 pt-4 flex items-start gap-5">
        <LeftSidebar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onSearchClick={handleSearchClick}
          onOpenSettings={() => setShowStyleModal(true)}
          onOpenAIAssistant={() => setAiAssistantOpen(true)}
        />

        <main className="flex-1 min-w-0">
          {activeTab === 'home' && (
            <HomePage
              onNavigate={handleSelectTab}
              onSelectConceptPrompt={handleSelectConceptPrompt}
            />
          )}
          {activeTab === 'logic_arena' && <LogicArenaPage />}
          {activeTab === 'digital_twin_lab' && (
            <DigitalTwinLabPage
              selectedEnvironment={activeTwinEnv}
              onSelectEnvironment={(env) => setActiveTwinEnv(env)}
              onOpenAIAssistant={() => setAiAssistantOpen(true)}
            />
          )}
          {activeTab === 'progress' && <ProgressPage />}
          {activeTab === 'profile' && <ProfilePage onOpenAuth={() => setAuthModalOpen(true)} />}
        </main>
      </div>

      {/* Mobile Floating AI Assistant Trigger */}
      <button
        onClick={() => setAiAssistantOpen(true)}
        aria-label="Ask AI Assistant"
        className="lg:hidden fixed bottom-5 right-5 z-40 w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#2563EB] to-[#7C3AED] text-white shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
      >
        <Bot className="w-6 h-6" />
      </button>

      {/* Context-Aware Gemini AI Digital Twin Guide */}
      <AIAssistantDrawer
        isOpen={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
        activeEnvironment={activeTab === 'digital_twin_lab' ? activeTwinEnv : null}
      />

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
          onRetry={() => {}}
        />
      )}

      {/* Clean Educational Footer */}
      <footer className="w-full bg-white/70 backdrop-blur-md border-t border-white/80 py-5 mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#2563EB] to-[#6366F1] text-white flex items-center justify-center font-bold text-xs">
              <Box className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-slate-800">ConceptAI</span>
            <span>—</span>
            <span>Digital Twin Universe • Explore. Simulate. Understand.</span>
          </div>

          <div className="flex items-center space-x-4 text-[11px]">
            <span>12 Real-World 3D Digital Twins</span>
            <span>•</span>
            <span>Powered by Google Gemini AI</span>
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
