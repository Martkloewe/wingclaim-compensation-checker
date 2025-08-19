'use client';

import { useEffect } from 'react';
import { FeedbackService } from '../services/feedbackService';

export const EmailJSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    // Initialize EmailJS when the app loads
    FeedbackService.initializeEmailJS();
  }, []);

  return <>{children}</>;
};