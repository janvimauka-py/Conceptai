import React from 'react';
import { TwinEnvironmentId } from '../types/digitalTwin';
import { DigitalTwinHub } from '../components/digitalTwin/DigitalTwinHub';
import { EnvironmentViewer } from '../components/digitalTwin/EnvironmentViewer';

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
  return (
    <div>
      {selectedEnvironment === null ? (
        <DigitalTwinHub onSelectEnvironment={(env) => onSelectEnvironment(env)} />
      ) : (
        <EnvironmentViewer
          environment={selectedEnvironment}
          onBackToHub={() => onSelectEnvironment(null)}
          onSwitchEnvironment={(env) => onSelectEnvironment(env)}
          onOpenAIAssistant={onOpenAIAssistant}
        />
      )}
    </div>
  );
};
