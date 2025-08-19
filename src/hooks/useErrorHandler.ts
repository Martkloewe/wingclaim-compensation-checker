/**
 * Error Handler Hook
 * Provides error handling functionality with retry mechanisms and user feedback
 */

import { useCallback, useState, useEffect } from 'react';
import { errorHandler, ErrorContext, RetryConfig } from '@/services/errorHandler';

export interface UseErrorHandlerOptions {
  showUserMessage?: boolean;
  logToConsole?: boolean;
  logToService?: boolean;
  defaultContext?: ErrorContext;
}

export interface ErrorState {
  error: Error | null;
  isRetrying: boolean;
  retryCount: number;
  userMessage: string | null;
}

export function useErrorHandler(options: UseErrorHandlerOptions = {}) {
  const [errorState, setErrorState] = useState<ErrorState>({
    error: null,
    isRetrying: false,
    retryCount: 0,
    userMessage: null,
  });

  const handleError = useCallback(async (
    error: Error,
    context?: ErrorContext
  ) => {
    const enhancedContext = {
      ...options.defaultContext,
      ...context,
    };

    // Update error state
    setErrorState(prev => ({
      ...prev,
      error,
      userMessage: errorHandler.getUserFriendlyMessage(error, enhancedContext),
    }));

    // Handle the error
    await errorHandler.handleError(error, {
      ...options,
      context: enhancedContext,
    });
  }, [options]);

  const retryWithBackoff = useCallback(async <T>(
    fn: () => Promise<T>,
    config?: RetryConfig
  ): Promise<T> => {
    setErrorState(prev => ({ ...prev, isRetrying: true, retryCount: 0 }));

    try {
      const result = await errorHandler.retryWithBackoff(fn, {
        ...config,
        retryCondition: (error) => {
          setErrorState(prev => ({ 
            ...prev, 
            retryCount: prev.retryCount + 1,
            error,
            userMessage: errorHandler.getUserFriendlyMessage(error),
          }));
          return config?.retryCondition ? config.retryCondition(error) : errorHandler.shouldRetry(error);
        },
      });

      // Clear error state on success
      setErrorState({
        error: null,
        isRetrying: false,
        retryCount: 0,
        userMessage: null,
      });

      return result;
    } catch (error) {
      setErrorState(prev => ({
        ...prev,
        isRetrying: false,
        error: error as Error,
        userMessage: errorHandler.getUserFriendlyMessage(error as Error),
      }));
      throw error;
    }
  }, []);

  const clearError = useCallback(() => {
    setErrorState({
      error: null,
      isRetrying: false,
      retryCount: 0,
      userMessage: null,
    });
  }, []);

  const retry = useCallback(async <T>(
    fn: () => Promise<T>
  ): Promise<T> => {
    return retryWithBackoff(fn, {
      maxRetries: 2,
      baseDelay: 1000,
      maxDelay: 5000,
      backoffMultiplier: 2,
    });
  }, [retryWithBackoff]);

  return {
    ...errorState,
    handleError,
    retryWithBackoff,
    retry,
    clearError,
  };
}