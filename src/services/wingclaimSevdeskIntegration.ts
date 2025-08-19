/**
 * WingClaim SevDesk Integration Service
 * Handles creation of invoices and contacts in SevDesk for WingClaim compensation cases
 */

import { sevdeskService, SevDeskContact, SevDeskContactAddress, SevDeskInvoice, SevDeskInvoicePos } from './sevdeskService';
import { 
  WingClaimInvoiceData, 
  SevDeskInvoiceCreationResult, 
  SevDeskContactCreationData,
  SEVDESK_CONSTANTS,
  getCountryId 
} from '../types/sevdesk';

export class WingClaimSevDeskIntegration {
  
  /**
   * Creates or finds a customer contact in SevDesk
   */
  async createOrFindCustomer(customerData: SevDeskContactCreationData): Promise<SevDeskContact> {
    // First, try to find existing customer by name and email
    const searchTerm = `${customerData.name} ${customerData.familyname || ''}`.trim();
    const existingContacts = await sevdeskService.searchContacts(searchTerm);
    
    // Check if we have a matching contact
    const existingContact = existingContacts.find(contact => 
      contact.name === customerData.name && 
      contact.familyname === customerData.familyname
    );
    
    if (existingContact) {
      console.log('Found existing customer:', existingContact.id);
      return existingContact;
    }
    
    // Create new customer contact
    const contactData: Omit<SevDeskContact, 'id'> = {
      name: customerData.name,
      familyname: customerData.familyname,
      customerNumber: customerData.customerNumber,
      description: customerData.description || 'WingClaim Kunde - Flugentschädigung',
      category: {
        id: SEVDESK_CONSTANTS.CONTACT_CATEGORIES.CUSTOMER,
        objectName: 'Category'
      }
    };
    
    const newContact = await sevdeskService.createContact(contactData);
    console.log('Created new customer:', newContact.id);
    
    // Create address if provided
    if (customerData.address && newContact.id) {
      await this.createCustomerAddress(newContact.id, customerData.address);
    }
    
    return newContact;
  }
  
  /**
   * Creates a customer address in SevDesk
   */
  private async createCustomerAddress(
    contactId: number, 
    addressData: { street: string; zip: string; city: string; countryId: number }
  ): Promise<SevDeskContactAddress> {
    const addressPayload: Omit<SevDeskContactAddress, 'id'> = {
      contact: {
        id: contactId,
        objectName: 'Contact'
      },
      street: addressData.street,
      zip: addressData.zip,
      city: addressData.city,
      country: {
        id: addressData.countryId,
        objectName: 'StaticCountry'
      },
      category: {
        id: SEVDESK_CONSTANTS.ADDRESS_CATEGORIES.BILLING,
        objectName: 'Category'
      }
    };
    
    return await sevdeskService.createContactAddress(addressPayload);
  }
  
