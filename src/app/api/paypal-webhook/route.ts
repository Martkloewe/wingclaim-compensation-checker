/**
 * PayPal Webhook Handler
 * Handles payment success events and triggers PDF generation
 */

import { NextRequest, NextResponse } from 'next/server';

interface PayPalOrder {
  id: string;
  status: string;
  purchase_units: Array<{
    amount: {
      value: string;
      currency_code: string;
    };
    payments: {
      captures: Array<{
        id: string;
        status: string;
        amount: {
          value: string;
          currency_code: string;
        };
      }>;
    };
  }>;
  payer: {
    email_address?: string;
    payer_id: string;
  };
}

export async function POST(request: NextRequest) {
  try {
    const { orderID, payerID, customerEmail, order } = await request.json();

    // Validate the order data
    if (!orderID || !order) {
      return NextResponse.json(
        { error: 'Missing order data' },
        { status: 400 }
      );
    }

    const paypalOrder = order as PayPalOrder;

    // Check if payment was successful
    if (paypalOrder.status !== 'COMPLETED') {
      return NextResponse.json(
        { error: 'Payment not completed' },
        { status: 400 }
      );
    }

    // Verify payment amount (should be €3.99)
    const expectedAmount = '3.99';
    const paidAmount = paypalOrder.purchase_units[0]?.amount?.value;
    
    if (paidAmount !== expectedAmount) {
      console.error(`Payment amount mismatch: expected ${expectedAmount}, got ${paidAmount}`);
      return NextResponse.json(
        { error: 'Payment amount mismatch' },
        { status: 400 }
      );
    }

    // Log successful payment
    console.log('PayPal payment successful:', {
      orderID,
      payerID,
      customerEmail,
      amount: paidAmount,
      currency: paypalOrder.purchase_units[0]?.amount?.currency_code,
      timestamp: new Date().toISOString()
    });

    // Here you would typically:
    // 1. Save payment record to database
    // 2. Generate invoice via sevDesk API (for DSGVO compliance)
    // 3. Send confirmation email
    // 4. Log transaction for accounting

    // For now, we'll just return success
    // The PDF generation happens on the frontend after this response
    
    return NextResponse.json({ 
      success: true,
      orderID,
      message: 'Payment processed successfully'
    });

  } catch (error) {
    console.error('PayPal webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

// Handle payment failures or other webhook events
export async function GET(request: NextRequest) {
  return NextResponse.json({ 
    message: 'PayPal webhook endpoint is active' 
  });
}