import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StepOne } from '../components/wizard/StepOne';
import { WizardProvider } from '../contexts/WizardContext';
import { FeedbackService } from '../services/feedbackService';
import { PDFGenerator } from '../services/pdfGenerator';

// Mock services
vi.mock('../services/feedbackService', () => ({
  FeedbackService: {
    submitFeedback: vi.fn(),
    initializeEmailJS: vi.fn()
  }
}));

vi.mock('../services/pdfGenerator', () => ({
  PDFGenerator: {
    generateClaimPDF: vi.fn()
  }
}));

vi.mock('../services/database', () => ({
  databaseService: {
    searchAirports: vi.fn().mockResolvedValue([]),
    searchAirlines: vi.fn().mockResolvedValue([])
  }
}));

// Mock URL.createObjectURL and related APIs
Object.defineProperty(window, 'URL', {
  value: {
    createObjectURL: vi.fn(() => 'mock-url'),
    revokeObjectURL: vi.fn()
  }
});

// Mock document.createElement and related DOM APIs
const mockLink = {
  href: '',
  download: '',
  click: vi.fn()
};

Object.defineProperty(document, 'createElement', {
  value: vi.fn((tagName) => {
    if (tagName === 'a') {
      return mockLink;
    }
    return {};
  })
});

Object.defineProperty(document.body, 'appendChild', {
  value: vi.fn()
});

Object.defineProperty(document.body, 'removeChild', {
  value: vi.fn()
});

const WizardWithProvider = ({ children }: { children: React.ReactNode }) => (
  <WizardProvider>
    {children}
  </WizardProvider>
);

