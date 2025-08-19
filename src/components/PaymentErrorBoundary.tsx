'use client';

/**
 * Payment-specific Error Boundary Component
 * Handles payment processing errors with retry mechanisms
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  onRetryPayment?: () => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  retryCount: number;
  isRetrying: boolean;
}

export class PaymentErrorBoundary extends Component<Props, State> {
  private maxRetries = 2;
  private retryTimeout?: NodeJS.Timeout;

  constructor(props: Props) {
    super(props);
    this.state = { 
      hasError: false, 
      retryCount: 0,
      isRetrying: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('PaymentErrorBoundary caught an error:', error, errorInfo);
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Log payment-specific error context
    this.logPaymentError(error, errorInfo);
  }

  componentWillUnmount() {
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
    }
  }

  private logPaymentError = (error: Error, errorInfo: ErrorInfo) => {
    try {
      const errorLog = {
        error: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        paymentContext: 'payment_processing',
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        retryCount: this.state.retryCount,
      };

      console.error('Payment error context:', errorLog);

      // In production, send to error monitoring service
      if (process.env.NODE_ENV === 'production') {
        // Example: Send to monitoring service with payment context
        // paymentMonitoringService.capturePaymentError(error, errorLog);
      }
    } catch (loggingError) {
      console.error('Failed to log payment error context:', loggingError);
    }
  };

  handleRetry = () => {
    if (this.state.retryCount < this.maxRetries) {
      this.setState({ isRetrying: true });
      
      // Add delay before retry to avoid rapid successive failures
      this.retryTimeout = setTimeout(() => {
        this.setState(prevState => ({
          hasError: false,
          error: undefined,
          retryCount: prevState.retryCount + 1,
          isRetrying: false,
        }));

        // Call custom retry handler if provided
        if (this.props.onRetryPayment) {
          this.props.onRetryPayment();
        }
      }, 2000);
    }
  };

  handleContactSupport = () => {
    // Create support email with error context
    const subject = encodeURIComponent('Zahlungsfehler - WingClaim');
    const body = encodeURIComponent(
      `Hallo,\n\nein Fehler ist bei der Zahlung aufgetreten.\n\n` +
      `Fehlerdetails:\n${this.state.error?.message || 'Unbekannter Fehler'}\n\n` +
      `Zeitpunkt: ${new Date().toLocaleString('de-DE')}\n` +
      `Versuche: ${this.state.retryCount}\n\n` +
      `Bitte helfen Sie mir bei der Lösung dieses Problems.\n\n` +
      `Vielen Dank`
    );
    
    window.location.href = `mailto:support@wingclaim.com?subject=${subject}&body=${body}`;
  };

  render() {
    if (this.state.hasError) {
      const canRetry = this.state.retryCount < this.maxRetries && !this.state.isRetrying;
      const hasReachedMaxRetries = this.state.retryCount >= this.maxRetries;

      return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-6">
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
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
              </div>
              
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Zahlungsfehler
              </h2>
              
              <p className="text-gray-600 mb-4">
                {hasReachedMaxRetries 
                  ? 'Die Zahlung konnte nach mehreren Versuchen nicht verarbeitet werden. Bitte kontaktieren Sie den Support.'
                  : 'Ein Fehler ist bei der Zahlungsverarbeitung aufgetreten. Bitte versuchen Sie es erneut.'
                }
              </p>

              {this.state.retryCount > 0 && (
                <p className="text-sm text-gray-500 mb-4">
                  Versuch {this.state.retryCount} von {this.maxRetries}
                </p>
              )}

              {this.state.isRetrying && (
                <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
                  <p className="text-blue-600 text-sm">
                    Zahlung wird erneut versucht...
                  </p>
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
                {canRetry && (
                  <button
                    onClick={this.handleRetry}
                    disabled={this.state.isRetrying}
                    className="bg-brand-navy text-white px-4 py-2 rounded-md hover:bg-opacity-90 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-navy focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {this.state.isRetrying ? 'Wird wiederholt...' : 'Zahlung erneut versuchen'}
                  </button>
                )}

                <button
                  onClick={this.handleContactSupport}
                  className="bg-brand-yellow text-brand-navy px-4 py-2 rounded-md hover:bg-opacity-90 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:ring-offset-2"
                >
                  Support kontaktieren
                </button>

                <button
                  onClick={() => window.location.reload()}
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Seite neu laden
                </button>

                <button
                  onClick={() => window.history.back()}
                  className="text-gray-600 hover:text-gray-800 transition-colors text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 rounded px-2 py-1"
                >
                  Zurück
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