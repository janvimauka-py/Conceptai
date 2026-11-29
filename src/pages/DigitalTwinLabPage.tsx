import React, { useState } from 'react';
import { TwinEnvironmentId, CustomWorldSpec } from '../types/digitalTwin';
import { DigitalTwinHub } from '../components/digitalTwin/DigitalTwinHub';
import { EnvironmentViewer } from '../components/digitalTwin/EnvironmentViewer';

interface DigitalTwinLabPageProps {
  initialEnvironment?: TwinEnvironmentId | null;
  onClearInitialEnvironment?: () => void;
}

export const DigitalTwinLabPage: React.FC<DigitalTwinLabPageProps> = ({
  initialEnvironment,
  onClearInitialEnvironment,
}) => {
  const [overrideEnv, setOverrideEnv] = useState<TwinEnvironmentId | null>(null);

  // Directly derive active environment
  const selectedEnv = overrideEnv ?? initialEnvironment ?? null;

  const handleLaunchCustomWorld = (world: CustomWorldSpec) => {
    // Map theme to closest base environment
    const t = world.theme.toLowerCase();
    if (t.includes('hospital')) setOverrideEnv('hospital_facility');
    else if (t.includes('energy') || t.includes('microgrid')) setOverrideEnv('renewable_energy');
    else if (t.includes('campus') || t.includes('university')) setOverrideEnv('smart_university');
    else if (t.includes('space') || t.includes('lunar') || t.includes('orbit')) setOverrideEnv('space_mission');
    else if (t.includes('warehouse') || t.includes('logistics')) setOverrideEnv('smart_factory');
    else setOverrideEnv('smart_city');
  };

  const handleBackToHub = () => {
    setOverrideEnv(null);
    if (onClearInitialEnvironment) onClearInitialEnvironment();
  };

  return (
    <div>
      {selectedEnv === null ? (
        <DigitalTwinHub
          onSelectEnvironment={(env) => setOverrideEnv(env)}
          onLaunchCustomWorld={handleLaunchCustomWorld}
        />
      ) : (
        <EnvironmentViewer
          environment={selectedEnv}
          onBackToHub={handleBackToHub}
          onSwitchEnvironment={(env) => setOverrideEnv(env)}
        />
      )}
    </div>
  );
};
