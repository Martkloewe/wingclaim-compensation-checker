/**
 * Error Toast Component
 * Global toast notifications for errors with auto-dismiss
 */

import React, { useState, useEffect } from 'react';
import { ErrorMessage, ErrorMessageProps } from './ErrorMessage';

export interface ErrorToastProps extends Omit<ErrorMessageProps, 'onDismiss'> {
  isVisible: boolean;
  onDismiss: () => void;
  autoHideDuration?: number;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
}

export const ErrorToast: React.FC<ErrorToastProps> = ({
  isVisible,
  onDismiss,
  autoHideDuration = 5000,
  position = 'top-right',
  ...errorMessageProps
}) => {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setIsAnimating(true);
      
      if (autoHideDuration > 0) {
        const timer = setTimeout(() => {
          handleDismiss();
        }, autoHideDuration);

        return () => clearTimeout(timer);
      }
    }
  }, [isVisible, autoHideDuration]);

  const handleDismiss = () => {
    setIsAnimating(false);
    setTimeout(() => {
      onDismiss();
    }, 300); // Wait for animation to complete
  };

  const getPositionStyles = () => {
    const baseStyles = 'fixed z-50 max-w-sm w-full';
    
    switch (position) {
      case 'top-left':
        return `${baseStyles} top-4 left-4`;
      case 'top-center':
        return `${baseStyles} top-4 left-1/2 transform -translate-x-1/2`;
      case 'top-right':
        return `${baseStyles} top-4 right-4`;
      case 'bottom-left':
        return `${baseStyles} bottom-4 left-4`;
      case 'bottom-center':
        return `${baseStyles} bottom-4 left-1/2 transform -translate-x-1/2`;
      case 'bottom-right':
        return `${baseStyles} bottom-4 right-4`;
      default:
        return `${baseStyles} top-4 right-4`;
    }
  };

  const getAnimationStyles = () => {
    const isTopPosition = position.includes('top');
    const translateDirection = isTopPosition ? '-translate-y-2' : 'translate-y-2';
    
    return isAnimating
      ? 'opacity-100 transform translate-y-0'
      : `opacity-0 transform ${translateDirection}`;
  };

  if (!isVisible && !isAnimating) {
    return null;
  }

  return (
    <div
      className={`${getPositionStyles()} transition-all duration-300 ease-in-out ${getAnimationStyles()}`}
      role="alert"
      aria-live="assertive"
    >
      <div className="shadow-lg">
        <ErrorMessage
          {...errorMessageProps}
          onDismiss={handleDismiss}
          showDismiss={true}
        />
      </div>
    </div>
  );
};

// Hook for managing error toasts
export interface UseErrorToastOptions {
  autoHideDuration?: number;
  position?: ErrorToastProps['position'];
}

export function useErrorToast(options: UseErrorToastOptions = {}) {
  const [toasts, setToasts] = useState<Array<{
    id: string;
    message: string;
    type: ErrorMessageProps['type'];
    onRetry?: () => void;
  }>>([]);

  const showError = (
    message: string, 
    type: ErrorMessageProps['type'] = 'error',
    onRetry?: () => void
  ) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type, onRetry }]);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const dismissAll = () => {
    setToasts([]);
  };

  const ToastContainer = () => (
    <>
      {toasts.map(toast => (
        <ErrorToast
          key={toast.id}
          isVisible={true}
          message={toast.message}
          type={toast.type}
          onRetry={toast.onRetry}
          onDismiss={() => dismissToast(toast.id)}
          {...options}
        />
      ))}
    </>
  );

  return {
    showError,
    dismissAll,
    ToastContainer,
    toastCount: toasts.length,
  };
}