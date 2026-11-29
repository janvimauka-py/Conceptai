import React, { useState } from 'react';
import { TwinEnvironmentId } from '../types/digitalTwin';
import { DigitalTwinHub } from '../components/digitalTwin/DigitalTwinHub';
import { EnvironmentViewer } from '../components/digitalTwin/EnvironmentViewer';

export const DigitalTwinLabPage: React.FC = () => {
  const [selectedEnv, setSelectedEnv] = useState<TwinEnvironmentId | null>(null);

  return (
    <div>
      {selectedEnv === null ? (
        <DigitalTwinHub onSelectEnvironment={(env) => setSelectedEnv(env)} />
      ) : (
        <EnvironmentViewer
          environment={selectedEnv}
          onBackToHub={() => setSelectedEnv(null)}
          onSwitchEnvironment={(env) => setSelectedEnv(env)}
        />
      )}
    </div>
  );
};
