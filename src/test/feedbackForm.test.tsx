import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FeedbackForm } from '../components/FeedbackForm';
import { FeedbackService } from '../services/feedbackService';

// Mock FeedbackService
vi.mock('../services/feedbackService', () => ({
  FeedbackService: {
    submitFeedback: vi.fn()
  }
}));

describe('FeedbackForm', () => {
  const mockOnClose = vi.fn();
  const mockOnSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render feedback form with all required fields', () => {
    render(
      <FeedbackForm
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    expect(screen.getByRole('heading', { name: 'Feedback senden' })).toBeInTheDocument();
    expect(screen.getByLabelText(/Art des Feedbacks/)).toBeInTheDocument();
    expect(screen.getByLabelText(/E-Mail-Adresse/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Betreff/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Nachricht/)).toBeInTheDocument();
    expect(screen.getByText(/Belohnung/)).toBeInTheDocument();
  });

  it('should pre-fill form when missing airport is provided', () => {
    render(
      <FeedbackForm
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
        missingAirport="Frankfurt"
      />
    );

    const subjectInput = screen.getByDisplayValue('Fehlender Flughafen: Frankfurt');
    const messageInput = screen.getByDisplayValue(/Ich konnte den Flughafen "Frankfurt" nicht in der Liste finden/);
    const airportCodeInput = screen.getByDisplayValue('Frankfurt');

    expect(subjectInput).toBeInTheDocument();
    expect(messageInput).toBeInTheDocument();
    expect(airportCodeInput).toBeInTheDocument();
  });

  it('should validate required fields', async () => {
    const user = userEvent.setup();
    
    render(
      <FeedbackForm
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    const submitButton = screen.getByRole('button', { name: 'Feedback senden' });
    await user.click(submitButton);

    expect(screen.getByText('E-Mail-Adresse ist erforderlich')).toBeInTheDocument();
    expect(screen.getByText('Betreff ist erforderlich')).toBeInTheDocument();
    expect(screen.getByText('Nachricht ist erforderlich')).toBeInTheDocument();
  });

  it('should validate email format', async () => {
    const user = userEvent.setup();
    
    render(
      <FeedbackForm
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    // Fill out all required fields with invalid email
    await user.type(screen.getByLabelText(/E-Mail-Adresse/), 'invalid-email');
    await user.type(screen.getByLabelText(/Betreff/), 'Test Subject');
    await user.type(screen.getByLabelText(/Nachricht/), 'Test message');

    const submitButton = screen.getByRole('button', { name: 'Feedback senden' });
    await user.click(submitButton);

    // The form should not submit with invalid email (onSuccess should not be called)
    expect(mockOnSuccess).not.toHaveBeenCalled();
  });

  it('should submit feedback successfully', async () => {
    const user = userEvent.setup();
    
    vi.mocked(FeedbackService.submitFeedback).mockResolvedValue({
      success: true,
      hasFreeReward: true,
      message: 'Success message'
    });

    render(
      <FeedbackForm
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    // Fill out form
    await user.type(screen.getByLabelText(/E-Mail-Adresse/), 'test@example.com');
    await user.type(screen.getByLabelText(/Betreff/), 'Test Subject');
    await user.type(screen.getByLabelText(/Nachricht/), 'Test message');

    const submitButton = screen.getByRole('button', { name: 'Feedback senden' });
    await user.click(submitButton);

    await waitFor(() => {
      expect(FeedbackService.submitFeedback).toHaveBeenCalledWith({
        type: 'general',
        email: 'test@example.com',
        subject: 'Test Subject',
        message: 'Test message',
        missingAirportCode: ''
      });
    });

    expect(mockOnSuccess).toHaveBeenCalledWith(true);
  });

  it('should handle submission errors', async () => {
    const user = userEvent.setup();
    
    vi.mocked(FeedbackService.submitFeedback).mockRejectedValue(new Error('Network error'));

    render(
      <FeedbackForm
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    // Fill out form
    await user.type(screen.getByLabelText(/E-Mail-Adresse/), 'test@example.com');
    await user.type(screen.getByLabelText(/Betreff/), 'Test Subject');
    await user.type(screen.getByLabelText(/Nachricht/), 'Test message');

    const submitButton = screen.getByRole('button', { name: 'Feedback senden' });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Fehler beim Senden/)).toBeInTheDocument();
    });
  });

  it('should show loading state during submission', async () => {
    const user = userEvent.setup();
    
    // Create a promise that we can control
    let resolvePromise: (value: any) => void;
    const pendingPromise = new Promise((resolve) => {
      resolvePromise = resolve;
    });
    
    vi.mocked(FeedbackService.submitFeedback).mockReturnValue(pendingPromise);

    render(
      <FeedbackForm
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    // Fill out form
    await user.type(screen.getByLabelText(/E-Mail-Adresse/), 'test@example.com');
    await user.type(screen.getByLabelText(/Betreff/), 'Test Subject');
    await user.type(screen.getByLabelText(/Nachricht/), 'Test message');

    const submitButton = screen.getByRole('button', { name: 'Feedback senden' });
    await user.click(submitButton);

    // Check loading state
    expect(screen.getByText('Wird gesendet...')).toBeInTheDocument();
    expect(submitButton).toBeDisabled();

    // Resolve the promise
    resolvePromise!({
      success: true,
      hasFreeReward: true,
      message: 'Success'
    });

    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalled();
    });
  });

  it('should close form when close button is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <FeedbackForm
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    const closeButton = screen.getByLabelText('Schließen');
    await user.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('should close form when cancel button is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <FeedbackForm
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    const cancelButton = screen.getByText('Abbrechen');
    await user.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('should show airport code field when missing-airport type is selected', async () => {
    const user = userEvent.setup();
    
    render(
      <FeedbackForm
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    const typeSelect = screen.getByLabelText(/Art des Feedbacks/);
    await user.selectOptions(typeSelect, 'missing-airport');

    expect(screen.getByLabelText(/Flughafen-Code oder Name/)).toBeInTheDocument();
  });

  it('should update form data when feedback type changes', async () => {
    const user = userEvent.setup();
    
    render(
      <FeedbackForm
        onClose={mockOnClose}
        onSuccess={mockOnSuccess}
      />
    );

    const typeSelect = screen.getByLabelText(/Art des Feedbacks/);
    await user.selectOptions(typeSelect, 'bug-report');

    expect(typeSelect).toHaveValue('bug-report');
  });
});