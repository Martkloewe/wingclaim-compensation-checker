/**
 * SevDesk API Service
 * Handles integration with SevDesk accounting software
 */

export interface SevDeskContact {
  id?: number;
  name: string;
  name2?: string;
  familyname?: string;
  titel?: string;
  category: {
    id: number;
    objectName: 'Category';
  };
  description?: string;
  academicTitle?: string;
  gender?: string;
  name3?: string;
  name4?: string;
  customerNumber?: string;
  parent?: {
    id: number;
    objectName: 'Contact';
  };
  surename?: string;
  familyname2?: string;
  taxNumber?: string;
  vatNumber?: string;
  bankAccount?: string;
  bankNumber?: string;
  defaultCashbackTime?: number;
  defaultCashbackPercent?: number;
  defaultTimeToPay?: number;
  taxRule?: {
    id: number;
    objectName: 'TaxRule';
  };
  taxSet?: {
    id: number;
    objectName: 'TaxSet';
  };
  exemptVat?: boolean;
  defaultDiscountAmount?: number;
  defaultDiscountPercentage?: number;
  buyerReference?: string;
  governmentAgency?: boolean;
}

export interface SevDeskContactAddress {
  id?: number;
  contact: {
    id: number;
    objectName: 'Contact';
  };
  street?: string;
  zip?: string;
  city?: string;
  country: {
    id: number;
    objectName: 'StaticCountry';
  };
  category: {
    id: number;
    objectName: 'Category';
  };
  name?: string;
  name2?: string;
  name3?: string;
  name4?: string;
}

export interface SevDeskInvoice {
  id?: number;
  invoiceNumber?: string;
  contact: {
    id: number;
    objectName: 'Contact';
  };
  invoiceDate: string;
  header?: string;
  headText?: string;
  footText?: string;
  timeToPay?: number;
  discountTime?: number;
  discount?: number;
  addressName?: string;
  addressStreet?: string;
  addressZip?: string;
  addressCity?: string;
  addressCountry?: {
    id: number;
    objectName: 'StaticCountry';
  };
  payDate?: string;
  createUser: {
    id: number;
    objectName: 'SevUser';
  };
  deliveryDate?: string;
  status?: number;
  smallSettlement?: boolean;
  contactPerson: {
    id: number;
    objectName: 'SevUser';
  };
  taxRate?: number;
  taxRule?: {
    id: number;
    objectName: 'TaxRule';
  };
  taxSet?: {
    id: number;
    objectName: 'TaxSet';
  };
  paymentMethod?: {
    id: number;
    objectName: 'PaymentMethod';
  };
  costCentre?: {
    id: number;
    objectName: 'CostCentre';
  };
  sendDate?: string;
  origin?: {
    id: number;
    objectName: 'Invoice';
  };
  invoiceType?: string;
  accountIntervall?: string;
  accountNextInvoice?: string;
  reminderTotal?: number;
  reminderDebit?: number;
  reminderDeadline?: string;
  reminderCharge?: number;
  taxType?: string;
  creditDebit?: string;
  vatDate?: string;
  datevConnectOnline?: {
    id: number;
    objectName: 'DatevConnectOnline';
  };
  enshrined?: string;
}

export interface SevDeskInvoicePos {
  id?: number;
  invoice: {
    id: number;
    objectName: 'Invoice';
  };
  part?: {
    id: number;
    objectName: 'Part';
  };
  quantity: number;
  price?: number;
  name?: string;
  unity: {
    id: number;
    objectName: 'Unity';
  };
  positionNumber?: number;
  text?: string;
  discount?: number;
  optional?: boolean;
  taxRate?: number;
  sumDiscount?: number;
  sumNetAccounting?: number;
  sumTaxAccounting?: number;
  sumGrossAccounting?: number;
  priceNet?: number;
  priceGross?: number;
  priceTax?: number;
}

export interface SevDeskApiResponse<T> {
  objects?: T[];
  total?: number;
}

export interface SevDeskApiError {
  error: {
    message: string;
    code: number;
  };
}

export class SevDeskService {
  private readonly apiKey: string;
  private readonly baseUrl: string = 'https://my.sevdesk.de/api/v1';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async makeRequest<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    data?: any
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const headers: HeadersInit = {
      'Authorization': this.apiKey,
      'Content-Type': 'application/json',
    };

    const config: RequestInit = {
      method,
      headers,
    };

    if (data && (method === 'POST' || method === 'PUT')) {
      config.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData: SevDeskApiError = await response.json();
        throw new Error(`SevDesk API Error: ${errorData.error.message} (Code: ${errorData.error.code})`);
      }

