'use client';

/**
 * Offline-specific Error Boundary Component
 * Handles errors that occur during offline scenarios
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

interface Props {
  children: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  isOfflineError: boolean;
}

// HOC to inject online status
function withOnlineStatus<P extends object>(
  WrappedComponent: React.ComponentType<P & { isOnline: boolean }>
) {
  return function WithOnlineStatusComponent(props: P) {
    const { isOnline } = useOnlineStatus();
    return <WrappedComponent {...props} isOnline={isOnline} />;
  };
}

class OfflineErrorBoundaryBase extends Component<Props & { isOnline: boolean }, State> {
  constructor(props: Props & { isOnline: boolean }) {
    super(props);
    this.state = { 
      hasError: false,
      isOfflineError: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Check if error is related to network/offline issues
    const isOfflineError = 
      error.message.includes('fetch') ||
      error.message.includes('network') ||
      error.message.includes('offline') ||
      error.name === 'TypeError' && error.message.includes('Failed to fetch');

    return {
      hasError: true,
      error,
      isOfflineError,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('OfflineErrorBoundary caught an error:', error, errorInfo);
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Log offline-specific error context
    this.logOfflineError(error, errorInfo);
  }

  private logOfflineError = (error: Error, errorInfo: ErrorInfo) => {
    try {
      const errorLog = {
        error: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        isOnline: this.props.isOnline,
        isOfflineError: this.state.isOfflineError,
        connectionType: (navigator as any).connection?.effectiveType || 'unknown',
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
      };

      console.error('Offline error context:', errorLog);

      // Store error for later sync when online
      if (!this.props.isOnline) {
        try {
          const offlineErrors = JSON.parse(localStorage.getItem('wingclaim_offline_errors') || '[]');
          offlineErrors.push(errorLog);
          localStorage.setItem('wingclaim_offline_errors', JSON.stringify(offlineErrors));
        } catch (storageError) {
          console.error('Failed to store offline error:', storageError);
        }
      }
    } catch (loggingError) {
      console.error('Failed to log offline error context:', loggingError);
    }
  };

  handleRetry = () => {
    this.setState({ 
      hasError: false, 
      error: undefined, 
      isOfflineError: false 
    });
  };

  handleOfflineMode = () => {
    // Redirect to offline-capable page or show offline instructions
    window.location.href = '/claim?offline=true';
  };

  render() {
    if (this.state.hasError) {
      const { isOnline } = this.props;
      const { isOfflineError } = this.state;

      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-orange-100 mb-4">
                <svg
                  className="h-6 w-6 text-orange-600"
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
                {isOfflineError && !isOnline 
                  ? 'Verbindungsfehler' 
                  : 'Netzwerkfehler'
                }
              </h2>
              
              <p className="text-gray-600 mb-4">
                {isOfflineError && !isOnline ? (
                  'Sie sind offline. Einige Funktionen sind nicht verfügbar, aber Sie können den Entschädigungsassistenten weiterhin nutzen.'
                ) : isOfflineError ? (
                  'Ein Netzwerkfehler ist aufgetreten. Bitte überprüfen Sie Ihre Internetverbindung.'
                ) : (
                  'Ein unerwarteter Fehler ist aufgetreten.'
                )}
              </p>

              {!isOnline && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4">
                  <div className="flex items-center">
                    <svg
                      className="h-5 w-5 text-yellow-400 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                      />
                    </svg>
                    <p className="text-yellow-700 text-sm">
                      Offline-Modus aktiv
                    </p>
                  </div>
                </div>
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
                {isOnline && (
                  <button
                    onClick={this.handleRetry}
                    className="bg-brand-navy text-white px-4 py-2 rounded-md hover:bg-opacity-90 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-navy focus:ring-offset-2"
                  >
                    Erneut versuchen
                  </button>
                )}

                {isOfflineError && !isOnline && (
                  <button
                    onClick={this.handleOfflineMode}
                    className="bg-brand-yellow text-brand-navy px-4 py-2 rounded-md hover:bg-opacity-90 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:ring-offset-2"
                  >
                    Im Offline-Modus fortfahren
                  </button>
                )}

                <button
                  onClick={() => window.location.reload()}
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Seite neu laden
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

export const OfflineErrorBoundary = withOnlineStatus(OfflineErrorBoundaryBase);