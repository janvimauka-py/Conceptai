import React, { useState } from 'react';
import { TwinEnvironmentId, CustomWorldSpec } from '../types/digitalTwin';
import { DigitalTwinHub } from '../components/digitalTwin/DigitalTwinHub';
import { EnvironmentViewer } from '../components/digitalTwin/EnvironmentViewer';

export const DigitalTwinLabPage: React.FC = () => {
  const [selectedEnv, setSelectedEnv] = useState<TwinEnvironmentId | null>(null);

  const handleLaunchCustomWorld = (world: CustomWorldSpec) => {
    // Map theme to closest base environment
    const t = world.theme.toLowerCase();
    if (t.includes('hospital')) setSelectedEnv('hospital_facility');
    else if (t.includes('energy') || t.includes('microgrid')) setSelectedEnv('renewable_energy');
    else if (t.includes('campus') || t.includes('university')) setSelectedEnv('smart_university');
    else if (t.includes('space') || t.includes('lunar') || t.includes('orbit')) setSelectedEnv('space_mission');
    else if (t.includes('warehouse') || t.includes('logistics')) setSelectedEnv('smart_factory');
    else setSelectedEnv('smart_city');
  };

  return (
    <div>
      {selectedEnv === null ? (
        <DigitalTwinHub
          onSelectEnvironment={(env) => setSelectedEnv(env)}
          onLaunchCustomWorld={handleLaunchCustomWorld}
        />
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