      return await response.json();
    } catch (error) {
      console.error('SevDesk API Request failed:', error);
      throw error;
    }
  }

  // Contact Management
  async createContact(contactData: Omit<SevDeskContact, 'id'>): Promise<SevDeskContact> {
    const response = await this.makeRequest<SevDeskApiResponse<SevDeskContact>>(
      '/Contact',
      'POST',
      contactData
    );
    
    if (!response.objects || response.objects.length === 0) {
      throw new Error('Failed to create contact');
    }
    
    return response.objects[0];
  }

  async getContact(contactId: number): Promise<SevDeskContact | null> {
    try {
      const response = await this.makeRequest<SevDeskApiResponse<SevDeskContact>>(
        `/Contact/${contactId}`
      );
      
      return response.objects?.[0] || null;
    } catch (error) {
      console.error('Failed to get contact:', error);
      return null;
    }
  }

  async searchContacts(searchTerm: string): Promise<SevDeskContact[]> {
    const response = await this.makeRequest<SevDeskApiResponse<SevDeskContact>>(
      `/Contact?name=${encodeURIComponent(searchTerm)}`
    );
    
    return response.objects || [];
  }

  async updateContact(contactId: number, contactData: Partial<SevDeskContact>): Promise<SevDeskContact> {
    const response = await this.makeRequest<SevDeskApiResponse<SevDeskContact>>(
      `/Contact/${contactId}`,
      'PUT',
      contactData
    );
    
    if (!response.objects || response.objects.length === 0) {
      throw new Error('Failed to update contact');
    }
    
    return response.objects[0];
  }

  // Contact Address Management
  async createContactAddress(addressData: Omit<SevDeskContactAddress, 'id'>): Promise<SevDeskContactAddress> {
    const response = await this.makeRequest<SevDeskApiResponse<SevDeskContactAddress>>(
      '/ContactAddress',
      'POST',
      addressData
    );
    
    if (!response.objects || response.objects.length === 0) {
      throw new Error('Failed to create contact address');
    }
    
    return response.objects[0];
  }

  async getContactAddresses(contactId: number): Promise<SevDeskContactAddress[]> {
    const response = await this.makeRequest<SevDeskApiResponse<SevDeskContactAddress>>(
      `/ContactAddress?contact[id]=${contactId}`
    );
    
    return response.objects || [];
  }

  // Invoice Management
  async createInvoice(invoiceData: Omit<SevDeskInvoice, 'id'>): Promise<SevDeskInvoice> {
    const response = await this.makeRequest<SevDeskApiResponse<SevDeskInvoice>>(
      '/Invoice',
      'POST',
      invoiceData
    );
    
    if (!response.objects || response.objects.length === 0) {
      throw new Error('Failed to create invoice');
    }
    
    return response.objects[0];
  }

  async getInvoice(invoiceId: number): Promise<SevDeskInvoice | null> {
    try {
      const response = await this.makeRequest<SevDeskApiResponse<SevDeskInvoice>>(
        `/Invoice/${invoiceId}`
      );
      
      return response.objects?.[0] || null;
    } catch (error) {
      console.error('Failed to get invoice:', error);
      return null;
    }
  }

  async getInvoices(contactId?: number, limit: number = 50): Promise<SevDeskInvoice[]> {
    let endpoint = `/Invoice?limit=${limit}`;
    if (contactId) {
      endpoint += `&contact[id]=${contactId}`;
    }
    
    const response = await this.makeRequest<SevDeskApiResponse<SevDeskInvoice>>(endpoint);
    return response.objects || [];
  }

  // Invoice Position Management
  async createInvoicePosition(positionData: Omit<SevDeskInvoicePos, 'id'>): Promise<SevDeskInvoicePos> {
    const response = await this.makeRequest<SevDeskApiResponse<SevDeskInvoicePos>>(
      '/InvoicePos',
      'POST',
      positionData
    );
    
    if (!response.objects || response.objects.length === 0) {
      throw new Error('Failed to create invoice position');
    }
    
    return response.objects[0];
  }

  async getInvoicePositions(invoiceId: number): Promise<SevDeskInvoicePos[]> {
    const response = await this.makeRequest<SevDeskApiResponse<SevDeskInvoicePos>>(
      `/InvoicePos?invoice[id]=${invoiceId}`
    );
    
    return response.objects || [];
  }

  // Utility Methods
  async testConnection(): Promise<boolean> {
    try {
      await this.makeRequest('/Contact?limit=1');
      return true;
    } catch (error) {
      console.error('SevDesk connection test failed:', error);
      return false;
    }
  }

  // Helper method to create a complete invoice with positions
  async createCompleteInvoice(
    invoiceData: Omit<SevDeskInvoice, 'id'>,
    positions: Omit<SevDeskInvoicePos, 'id' | 'invoice'>[]
  ): Promise<{ invoice: SevDeskInvoice; positions: SevDeskInvoicePos[] }> {
    // Create the invoice first
    const invoice = await this.createInvoice(invoiceData);
    
    if (!invoice.id) {
      throw new Error('Invoice creation failed - no ID returned');
    }

    // Create all positions
    const createdPositions: SevDeskInvoicePos[] = [];
    
    for (const positionData of positions) {
      const position = await this.createInvoicePosition({
        ...positionData,
        invoice: {
          id: invoice.id,
          objectName: 'Invoice'
        }
      });
      createdPositions.push(position);
    }

    return {
      invoice,
      positions: createdPositions
    };
  }
}

// Create singleton instance with API key
export const sevdeskService = new SevDeskService('5fbace545ab741e8a1f5e321cc5bad57');