/**
 * SevDesk Invoice Creation API Route
 * Creates invoices in SevDesk for WingClaim compensation cases
 */

import { NextRequest, NextResponse } from 'next/server';
import { wingclaimSevdeskIntegration } from '../../../../services/wingclaimSevdeskIntegration';
import { WingClaimInvoiceData } from '../../../../types/sevdesk';

export async function POST(request: NextRequest) {
  try {
    const invoiceData: WingClaimInvoiceData = await request.json();
    
    // Validate required fields
    if (!invoiceData.customerData || !invoiceData.flightData || !invoiceData.claimReference) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: customerData, flightData, or claimReference'
      }, { status: 400 });
    }
    
    console.log('Creating SevDesk invoice for claim:', invoiceData.claimReference);
    
    const result = await wingclaimSevdeskIntegration.createCompensationInvoice(invoiceData);
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'Invoice created successfully in SevDesk',
        data: {
          invoiceId: result.invoiceId,
          invoiceNumber: result.invoiceNumber,
          contactId: result.contactId,
          claimReference: invoiceData.claimReference
        },
        timestamp: new Date().toISOString()
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'Failed to create invoice in SevDesk',
        error: result.error,
        timestamp: new Date().toISOString()
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('SevDesk invoice creation error:', error);
    
    return NextResponse.json({
      success: false,
      message: 'Invoice creation failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}

// GET endpoint to retrieve invoice details
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const invoiceId = searchParams.get('invoiceId');
    const contactId = searchParams.get('contactId');
    
    if (invoiceId) {
      // Get specific invoice details
      const invoiceDetails = await wingclaimSevdeskIntegration.getInvoiceDetails(parseInt(invoiceId));
      
      return NextResponse.json({
        success: true,
        data: invoiceDetails,
        timestamp: new Date().toISOString()
      });
    } else if (contactId) {
      // Get all invoices for a customer
      const customerInvoices = await wingclaimSevdeskIntegration.getCustomerInvoices(parseInt(contactId));
      
      return NextResponse.json({
        success: true,
        data: { invoices: customerInvoices },
        timestamp: new Date().toISOString()
      });
    } else {
      return NextResponse.json({
        success: false,
        error: 'Missing required parameter: invoiceId or contactId'
      }, { status: 400 });
    }
    
  } catch (error) {
    console.error('SevDesk invoice retrieval error:', error);
    
    return NextResponse.json({
      success: false,
      message: 'Failed to retrieve invoice data',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}