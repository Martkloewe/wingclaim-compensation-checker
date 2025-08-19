/**
 * Error Handler Service
 * Provides centralized error handling with retry mechanisms and user-friendly messages
 */

export interface ErrorContext {
  component?: string;
  action?: string;
  step?: number;
  userId?: string;
  timestamp?: string;
  userAgent?: string;
  url?: string;
  additionalData?: Record<string, any>;
}

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  retryCondition?: (error: Error) => boolean;
}

export interface ErrorHandlerOptions {
  showUserMessage?: boolean;
  logToConsole?: boolean;
  logToService?: boolean;
  context?: ErrorContext;
  retryConfig?: RetryConfig;
}

export class ErrorHandler {
  private static instance: ErrorHandler;
  private errorQueue: Array<{ error: Error; context: ErrorContext; timestamp: number }> = [];
  private isOnline = navigator.onLine;

  private constructor() {
    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.syncOfflineErrors();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  /**
   * Handle an error with optional retry mechanism
   */
  async handleError(
    error: Error, 
    options: ErrorHandlerOptions = {}
  ): Promise<void> {
    const {
      showUserMessage = true,
      logToConsole = true,
      logToService = true,
      context = {},
      retryConfig
    } = options;

    // Enhance context with default information
    const enhancedContext: ErrorContext = {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      ...context,
    };

    // Log to console if enabled
    if (logToConsole) {
      console.error('ErrorHandler:', error, enhancedContext);
    }

    // Queue error for offline sync if needed
    if (!this.isOnline && logToService) {
      this.errorQueue.push({
        error,
        context: enhancedContext,
        timestamp: Date.now(),
      });
      this.saveErrorsToStorage();
    }

    // Log to service if online and enabled
    if (this.isOnline && logToService) {
      await this.logToService(error, enhancedContext);
    }

    // Show user message if enabled
    if (showUserMessage) {
      this.showUserFriendlyMessage(error, enhancedContext);
    }
  }

  /**
   * Retry a function with exponential backoff
   */
  async retryWithBackoff<T>(
    fn: () => Promise<T>,
    config: RetryConfig = {
      maxRetries: 3,
      baseDelay: 1000,
      maxDelay: 10000,
      backoffMultiplier: 2,
    }
  ): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error;
        
        // Check if we should retry this error
        if (config.retryCondition && !config.retryCondition(lastError)) {
          throw lastError;
        }
        
        // Don't delay on the last attempt
        if (attempt === config.maxRetries) {
          break;
        }
        
        // Calculate delay with exponential backoff
        const delay = Math.min(
          config.baseDelay * Math.pow(config.backoffMultiplier, attempt),
          config.maxDelay
        );
        
        console.warn(`Retry attempt ${attempt + 1}/${config.maxRetries} after ${delay}ms:`, lastError.message);
        
        await this.delay(delay);
      }
    }
    
    throw lastError;
  }

  /**
   * Get user-friendly error message based on error type
   */
  getUserFriendlyMessage(error: Error, context?: ErrorContext): string {
    // Network errors
    if (this.isNetworkError(error)) {
      if (!this.isOnline) {
        return 'Sie sind offline. Bitte überprüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.';
      }
      return 'Verbindungsfehler. Bitte überprüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.';
    }

    // Payment errors
    if (this.isPaymentError(error)) {
      return 'Zahlungsfehler. Bitte überprüfen Sie Ihre Zahlungsdaten und versuchen Sie es erneut.';
    }

    // Validation errors
    if (this.isValidationError(error)) {
      return 'Eingabefehler. Bitte überprüfen Sie Ihre Eingaben und versuchen Sie es erneut.';
    }

    // PDF generation errors
    if (this.isPDFError(error)) {
      return 'PDF-Generierung fehlgeschlagen. Bitte versuchen Sie es erneut oder kontaktieren Sie den Support.';
    }

    // Database errors
    if (this.isDatabaseError(error)) {
      return 'Datenfehler. Ihre Eingaben konnten nicht gespeichert werden. Bitte versuchen Sie es erneut.';
    }

    // Generic error based on context
    if (context?.component === 'wizard') {
      return 'Ein Fehler ist im Entschädigungsassistenten aufgetreten. Ihre Daten wurden möglicherweise gespeichert.';
    }

    // Default message
    return 'Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie es erneut oder kontaktieren Sie den Support.';
  }

  /**
   * Check if error should be retried automatically
   */
  shouldRetry(error: Error): boolean {
    // Retry network errors
    if (this.isNetworkError(error)) {
      return true;
    }

    // Retry temporary server errors
    if (error.message.includes('500') || error.message.includes('502') || error.message.includes('503')) {
      return true;
    }

    // Don't retry validation errors
    if (this.isValidationError(error)) {
      return false;
    }

    // Don't retry payment errors (user needs to fix payment method)
    if (this.isPaymentError(error)) {
      return false;
    }

    // Default: don't retry
    return false;
  }

  /**
   * Recover form data after error
   */
  recoverFormData(formId: string): any {
    try {
      const savedData = localStorage.getItem(`form_backup_${formId}`);
      return savedData ? JSON.parse(savedData) : null;
    } catch (error) {
      console.warn('Failed to recover form data:', error);
      return null;
    }
  }

  /**
   * Save form data for recovery
   */
  saveFormData(formId: string, data: any): void {
    try {
      localStorage.setItem(`form_backup_${formId}`, JSON.stringify({
        data,
        timestamp: Date.now(),
      }));
    } catch (error) {
      console.warn('Failed to save form data:', error);
    }
  }

  /**
   * Clear form backup data
   */
  clearFormData(formId: string): void {
    try {
      localStorage.removeItem(`form_backup_${formId}`);
    } catch (error) {
      console.warn('Failed to clear form data:', error);
    }
  }

  // Private methods

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private isNetworkError(error: Error): boolean {
    return (
      error.message.includes('fetch') ||
      error.message.includes('network') ||
      error.message.includes('offline') ||
      error.name === 'TypeError' && error.message.includes('Failed to fetch') ||
      error.message.includes('ERR_NETWORK') ||
      error.message.includes('ERR_INTERNET_DISCONNECTED')
    );
  }

  private isPaymentError(error: Error): boolean {
    return (
      error.message.includes('payment') ||
      error.message.includes('stripe') ||
      error.message.includes('paypal') ||
      error.message.includes('card') ||
      error.message.includes('billing')
    );
  }

  private isValidationError(error: Error): boolean {
    return (
      error.message.includes('validation') ||
      error.message.includes('required') ||
      error.message.includes('invalid') ||
      error.name === 'ValidationError'
    );
  }

  private isPDFError(error: Error): boolean {
    return (
      error.message.includes('pdf') ||
      error.message.includes('PDF') ||
      error.message.includes('document generation')
    );
  }

  private isDatabaseError(error: Error): boolean {
    return (
      error.message.includes('database') ||
      error.message.includes('IndexedDB') ||
      error.message.includes('storage') ||
      error.message.includes('quota')
    );
  }

  private showUserFriendlyMessage(error: Error, context: ErrorContext): void {
    const message = this.getUserFriendlyMessage(error, context);
    
    // In a real app, you might want to show this in a toast or modal
    // For now, we'll just log it
    console.info('User message:', message);
    
    // You could dispatch an event or call a notification service here
    window.dispatchEvent(new CustomEvent('error-message', {
      detail: { message, error, context }
    }));
  }

  private async logToService(error: Error, context: ErrorContext): Promise<void> {
    try {
      // In production, send to error monitoring service
      if (process.env.NODE_ENV === 'production') {
        // Example: Send to monitoring service
        // await errorMonitoringService.captureException(error, context);
      }
    } catch (loggingError) {
      console.error('Failed to log error to service:', loggingError);
    }
  }

  private saveErrorsToStorage(): void {
    try {
      localStorage.setItem('wingclaim_error_queue', JSON.stringify(this.errorQueue));
    } catch (error) {
      console.warn('Failed to save errors to storage:', error);
    }
  }

  private loadErrorsFromStorage(): void {
    try {
      const savedErrors = localStorage.getItem('wingclaim_error_queue');
      if (savedErrors) {
        this.errorQueue = JSON.parse(savedErrors);
      }
    } catch (error) {
      console.warn('Failed to load errors from storage:', error);
      this.errorQueue = [];
    }
  }

  private async syncOfflineErrors(): Promise<void> {
    if (this.errorQueue.length === 0) {
      return;
    }

    console.info(`Syncing ${this.errorQueue.length} offline errors...`);

    const errorsToSync = [...this.errorQueue];
    this.errorQueue = [];

    for (const { error, context } of errorsToSync) {
      try {
        await this.logToService(error, context);
      } catch (syncError) {
        console.error('Failed to sync error:', syncError);
        // Re-queue failed sync attempts
        this.errorQueue.push({ error, context, timestamp: Date.now() });
      }
    }

    this.saveErrorsToStorage();
  }
}

// Export singleton instance
export const errorHandler = ErrorHandler.getInstance();