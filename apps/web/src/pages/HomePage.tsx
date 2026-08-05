import React from 'react';
import { HeroSection } from '../features/landing/components/HeroSection';
import { EvidenceStorySection } from '../features/landing/components/EvidenceStorySection';
import { HowItWorksSection } from '../features/landing/components/HowItWorksSection';
import { TrustPrinciplesSection } from '../features/landing/components/TrustPrinciplesSection';

export const HomePage: React.FC = () => {
  return (
    <div className="flex flex-col w-full">
      <HeroSection />
      <EvidenceStorySection />
      <HowItWorksSection />
      <TrustPrinciplesSection />
    </div>
  );
};
