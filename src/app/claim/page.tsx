'use client';

import { WizardProvider } from '@/contexts/WizardContext';
import { WizardContainer } from '@/components/wizard/WizardContainer';

export default function ClaimPage() {
  return (
    <WizardProvider>
      <WizardContainer />
    </WizardProvider>
  );
}