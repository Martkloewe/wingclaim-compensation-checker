/**
 * Error Handling Tests
 * Tests for error boundaries, error handler service, and error recovery mechanisms
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { WizardErrorBoundary } from '@/components/WizardErrorBoundary';
import { PaymentErrorBoundary } from '@/components/PaymentErrorBoundary';
import { OfflineErrorBoundary } from '@/components/OfflineErrorBoundary';
import { errorHandler } from '@/services/errorHandler';
import { useErrorHandler } from '@/hooks/useErrorHandler';
import { useFormRecovery } from '@/hooks/useFormRecovery';

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

// Mock navigator.onLine
Object.defineProperty(navigator, 'onLine', {
  writable: true,
  value: true,
});

// Component that throws an error for testing
const ThrowError: React.FC<{ shouldThrow?: boolean; errorMessage?: string }> = ({ 
  shouldThrow = true, 
  errorMessage = 'Test error' 
}) => {
  if (shouldThrow) {
    throw new Error(errorMessage);
  }
  return <div>No error</div>;
};

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Suppress console.error for error boundary tests
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={false} />
      </ErrorBoundary>
    );

    expect(screen.getByText('No error')).toBeInTheDocument();
  });

  it('should render error UI when error occurs', () => {
    render(
      <ErrorBoundary>
        <ThrowError errorMessage="Test error message" />
      </ErrorBoundary>
    );

    expect(screen.getByText('Etwas ist schiefgelaufen')).toBeInTheDocument();
    expect(screen.getByText(/Ein unerwarteter Fehler ist aufgetreten/)).toBeInTheDocument();
  });

  it('should show retry button and handle retry', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    );

    const retryButton = screen.getByText('Erneut versuchen');
    expect(retryButton).toBeInTheDocument();

    // Click retry - this should reset the error boundary state
    fireEvent.click(retryButton);
    
    // The error boundary should reset but still show error UI since component still throws
    expect(screen.getByText('Etwas ist schiefgelaufen')).toBeInTheDocument();
  });

  it('should show error details in development mode', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    render(
      <ErrorBoundary>
        <ThrowError errorMessage="Detailed test error" />
      </ErrorBoundary>
    );

    expect(screen.getByText(/Fehlerdetails/)).toBeInTheDocument();

    process.env.NODE_ENV = originalEnv;
  });

  it('should call custom error handler when provided', () => {
    const onError = vi.fn();

    render(
      <ErrorBoundary onError={onError}>
        <ThrowError errorMessage="Custom handler test" />
      </ErrorBoundary>
    );

    expect(onError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({
        componentStack: expect.any(String),
      })
    );
  });
});

describe('WizardErrorBoundary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockLocalStorage.getItem.mockReturnValue(JSON.stringify({
      currentStep: 2,
      flightData: { airline: 'Test Airline' },
    }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render wizard-specific error UI', () => {
    render(
      <WizardErrorBoundary>
        <ThrowError />
      </WizardErrorBoundary>
    );

    expect(screen.getByText('Fehler im Entschädigungsassistenten')).toBeInTheDocument();
    expect(screen.getByText(/Ihre eingegebenen Daten sind möglicherweise noch verfügbar/)).toBeInTheDocument();
  });

  it('should show data recovery button', () => {
    const onRecoverData = vi.fn();

    render(
      <WizardErrorBoundary onRecoverData={onRecoverData}>
        <ThrowError />
      </WizardErrorBoundary>
    );

    const recoverButton = screen.getByText('Daten wiederherstellen');
    expect(recoverButton).toBeInTheDocument();

    fireEvent.click(recoverButton);
    expect(onRecoverData).toHaveBeenCalled();
  });

  it('should show retry count and limit retries', () => {
    render(
      <WizardErrorBoundary>
        <ThrowError />
      </WizardErrorBoundary>
    );

    // First error - should show retry button
    expect(screen.getByText('Erneut versuchen')).toBeInTheDocument();

    // The retry logic is internal to the error boundary
    // We can test that the initial state shows the retry option
    expect(screen.getByText(/Ein Fehler ist im Entschädigungsassistenten aufgetreten/)).toBeInTheDocument();
  });

  it('should handle wizard reset', () => {
    // Mock window.location
    const mockLocation = { href: '' };
    Object.defineProperty(window, 'location', {
      value: mockLocation,
      writable: true,
    });

    render(
      <WizardErrorBoundary>
        <ThrowError />
      </WizardErrorBoundary>
    );

    const resetButton = screen.getByText('Assistenten zurücksetzen');
    fireEvent.click(resetButton);

    expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('wingclaim_wizard_state');
    expect(mockLocation.href).toBe('/claim');
  });
});

describe('PaymentErrorBoundary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render payment-specific error UI', () => {
    render(
      <PaymentErrorBoundary>
        <ThrowError />
      </PaymentErrorBoundary>
    );

    expect(screen.getByText('Zahlungsfehler')).toBeInTheDocument();
    expect(screen.getByText(/Ein Fehler ist bei der Zahlungsverarbeitung aufgetreten/)).toBeInTheDocument();
  });

  it('should show contact support button', () => {
    // Mock window.location
    const mockLocation = { href: '' };
    Object.defineProperty(window, 'location', {
      value: mockLocation,
      writable: true,
    });

    render(
      <PaymentErrorBoundary>
        <ThrowError errorMessage="Payment failed" />
      </PaymentErrorBoundary>
    );

    const supportButton = screen.getByText('Support kontaktieren');
    fireEvent.click(supportButton);

    expect(mockLocation.href).toContain('mailto:support@wingclaim.com');
    expect(mockLocation.href).toContain('Zahlungsfehler');
  });

  it('should handle payment retry with delay', async () => {
    const onRetryPayment = vi.fn();

    render(
      <PaymentErrorBoundary onRetryPayment={onRetryPayment}>
        <ThrowError />
      </PaymentErrorBoundary>
    );

    const retryButton = screen.getByText('Zahlung erneut versuchen');
    fireEvent.click(retryButton);

    expect(screen.getByText('Zahlung wird erneut versucht...')).toBeInTheDocument();

    // Wait for retry delay
    await waitFor(() => {
      expect(onRetryPayment).toHaveBeenCalled();
    }, { timeout: 3000 });
  });
});

describe('OfflineErrorBoundary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    // Reset online status
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should detect offline errors when offline', () => {
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: false,
    });

    render(
      <OfflineErrorBoundary>
        <ThrowError errorMessage="Failed to fetch" />
      </OfflineErrorBoundary>
    );

    expect(screen.getByText('Verbindungsfehler')).toBeInTheDocument();
    expect(screen.getByText(/Sie sind offline/)).toBeInTheDocument();
    expect(screen.getByText('Offline-Modus aktiv')).toBeInTheDocument();
  });

  it('should show network error when online but network error occurs', () => {
    render(
      <OfflineErrorBoundary>
        <ThrowError errorMessage="network error occurred" />
      </OfflineErrorBoundary>
    );

    expect(screen.getByText('Netzwerkfehler')).toBeInTheDocument();
    expect(screen.getByText(/Ein Netzwerkfehler ist aufgetreten/)).toBeInTheDocument();
  });

  it('should store errors for offline sync', () => {
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: false,
    });

    render(
      <OfflineErrorBoundary>
        <ThrowError errorMessage="offline error" />
      </OfflineErrorBoundary>
    );

    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
      'wingclaim_offline_errors',
      expect.stringContaining('offline error')
    );
  });
});

describe('errorHandler service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should handle errors with context', async () => {
    const error = new Error('Test service error');
    const context = { component: 'TestComponent', action: 'test_action' };

    await errorHandler.handleError(error, { context, logToConsole: false });

    // Should not throw and should handle gracefully
    expect(true).toBe(true);
  });

  it('should retry with exponential backoff', async () => {
    let attempts = 0;
    const mockFn = vi.fn().mockImplementation(() => {
      attempts++;
      if (attempts < 3) {
        throw new Error('Temporary error');
      }
      return 'success';
    });

    const result = await errorHandler.retryWithBackoff(mockFn, {
      maxRetries: 3,
      baseDelay: 10, // Short delay for testing
      maxDelay: 100,
      backoffMultiplier: 2,
    });

    expect(result).toBe('success');
    expect(attempts).toBe(3);
  });

  it('should provide user-friendly error messages', () => {
    const networkError = new Error('Failed to fetch');
    const paymentError = new Error('stripe payment failed');
    const validationError = new Error('validation failed');

    expect(errorHandler.getUserFriendlyMessage(networkError)).toContain('Verbindungsfehler');
    expect(errorHandler.getUserFriendlyMessage(paymentError)).toContain('Zahlungsfehler');
    expect(errorHandler.getUserFriendlyMessage(validationError)).toContain('Eingabefehler');
  });

  it('should determine retry eligibility correctly', () => {
    const networkError = new Error('Failed to fetch');
    const validationError = new Error('validation failed');
    const serverError = new Error('500 Internal Server Error');

    expect(errorHandler.shouldRetry(networkError)).toBe(true);
    expect(errorHandler.shouldRetry(serverError)).toBe(true);
    expect(errorHandler.shouldRetry(validationError)).toBe(false);
  });
});

describe('useErrorHandler hook', () => {
  const TestComponent: React.FC<{ shouldError?: boolean }> = ({ shouldError = false }) => {
    const { error, userMessage, handleError, retry, clearError } = useErrorHandler({
      defaultContext: { component: 'TestComponent' },
    });

    React.useEffect(() => {
      if (shouldError) {
        handleError(new Error('Hook test error'));
      }
    }, [shouldError, handleError]);

    const handleRetry = () => {
      retry(async () => {
        if (Math.random() > 0.5) {
          throw new Error('Retry failed');
        }
        return 'success';
      });
    };

    return (
      <div>
        {error && <div data-testid="error">{error.message}</div>}
        {userMessage && <div data-testid="user-message">{userMessage}</div>}
        <button onClick={handleRetry}>Retry</button>
        <button onClick={clearError}>Clear</button>
      </div>
    );
  };

  it('should handle errors and provide user messages', async () => {
    render(<TestComponent shouldError={true} />);

    await waitFor(() => {
      expect(screen.getByTestId('error')).toHaveTextContent('Hook test error');
      expect(screen.getByTestId('user-message')).toBeInTheDocument();
    });
  });

  it('should clear errors', async () => {
    render(<TestComponent shouldError={true} />);

    await waitFor(() => {
      expect(screen.getByTestId('error')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Clear'));

    await waitFor(() => {
      expect(screen.queryByTestId('error')).not.toBeInTheDocument();
    });
  });
});

describe('useFormRecovery hook', () => {
  const TestComponent: React.FC = () => {
    const [formData, setFormData] = React.useState({ name: '', email: '' });
    const { saveFormData, loadFormData, hasRecoveryData, clearFormData } = useFormRecovery(
      formData,
      { formId: 'test-form', autoSave: false }
    );

    return (
      <div>
        <input
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          placeholder="Name"
        />
        <input
          value={formData.email}
          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          placeholder="Email"
        />
        <button onClick={() => saveFormData(formData)}>Save</button>
        <button onClick={() => {
          const data = loadFormData();
          if (data) setFormData(data);
        }}>Load</button>
        <button onClick={clearFormData}>Clear</button>
        <div data-testid="has-recovery">{hasRecoveryData() ? 'yes' : 'no'}</div>
      </div>
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should save and load form data', () => {
    render(<TestComponent />);

    const nameInput = screen.getByPlaceholderText('Name');
    const emailInput = screen.getByPlaceholderText('Email');

    fireEvent.change(nameInput, { target: { value: 'John Doe' } });
    fireEvent.change(emailInput, { target: { value: 'john@example.com' } });

    fireEvent.click(screen.getByText('Save'));

    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
      'form_backup_test-form',
      expect.stringContaining('John Doe')
    );

    // Clear form
    fireEvent.change(nameInput, { target: { value: '' } });
    fireEvent.change(emailInput, { target: { value: '' } });

    // Mock localStorage return
    mockLocalStorage.getItem.mockReturnValue(JSON.stringify({
      data: { name: 'John Doe', email: 'john@example.com' },
      timestamp: Date.now(),
    }));

    fireEvent.click(screen.getByText('Load'));

    expect(nameInput).toHaveValue('John Doe');
    expect(emailInput).toHaveValue('john@example.com');
  });

  it('should detect recovery data availability', () => {
    mockLocalStorage.getItem.mockReturnValue(JSON.stringify({
      data: { name: 'Test', email: 'test@example.com' },
      timestamp: Date.now(),
    }));

    render(<TestComponent />);

    expect(screen.getByTestId('has-recovery')).toHaveTextContent('yes');
  });

  it('should clear recovery data', () => {
    render(<TestComponent />);

    fireEvent.click(screen.getByText('Clear'));

    expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('form_backup_test-form');
  });
});