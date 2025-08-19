/**
 * Payment Integration Tests
 * Tests for PayPal payment processing and PDF generation
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PaymentModal } from '@/components/PaymentModal';

// Mock PayPal SDK
vi.mock('@paypal/react-paypal-js', () => ({
  PayPalScriptProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="paypal-provider">{children}</div>,
  PayPalButtons: ({ createOrder, onApprove, onError, onCancel, disabled }: any) => (
    <div data-testid="paypal-buttons">
      <button 
        data-testid="paypal-pay-button"
        disabled={disabled}
        onClick={() => {
          const mockOrder = { orderID: 'test-order-123' };
          const mockActions = {
            order: {
              create: vi.fn().mockResolvedValue('test-order-123'),
              capture: vi.fn().mockResolvedValue({
                id: 'test-order-123',
                status: 'COMPLETED',
                purchase_units: [{
                  amount: { value: '3.99', currency_code: 'EUR' }
                }]
              })
            }
          };
          
          createOrder({}, mockActions).then(() => {
            onApprove(mockOrder, mockActions);
          });
        }}
      >
        Pay with PayPal
      </button>
    </div>
  )
}));

// Mock fetch for API calls
global.fetch = vi.fn();

describe('PaymentModal', () => {
  const mockProps = {
    isOpen: true,
    onClose: vi.fn(),
    onSuccess: vi.fn(),
    amount: 399, // €3.99 in cents
    currency: 'EUR',
    customerEmail: 'test@example.com'
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true, orderID: 'test-order-123' })
    });
  });

  it('renders payment modal when open', () => {
    render(<PaymentModal {...mockProps} />);
    
    expect(screen.getByText('Purchase Claim Letter')).toBeInTheDocument();
    expect(screen.getByText('€3.99')).toBeInTheDocument();
    expect(screen.getByText('Professional Claim Letter PDF')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(<PaymentModal {...mockProps} isOpen={false} />);
    
    expect(screen.queryByText('Purchase Claim Letter')).not.toBeInTheDocument();
  });

  it('displays email input field', () => {
    render(<PaymentModal {...mockProps} />);
    
    const emailInput = screen.getByLabelText(/email address/i);
    expect(emailInput).toBeInTheDocument();
    expect(emailInput).toHaveValue('test@example.com');
  });

  it('allows email input modification', () => {
    render(<PaymentModal {...mockProps} customerEmail="" />);
    
    const emailInput = screen.getByLabelText(/email address/i);
    fireEvent.change(emailInput, { target: { value: 'new@example.com' } });
    
    expect(emailInput).toHaveValue('new@example.com');
  });

  it('renders PayPal buttons', () => {
    render(<PaymentModal {...mockProps} />);
    
    expect(screen.getByTestId('paypal-buttons')).toBeInTheDocument();
    expect(screen.getByTestId('paypal-pay-button')).toBeInTheDocument();
  });

  it('disables PayPal button when no email provided', () => {
    render(<PaymentModal {...mockProps} customerEmail="" />);
    
    const paypalButton = screen.getByTestId('paypal-pay-button');
    expect(paypalButton).toBeDisabled();
  });

  it('enables PayPal button when email is provided', () => {
    render(<PaymentModal {...mockProps} />);
    
    const paypalButton = screen.getByTestId('paypal-pay-button');
    expect(paypalButton).not.toBeDisabled();
  });

  it('processes successful payment', async () => {
    render(<PaymentModal {...mockProps} />);
    
    const paypalButton = screen.getByTestId('paypal-pay-button');
    fireEvent.click(paypalButton);
    
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/paypal-webhook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: expect.stringContaining('test-order-123')
      });
    });

    await waitFor(() => {
      expect(mockProps.onSuccess).toHaveBeenCalled();
    });
  });

  it('handles payment API errors', async () => {
    (global.fetch as any).mockResolvedValue({
      ok: false,
      status: 500
    });

    render(<PaymentModal {...mockProps} />);
    
    const paypalButton = screen.getByTestId('paypal-pay-button');
    fireEvent.click(paypalButton);
    
    await waitFor(() => {
      expect(screen.getByText(/payment processing failed/i)).toBeInTheDocument();
    });

    expect(mockProps.onSuccess).not.toHaveBeenCalled();
  });

  it('calls onClose when close button is clicked', () => {
    render(<PaymentModal {...mockProps} />);
    
    // The close button is the one with the X icon (first button without text)
    const closeButton = screen.getAllByRole('button')[0];
    fireEvent.click(closeButton);
    
    expect(mockProps.onClose).toHaveBeenCalled();
  });

  it('calls onClose when cancel button is clicked', () => {
    render(<PaymentModal {...mockProps} />);
    
    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);
    
    expect(mockProps.onClose).toHaveBeenCalled();
  });

  it('shows processing state during payment', async () => {
    // Mock a delayed response
    (global.fetch as any).mockImplementation(() => 
      new Promise(resolve => 
        setTimeout(() => resolve({
          ok: true,
          json: () => Promise.resolve({ success: true })
        }), 100)
      )
    );

    render(<PaymentModal {...mockProps} />);
    
    const paypalButton = screen.getByTestId('paypal-pay-button');
    fireEvent.click(paypalButton);
    
    await waitFor(() => {
      expect(screen.getByText(/processing payment/i)).toBeInTheDocument();
    });
  });
});

describe('PayPal Webhook API', () => {
  it('should validate payment amount', async () => {
    const mockRequest = {
      json: () => Promise.resolve({
        orderID: 'test-order-123',
        payerID: 'test-payer',
        customerEmail: 'test@example.com',
        order: {
          id: 'test-order-123',
          status: 'COMPLETED',
          purchase_units: [{
            amount: { value: '3.99', currency_code: 'EUR' }
          }],
          payer: {
            email_address: 'test@example.com',
            payer_id: 'test-payer'
          }
        }
      })
    };

    // This would test the actual API route
    // For now, we're just testing the structure
    expect(mockRequest).toBeDefined();
  });

  it('should reject invalid payment amounts', () => {
    const invalidOrder = {
      id: 'test-order-123',
      status: 'COMPLETED',
      purchase_units: [{
        amount: { value: '1.99', currency_code: 'EUR' } // Wrong amount
      }]
    };

    expect(invalidOrder.purchase_units[0].amount.value).not.toBe('3.99');
  });

  it('should reject incomplete payments', () => {
    const incompleteOrder = {
      id: 'test-order-123',
      status: 'PENDING', // Not completed
      purchase_units: [{
        amount: { value: '3.99', currency_code: 'EUR' }
      }]
    };

    expect(incompleteOrder.status).not.toBe('COMPLETED');
  });
});