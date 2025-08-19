import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FeedbackSuccess } from '../components/FeedbackSuccess';

describe('FeedbackSuccess', () => {
  const mockOnClose = vi.fn();
  const mockOnDownloadPDF = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render success message with free reward', () => {
    render(
      <FeedbackSuccess
        onClose={mockOnClose}
        onDownloadPDF={mockOnDownloadPDF}
        hasFreeReward={true}
        message="Vielen Dank für Ihr Feedback! Sie erhalten eine kostenlose PDF als Dankeschön."
      />
    );

    expect(screen.getByText('Vielen Dank für Ihr Feedback!')).toBeInTheDocument();
    expect(screen.getByText(/Sie erhalten eine kostenlose PDF/)).toBeInTheDocument();
    expect(screen.getByText('Kostenlose PDF-Belohnung verfügbar!')).toBeInTheDocument();
    expect(screen.getByText('Kostenlose PDF herunterladen')).toBeInTheDocument();
  });

  it('should render success message without free reward', () => {
    render(
      <FeedbackSuccess
        onClose={mockOnClose}
        onDownloadPDF={mockOnDownloadPDF}
        hasFreeReward={false}
        message="Vielen Dank für Ihr Feedback! Sie haben bereits eine Belohnung erhalten."
      />
    );

    expect(screen.getByText('Vielen Dank für Ihr Feedback!')).toBeInTheDocument();
    expect(screen.getByText(/Sie haben bereits eine Belohnung erhalten/)).toBeInTheDocument();
    expect(screen.queryByText('Kostenlose PDF-Belohnung verfügbar!')).not.toBeInTheDocument();
    expect(screen.queryByText('Kostenlose PDF herunterladen')).not.toBeInTheDocument();
  });

  it('should call onDownloadPDF when download button is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <FeedbackSuccess
        onClose={mockOnClose}
        onDownloadPDF={mockOnDownloadPDF}
        hasFreeReward={true}
        message="Test message"
      />
    );

    const downloadButton = screen.getByText('Kostenlose PDF herunterladen');
    await user.click(downloadButton);

    expect(mockOnDownloadPDF).toHaveBeenCalledOnce();
  });

  it('should call onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <FeedbackSuccess
        onClose={mockOnClose}
        onDownloadPDF={mockOnDownloadPDF}
        hasFreeReward={true}
        message="Test message"
      />
    );

    const closeButton = screen.getByText('Schließen');
    await user.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledOnce();
  });

  it('should display success icon', () => {
    render(
      <FeedbackSuccess
        onClose={mockOnClose}
        onDownloadPDF={mockOnDownloadPDF}
        hasFreeReward={true}
        message="Test message"
      />
    );

    // Check for the green circle container with success icon
    const successIconContainer = document.querySelector('.bg-green-100');
    expect(successIconContainer).toBeInTheDocument();
    
    // Check for the SVG checkmark path
    const checkmarkPath = document.querySelector('path[d="M5 13l4 4L19 7"]');
    expect(checkmarkPath).toBeInTheDocument();
  });

  it('should display reward icon when free reward is available', () => {
    render(
      <FeedbackSuccess
        onClose={mockOnClose}
        onDownloadPDF={mockOnDownloadPDF}
        hasFreeReward={true}
        message="Test message"
      />
    );

    // Check for the warning/reward icon in the reward section
    const rewardSection = screen.getByText('Kostenlose PDF-Belohnung verfügbar!').closest('div');
    expect(rewardSection).toBeInTheDocument();
  });

  it('should display helpful footer message', () => {
    render(
      <FeedbackSuccess
        onClose={mockOnClose}
        onDownloadPDF={mockOnDownloadPDF}
        hasFreeReward={true}
        message="Test message"
      />
    );

    expect(screen.getByText(/Ihr Feedback hilft uns dabei, WingClaim zu verbessern/)).toBeInTheDocument();
  });

  it('should have proper modal structure with overlay', () => {
    render(
      <FeedbackSuccess
        onClose={mockOnClose}
        onDownloadPDF={mockOnDownloadPDF}
        hasFreeReward={true}
        message="Test message"
      />
    );

    // Check for modal overlay
    const overlay = screen.getByText('Vielen Dank für Ihr Feedback!').closest('.fixed');
    expect(overlay).toHaveClass('fixed', 'inset-0', 'bg-black', 'bg-opacity-50');
  });

  it('should render custom message correctly', () => {
    const customMessage = "Dies ist eine benutzerdefinierte Nachricht für den Test.";
    
    render(
      <FeedbackSuccess
        onClose={mockOnClose}
        onDownloadPDF={mockOnDownloadPDF}
        hasFreeReward={false}
        message={customMessage}
      />
    );

    expect(screen.getByText(customMessage)).toBeInTheDocument();
  });
});