  /**
   * Creates a complete invoice for a WingClaim compensation case
   */
  async createCompensationInvoice(invoiceData: WingClaimInvoiceData): Promise<SevDeskInvoiceCreationResult> {
    try {
      // Step 1: Create or find customer
      const customerContactData: SevDeskContactCreationData = {
        name: invoiceData.customerData.firstName,
        familyname: invoiceData.customerData.lastName,
        customerNumber: `WC-${Date.now()}`, // Generate unique customer number
        description: `WingClaim Kunde - Flug ${invoiceData.flightData.flightNumber}`,
        email: invoiceData.customerData.email,
        phone: invoiceData.customerData.phone,
        address: {
          street: invoiceData.customerData.address.street,
          zip: invoiceData.customerData.address.zip,
          city: invoiceData.customerData.address.city,
          countryId: getCountryId(invoiceData.customerData.address.country)
        }
      };
      
      const customer = await this.createOrFindCustomer(customerContactData);
      
      if (!customer.id) {
        throw new Error('Failed to create or find customer');
      }
      
      // Step 2: Create invoice
      const invoicePayload: Omit<SevDeskInvoice, 'id'> = {
        contact: {
          id: customer.id,
          objectName: 'Contact'
        },
        invoiceDate: new Date().toISOString().split('T')[0], // Today's date
        header: `Flugentschädigung - ${invoiceData.claimReference}`,
        headText: this.generateInvoiceHeaderText(invoiceData),
        footText: 'Vielen Dank für Ihr Vertrauen in WingClaim. Bei Fragen stehen wir Ihnen gerne zur Verfügung.',
        timeToPay: 14, // 14 days payment term
        addressName: `${invoiceData.customerData.firstName} ${invoiceData.customerData.lastName}`,
        addressStreet: invoiceData.customerData.address.street,
        addressZip: invoiceData.customerData.address.zip,
        addressCity: invoiceData.customerData.address.city,
        addressCountry: {
          id: getCountryId(invoiceData.customerData.address.country),
          objectName: 'StaticCountry'
        },
        createUser: {
          id: 1, // Default user ID - should be configured
          objectName: 'SevUser'
        },
        contactPerson: {
          id: 1, // Default contact person - should be configured
          objectName: 'SevUser'
        },
        status: SEVDESK_CONSTANTS.INVOICE_STATUS.OPEN,
        taxRate: SEVDESK_CONSTANTS.TAX_RATES.STANDARD,
        invoiceType: 'RE', // Regular invoice
        smallSettlement: false
      };
      
      // Step 3: Create invoice positions
      const positions: Omit<SevDeskInvoicePos, 'id' | 'invoice'>[] = [
        {
          name: 'Flugentschädigung nach EU-Verordnung 261/2004',
          text: this.generatePositionText(invoiceData),
          quantity: 1,
          price: invoiceData.compensationAmount,
          unity: {
            id: SEVDESK_CONSTANTS.UNITY.SERVICE,
            objectName: 'Unity'
          },
          taxRate: SEVDESK_CONSTANTS.TAX_RATES.STANDARD,
          positionNumber: 1
        }
      ];
      
      // Add service fee if applicable
      if (invoiceData.serviceFee > 0) {
        positions.push({
          name: 'Servicegebühr WingClaim',
          text: 'Bearbeitungsgebühr für die Durchsetzung Ihrer Flugentschädigung',
          quantity: 1,
          price: invoiceData.serviceFee,
          unity: {
            id: SEVDESK_CONSTANTS.UNITY.SERVICE,
            objectName: 'Unity'
          },
          taxRate: SEVDESK_CONSTANTS.TAX_RATES.STANDARD,
          positionNumber: 2
        });
      }
      
      // Step 4: Create complete invoice with positions
      const result = await sevdeskService.createCompleteInvoice(invoicePayload, positions);
      
      return {
        success: true,
        invoiceId: result.invoice.id,
        invoiceNumber: result.invoice.invoiceNumber,
        contactId: customer.id,
        details: {
          invoice: result.invoice,
          positions: result.positions,
          contact: customer
        }
      };
      
    } catch (error) {
      console.error('Failed to create compensation invoice:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
  
  /**
   * Generates the invoice header text
   */
  private generateInvoiceHeaderText(invoiceData: WingClaimInvoiceData): string {
    const { flightData } = invoiceData;
    
    return `
Sehr geehrte Damen und Herren,

hiermit stellen wir Ihnen die erfolgreich durchgesetzte Flugentschädigung in Rechnung.

Flugdetails:
- Flugnummer: ${flightData.flightNumber}
- Flugdatum: ${flightData.departureDate}
- Strecke: ${flightData.departureAirport} → ${flightData.arrivalAirport}
- Airline: ${flightData.airline}

Die Entschädigung wurde gemäß EU-Verordnung 261/2004 erfolgreich bei der Fluggesellschaft durchgesetzt.
    `.trim();
  }
  
  /**
   * Generates the position text for the invoice
   */
  private generatePositionText(invoiceData: WingClaimInvoiceData): string {
    const { flightData, claimReference } = invoiceData;
    
    return `
Erfolgreich durchgesetzte Flugentschädigung für:
Flug ${flightData.flightNumber} am ${flightData.departureDate}
${flightData.departureAirport} → ${flightData.arrivalAirport}
Referenz: ${claimReference}
    `.trim();
  }
  
  /**
   * Tests the SevDesk connection
   */
  async testConnection(): Promise<boolean> {
    return await sevdeskService.testConnection();
  }
  
  /**
   * Gets all invoices for a specific customer
   */
  async getCustomerInvoices(contactId: number): Promise<SevDeskInvoice[]> {
    return await sevdeskService.getInvoices(contactId);
  }
  
  /**
   * Gets invoice details including positions
   */
  async getInvoiceDetails(invoiceId: number): Promise<{
    invoice: SevDeskInvoice | null;
    positions: SevDeskInvoicePos[];
  }> {
    const [invoice, positions] = await Promise.all([
      sevdeskService.getInvoice(invoiceId),
      sevdeskService.getInvoicePositions(invoiceId)
    ]);
    
    return { invoice, positions };
  }
}

// Create singleton instance
export const wingclaimSevdeskIntegration = new WingClaimSevDeskIntegration();