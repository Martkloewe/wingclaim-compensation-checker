'use client';

/**
 * Wizard-specific Error Boundary Component
 * Handles errors specific to the wizard flow with form data recovery
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { WizardState } from '@/contexts/WizardContext';

interface Props {
  children: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  onRecoverData?: () => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  retryCount: number;
  isRecovering: boolean;
}

export class WizardErrorBoundary extends Component<Props, State> {
  private maxRetries = 3;

  constructor(props: Props) {
    super(props);
    this.state = { 
      hasError: false, 
      retryCount: 0,
      isRecovering: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('WizardErrorBoundary caught an error:', error, errorInfo);
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Log wizard-specific error context
    this.logWizardError(error, errorInfo);
  }

  private logWizardError = (error: Error, errorInfo: ErrorInfo) => {
    try {
      // Get wizard state from localStorage for context
      const savedState = localStorage.getItem('wingclaim_wizard_state');
      const wizardContext = savedState ? JSON.parse(savedState) : null;

      const errorLog = {
        error: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        wizardStep: wizardContext?.currentStep || 'unknown',
        flightData: wizardContext?.flightData || {},
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
      };

      console.error('Wizard error context:', errorLog);

      // In production, send to error monitoring service
      if (process.env.NODE_ENV === 'production') {
        // Example: Send to monitoring service
        // errorMonitoringService.captureException(error, errorLog);
      }
    } catch (loggingError) {
      console.error('Failed to log wizard error context:', loggingError);
    }
  };

  handleRetry = () => {
    if (this.state.retryCount < this.maxRetries) {
      this.setState(prevState => ({
        hasError: false,
        error: undefined,
        retryCount: prevState.retryCount + 1,
      }));
    }
  };

  handleRecoverData = async () => {
    this.setState({ isRecovering: true });
    
    try {
      // Attempt to recover wizard data
      if (this.props.onRecoverData) {
        this.props.onRecoverData();
      }
      
      // Reset error state after successful recovery
      setTimeout(() => {
        this.setState({
          hasError: false,
          error: undefined,
          isRecovering: false,
          retryCount: 0,
        });
      }, 1000);
    } catch (recoveryError) {
      console.error('Data recovery failed:', recoveryError);
      this.setState({ isRecovering: false });
    }
  };

  handleResetWizard = () => {
    try {
      // Clear wizard state
      localStorage.removeItem('wingclaim_wizard_state');
      
      // Redirect to step 1
      window.location.href = '/claim';
    } catch (resetError) {
      console.error('Failed to reset wizard:', resetError);
      // Fallback: reload page
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      const canRetry = this.state.retryCount < this.maxRetries;
      const hasReachedMaxRetries = this.state.retryCount >= this.maxRetries;

      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="max-w-lg w-full bg-white rounded-lg shadow-lg p-6">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg
                  className="h-6 w-6 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Fehler im Entschädigungsassistenten
              </h2>
              
              <p className="text-gray-600 mb-4">
                {hasReachedMaxRetries 
                  ? 'Nach mehreren Versuchen ist ein Fehler aufgetreten. Ihre Daten wurden möglicherweise gespeichert.'
                  : 'Ein Fehler ist im Entschädigungsassistenten aufgetreten. Ihre eingegebenen Daten sind möglicherweise noch verfügbar.'
                }
              </p>

              {this.state.retryCount > 0 && (
                <p className="text-sm text-gray-500 mb-4">
                  Versuch {this.state.retryCount} von {this.maxRetries}
                </p>
              )}

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="text-left mb-4 p-3 bg-gray-100 rounded text-sm">
                  <summary className="cursor-pointer font-medium text-gray-700 mb-2">
                    Fehlerdetails (nur in Entwicklung sichtbar)
                  </summary>
                  <pre className="whitespace-pre-wrap text-xs text-red-600">
                    {this.state.error.message}
                    {'\n\n'}
                    {this.state.error.stack}
                  </pre>
                </details>
              )}

              <div className="flex flex-col gap-3">
                {canRetry && (
                  <button
                    onClick={this.handleRetry}
                    className="bg-brand-navy text-white px-4 py-2 rounded-md hover:bg-opacity-90 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-navy focus:ring-offset-2"
                  >
                    Erneut versuchen
                  </button>
                )}

                <button
                  onClick={this.handleRecoverData}
                  disabled={this.state.isRecovering}
                  className="bg-brand-yellow text-brand-navy px-4 py-2 rounded-md hover:bg-opacity-90 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {this.state.isRecovering ? 'Daten werden wiederhergestellt...' : 'Daten wiederherstellen'}
                </button>

                <button
                  onClick={this.handleResetWizard}
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Assistenten zurücksetzen
                </button>

                <button
                  onClick={() => window.location.href = '/'}
                  className="text-gray-600 hover:text-gray-800 transition-colors text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 rounded px-2 py-1"
                >
                  Zur Startseite
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}