import React, { useState } from 'react';
import { DIGITAL_ARREST_DEMO_FIXTURE } from '../features/demo/fixtures';
import { EvidenceWorkspace } from '../features/workspace/components/EvidenceWorkspace';

export const DemoPage: React.FC = () => {
  const [fixtureKey, setFixtureKey] = useState(0);

  const handleResetCase = () => {
    setFixtureKey((prev) => prev + 1);
  };

  return (
    <div key={fixtureKey}>
      <EvidenceWorkspace fixture={DIGITAL_ARREST_DEMO_FIXTURE} onResetCase={handleResetCase} />
    </div>
  );
};