describe('Feedback Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should trigger feedback form when airport not found event is dispatched', async () => {
    render(
      <WizardWithProvider>
        <StepOne />
      </WizardWithProvider>
    );

    // Dispatch the custom event that would be triggered by AirportAutocomplete
    const event = new CustomEvent('airport-not-found', {
      detail: { searchTerm: 'Frankfurt' }
    });
    document.dispatchEvent(event);

    // Wait for the feedback form to appear
    await waitFor(() => {
      expect(screen.getByText('Feedback senden')).toBeInTheDocument();
    });

    // Check that the form is pre-filled with the missing airport
    expect(screen.getByDisplayValue('Fehlender Flughafen: Frankfurt')).toBeInTheDocument();
    expect(screen.getByDisplayValue(/Ich konnte den Flughafen "Frankfurt" nicht in der Liste finden/)).toBeInTheDocument();
  });

  it('should complete full feedback flow with free PDF reward', async () => {
    const user = userEvent.setup();
    
    // Mock successful feedback submission
    vi.mocked(FeedbackService.submitFeedback).mockResolvedValue({
      success: true,
      hasFreeReward: true,
      message: 'Vielen Dank für Ihr Feedback! Sie erhalten eine kostenlose PDF als Dankeschön.'
    });

    // Mock PDF generation
    const mockPDFBytes = new Uint8Array([1, 2, 3, 4]);
    vi.mocked(PDFGenerator.generateClaimPDF).mockResolvedValue(mockPDFBytes);

    render(
      <WizardWithProvider>
        <StepOne />
      </WizardWithProvider>
    );

    // Trigger feedback form
    const event = new CustomEvent('airport-not-found', {
      detail: { searchTerm: 'Frankfurt' }
    });
    document.dispatchEvent(event);

    await waitFor(() => {
      expect(screen.getByText('Feedback senden')).toBeInTheDocument();
    });

    // Fill out and submit feedback form
    await user.type(screen.getByLabelText(/E-Mail-Adresse/), 'test@example.com');
    await user.type(screen.getByLabelText(/Betreff/), 'Fehlender Flughafen: Frankfurt');
    await user.type(screen.getByLabelText(/Nachricht/), 'Frankfurt Flughafen fehlt in der Liste');

    const submitButton = screen.getByText('Feedback senden');
    await user.click(submitButton);

    // Wait for success modal
    await waitFor(() => {
      expect(screen.getByText('Vielen Dank für Ihr Feedback!')).toBeInTheDocument();
    });

    // Check that free reward is offered
    expect(screen.getByText('Kostenlose PDF herunterladen')).toBeInTheDocument();

    // Click download button
    const downloadButton = screen.getByText('Kostenlose PDF herunterladen');
    await user.click(downloadButton);

    // Verify PDF generation was called
    await waitFor(() => {
      expect(PDFGenerator.generateClaimPDF).toHaveBeenCalledWith(
        expect.objectContaining({
          departureAirport: expect.objectContaining({ name: 'Sample Airport' }),
          arrivalAirport: expect.objectContaining({ name: 'Sample Airport' }),
          eligibility: expect.objectContaining({
            eligible: true,
            compensationAmount: 250,
            reasoning: 'Sample compensation claim for feedback reward'
          })
        })
      );
    });

    // Verify download was triggered
    expect(mockLink.download).toBe('wingclaim-feedback-reward.pdf');
    expect(mockLink.click).toHaveBeenCalled();
  });

  it('should handle feedback submission without free reward', async () => {
    const user = userEvent.setup();
    
    // Mock feedback submission without reward (duplicate)
    vi.mocked(FeedbackService.submitFeedback).mockResolvedValue({
      success: true,
      hasFreeReward: false,
      message: 'Vielen Dank für Ihr Feedback! Sie haben bereits eine Belohnung für ähnliches Feedback erhalten.'
    });

    render(
      <WizardWithProvider>
        <StepOne />
      </WizardWithProvider>
    );

    // Trigger feedback form
    const event = new CustomEvent('airport-not-found', {
      detail: { searchTerm: 'Frankfurt' }
    });
    document.dispatchEvent(event);

    await waitFor(() => {
      expect(screen.getByText('Feedback senden')).toBeInTheDocument();
    });

    // Fill out and submit feedback form
    await user.type(screen.getByLabelText(/E-Mail-Adresse/), 'test@example.com');
    await user.type(screen.getByLabelText(/Betreff/), 'Test Subject');
    await user.type(screen.getByLabelText(/Nachricht/), 'Test message');

    const submitButton = screen.getByText('Feedback senden');
    await user.click(submitButton);

    // Wait for success modal
    await waitFor(() => {
      expect(screen.getByText('Vielen Dank für Ihr Feedback!')).toBeInTheDocument();
    });

    // Check that no free reward is offered
    expect(screen.queryByText('Kostenlose PDF herunterladen')).not.toBeInTheDocument();
    expect(screen.getByText(/Sie haben bereits eine Belohnung/)).toBeInTheDocument();
  });

  it('should handle PDF generation errors gracefully', async () => {
    const user = userEvent.setup();
    
    // Mock successful feedback submission
    vi.mocked(FeedbackService.submitFeedback).mockResolvedValue({
      success: true,
      hasFreeReward: true,
      message: 'Success message'
    });

    // Mock PDF generation error
    vi.mocked(PDFGenerator.generateClaimPDF).mockRejectedValue(new Error('PDF generation failed'));

    // Mock window.alert
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <WizardWithProvider>
        <StepOne />
      </WizardWithProvider>
    );

    // Trigger feedback form and complete flow
    const event = new CustomEvent('airport-not-found', {
      detail: { searchTerm: 'Frankfurt' }
    });
    document.dispatchEvent(event);

    await waitFor(() => {
      expect(screen.getByText('Feedback senden')).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/E-Mail-Adresse/), 'test@example.com');
    await user.type(screen.getByLabelText(/Betreff/), 'Test');
    await user.type(screen.getByLabelText(/Nachricht/), 'Test message');

    await user.click(screen.getByText('Feedback senden'));

    await waitFor(() => {
      expect(screen.getByText('Kostenlose PDF herunterladen')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Kostenlose PDF herunterladen'));

    // Wait for error handling
    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        'Fehler beim Generieren der PDF. Bitte versuchen Sie es später erneut.'
      );
    });

    alertSpy.mockRestore();
  });

  it('should close feedback form when close button is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <WizardWithProvider>
        <StepOne />
      </WizardWithProvider>
    );

    // Trigger feedback form
    const event = new CustomEvent('airport-not-found', {
      detail: { searchTerm: 'Frankfurt' }
    });
    document.dispatchEvent(event);

    await waitFor(() => {
      expect(screen.getByText('Feedback senden')).toBeInTheDocument();
    });

    // Close the form
    const closeButton = screen.getByLabelText('Schließen');
    await user.click(closeButton);

    // Form should be closed
    await waitFor(() => {
      expect(screen.queryByText('Feedback senden')).not.toBeInTheDocument();
    });
  });

  it('should close success modal when close button is clicked', async () => {
    const user = userEvent.setup();
    
    vi.mocked(FeedbackService.submitFeedback).mockResolvedValue({
      success: true,
      hasFreeReward: true,
      message: 'Success message'
    });

    render(
      <WizardWithProvider>
        <StepOne />
      </WizardWithProvider>
    );

    // Complete feedback flow
    const event = new CustomEvent('airport-not-found', {
      detail: { searchTerm: 'Frankfurt' }
    });
    document.dispatchEvent(event);

    await waitFor(() => {
      expect(screen.getByText('Feedback senden')).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/E-Mail-Adresse/), 'test@example.com');
    await user.type(screen.getByLabelText(/Betreff/), 'Test');
    await user.type(screen.getByLabelText(/Nachricht/), 'Test message');
    await user.click(screen.getByText('Feedback senden'));

    await waitFor(() => {
      expect(screen.getByText('Vielen Dank für Ihr Feedback!')).toBeInTheDocument();
    });

    // Close success modal
    const closeButton = screen.getByText('Schließen');
    await user.click(closeButton);

    // Success modal should be closed
    await waitFor(() => {
      expect(screen.queryByText('Vielen Dank für Ihr Feedback!')).not.toBeInTheDocument();
    });
  });
});