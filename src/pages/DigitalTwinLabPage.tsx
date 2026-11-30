import React from 'react';
import { TwinEnvironmentId } from '../types/digitalTwin';
import { DigitalTwinHub } from '../components/digitalTwin/DigitalTwinHub';
import { EnvironmentViewer } from '../components/digitalTwin/EnvironmentViewer';
import { useProgress } from '../context/ProgressContext';

interface DigitalTwinLabPageProps {
  selectedEnvironment: TwinEnvironmentId | null;
  onSelectEnvironment: (env: TwinEnvironmentId | null) => void;
  onOpenAIAssistant?: () => void;
}

export const DigitalTwinLabPage: React.FC<DigitalTwinLabPageProps> = ({
  selectedEnvironment,
  onSelectEnvironment,
  onOpenAIAssistant,
}) => {
  const { recordTwinSimulation } = useProgress();

  const handleSelectEnv = (env: TwinEnvironmentId | null) => {
    onSelectEnvironment(env);
    if (env) {
      void recordTwinSimulation({
        environmentId: env,
        environmentName: env.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        eventId: 'session_explored',
        solutionsApplied: [],
        severity: 'Normal',
        summaryNote: 'Entered 3D Digital Twin Lab interactive environment',
      });
    }
  };

  return (
    <div>
      {selectedEnvironment === null ? (
        <DigitalTwinHub onSelectEnvironment={(env) => handleSelectEnv(env)} />
      ) : (
        <EnvironmentViewer
          environment={selectedEnvironment}
          onBackToHub={() => onSelectEnvironment(null)}
          onSwitchEnvironment={(env) => handleSelectEnv(env)}
          onOpenAIAssistant={onOpenAIAssistant}
        />
      )}
    </div>
  );
};
