/**
 * Unit Tests für WingClaim SevDesk Integration
 * Testet die Integration zwischen WingClaim und SevDesk
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { WingClaimSevDeskIntegration } from '../services/wingclaimSevdeskIntegration';
import { sevdeskService } from '../services/sevdeskService';
import { WingClaimInvoiceData, SEVDESK_CONSTANTS } from '../types/sevdesk';
import { FlightData } from '../types/flight';

// Mock SevDesk Service
vi.mock('../services/sevdeskService', () => ({
  sevdeskService: {
    searchContacts: vi.fn(),
    createContact: vi.fn(),
    createContactAddress: vi.fn(),
    createCompleteInvoice: vi.fn(),
    getInvoices: vi.fn(),
    getInvoice: vi.fn(),
    getInvoicePositions: vi.fn(),
    testConnection: vi.fn()
  }
}));

describe('WingClaimSevDeskIntegration', () => {
  let integration: WingClaimSevDeskIntegration;
  
  const mockFlightData: FlightData = {
    flightNumber: 'LH123',
    airline: 'Lufthansa',
    departureAirport: 'FRA',
    arrivalAirport: 'JFK',
    departureDate: '2024-01-15',
    arrivalDate: '2024-01-15',
    departureTime: '10:00',
    arrivalTime: '14:00',
    passengers: [
      {
        title: 'Mr',
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1980-01-01',
        email: 'john.doe@example.com',
        phone: '+49123456789',
        address: {
          street: 'Musterstraße 123',
          city: 'Berlin',
          postalCode: '10115',
          country: 'Germany'
        }
      }
    ],
    bookingReference: 'ABC123',
    ticketNumbers: ['1234567890123'],
    delayMinutes: 180,
    cancellationReason: '',
    compensationAmount: 600,
    currency: 'EUR',
    flightDistance: 6000,
    regulation: 'EU261'
  };

  const mockInvoiceData: WingClaimInvoiceData = {
    customerData: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+49123456789',
      address: {
        street: 'Musterstraße 123',
        zip: '10115',
        city: 'Berlin',
        country: 'Germany'
      }
    },
    flightData: mockFlightData,
    compensationAmount: 600,
    serviceFee: 150,
    totalAmount: 750,
    claimReference: 'WC-2024-001',
    description: 'Flugentschädigung für verspäteten Flug'
  };

  beforeEach(() => {
    integration = new WingClaimSevDeskIntegration();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Customer Management', () => {
    it('sollte neuen Kunden erstellen wenn nicht vorhanden', async () => {
      const mockContact = {
        id: 123,
        name: 'John',
        familyname: 'Doe',
        category: { id: 3, objectName: 'Category' }
      };

      // Mock: Keine existierenden Kontakte gefunden
      (sevdeskService.searchContacts as any).mockResolvedValue([]);
      
      // Mock: Neuen Kontakt erstellen
      (sevdeskService.createContact as any).mockResolvedValue(mockContact);
      
      // Mock: Adresse erstellen
      (sevdeskService.createContactAddress as any).mockResolvedValue({
        id: 456,
        contact: { id: 123, objectName: 'Contact' }
      });

      const customerData = {
        name: 'John',
        familyname: 'Doe',
        customerNumber: 'WC-123',
        address: {
          street: 'Musterstraße 123',
          zip: '10115',
          city: 'Berlin',
          countryId: SEVDESK_CONSTANTS.COUNTRIES.GERMANY
        }
      };

      const result = await integration.createOrFindCustomer(customerData);

      expect(sevdeskService.searchContacts).toHaveBeenCalledWith('John Doe');
      expect(sevdeskService.createContact).toHaveBeenCalledWith({
        name: 'John',
        familyname: 'Doe',
        customerNumber: 'WC-123',
        description: 'WingClaim Kunde - Flugentschädigung',
        category: {
          id: SEVDESK_CONSTANTS.CONTACT_CATEGORIES.CUSTOMER,
          objectName: 'Category'
        }
      });
      expect(sevdeskService.createContactAddress).toHaveBeenCalled();
      expect(result).toEqual(mockContact);
    });

    it('sollte existierenden Kunden finden und zurückgeben', async () => {
      const existingContact = {
        id: 789,
        name: 'John',
        familyname: 'Doe',
        category: { id: 3, objectName: 'Category' }
      };

      // Mock: Existierenden Kontakt finden
      (sevdeskService.searchContacts as any).mockResolvedValue([existingContact]);

      const customerData = {
        name: 'John',
        familyname: 'Doe',
        customerNumber: 'WC-123'
      };

      const result = await integration.createOrFindCustomer(customerData);

      expect(sevdeskService.searchContacts).toHaveBeenCalledWith('John Doe');
      expect(sevdeskService.createContact).not.toHaveBeenCalled();
      expect(result).toEqual(existingContact);
    });
  });

  describe('Invoice Creation', () => {
    it('sollte komplette Entschädigungsrechnung erstellen', async () => {
      const mockContact = {
        id: 123,
        name: 'John',
        familyname: 'Doe',
        category: { id: 3, objectName: 'Category' }
      };

      const mockInvoiceResult = {
        invoice: {
          id: 456,
          invoiceNumber: 'RE-2024-001',
          contact: { id: 123, objectName: 'Contact' }
        },
        positions: [
          { id: 1, name: 'Flugentschädigung nach EU-Verordnung 261/2004', price: 600 },
          { id: 2, name: 'Servicegebühr WingClaim', price: 150 }
        ]
      };

      // Mock customer creation/finding
      (sevdeskService.searchContacts as any).mockResolvedValue([]);
      (sevdeskService.createContact as any).mockResolvedValue(mockContact);
      (sevdeskService.createContactAddress as any).mockResolvedValue({});

      // Mock invoice creation
      (sevdeskService.createCompleteInvoice as any).mockResolvedValue(mockInvoiceResult);

      const result = await integration.createCompensationInvoice(mockInvoiceData);

      expect(result.success).toBe(true);
      expect(result.invoiceId).toBe(456);
      expect(result.invoiceNumber).toBe('RE-2024-001');
      expect(result.contactId).toBe(123);

      // Verify invoice creation was called with correct data
      expect(sevdeskService.createCompleteInvoice).toHaveBeenCalledWith(
        expect.objectContaining({
          contact: { id: 123, objectName: 'Contact' },
          header: 'Flugentschädigung - WC-2024-001',
          addressName: 'John Doe',
          addressStreet: 'Musterstraße 123',
          addressZip: '10115',
          addressCity: 'Berlin'
        }),
        expect.arrayContaining([
          expect.objectContaining({
            name: 'Flugentschädigung nach EU-Verordnung 261/2004',
            price: 600,
            quantity: 1
          }),
          expect.objectContaining({
            name: 'Servicegebühr WingClaim',
            price: 150,
            quantity: 1
          })
        ])
      );
    });

    it('sollte Rechnung ohne Servicegebühr erstellen', async () => {
      const invoiceDataWithoutFee = {
        ...mockInvoiceData,
        serviceFee: 0,
        totalAmount: 600
      };

      const mockContact = {
        id: 123,
        name: 'John',
        familyname: 'Doe',
        category: { id: 3, objectName: 'Category' }
      };

      const mockInvoiceResult = {
        invoice: { id: 456, invoiceNumber: 'RE-2024-001' },
        positions: [{ id: 1, name: 'Flugentschädigung nach EU-Verordnung 261/2004', price: 600 }]
      };

      (sevdeskService.searchContacts as any).mockResolvedValue([]);
      (sevdeskService.createContact as any).mockResolvedValue(mockContact);
      (sevdeskService.createContactAddress as any).mockResolvedValue({});
      (sevdeskService.createCompleteInvoice as any).mockResolvedValue(mockInvoiceResult);

      const result = await integration.createCompensationInvoice(invoiceDataWithoutFee);

      expect(result.success).toBe(true);

      // Verify only one position was created (no service fee)
      expect(sevdeskService.createCompleteInvoice).toHaveBeenCalledWith(
        expect.any(Object),
        expect.arrayContaining([
          expect.objectContaining({
            name: 'Flugentschädigung nach EU-Verordnung 261/2004',
            price: 600
          })
        ])
      );

      // Verify positions array has only one item
      const [, positions] = (sevdeskService.createCompleteInvoice as any).mock.calls[0];
      expect(positions).toHaveLength(1);
    });

    it('sollte Fehler bei Rechnungserstellung handhaben', async () => {
      (sevdeskService.searchContacts as any).mockRejectedValue(new Error('API Error'));

      const result = await integration.createCompensationInvoice(mockInvoiceData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('API Error');
      expect(result.invoiceId).toBeUndefined();
    });
  });

  describe('Text Generation', () => {
    it('sollte korrekten Header-Text generieren', async () => {
      const mockContact = { id: 123, name: 'John', familyname: 'Doe' };
      const mockInvoiceResult = {
        invoice: { id: 456, invoiceNumber: 'RE-2024-001' },
        positions: []
      };

      (sevdeskService.searchContacts as any).mockResolvedValue([]);
      (sevdeskService.createContact as any).mockResolvedValue(mockContact);
      (sevdeskService.createContactAddress as any).mockResolvedValue({});
      (sevdeskService.createCompleteInvoice as any).mockResolvedValue(mockInvoiceResult);

      await integration.createCompensationInvoice(mockInvoiceData);

      const [invoicePayload] = (sevdeskService.createCompleteInvoice as any).mock.calls[0];
      
      expect(invoicePayload.headText).toContain('Flugnummer: LH123');
      expect(invoicePayload.headText).toContain('Flugdatum: 2024-01-15');
      expect(invoicePayload.headText).toContain('Strecke: FRA → JFK');
      expect(invoicePayload.headText).toContain('Airline: Lufthansa');
      expect(invoicePayload.headText).toContain('EU-Verordnung 261/2004');
    });

    it('sollte korrekten Positions-Text generieren', async () => {
      const mockContact = { id: 123, name: 'John', familyname: 'Doe' };
      const mockInvoiceResult = {
        invoice: { id: 456, invoiceNumber: 'RE-2024-001' },
        positions: []
      };

      (sevdeskService.searchContacts as any).mockResolvedValue([]);
      (sevdeskService.createContact as any).mockResolvedValue(mockContact);
      (sevdeskService.createContactAddress as any).mockResolvedValue({});
      (sevdeskService.createCompleteInvoice as any).mockResolvedValue(mockInvoiceResult);

      await integration.createCompensationInvoice(mockInvoiceData);

      const [, positions] = (sevdeskService.createCompleteInvoice as any).mock.calls[0];
      const firstPosition = positions[0];
      
      expect(firstPosition.text).toContain('Flug LH123 am 2024-01-15');
      expect(firstPosition.text).toContain('FRA → JFK');
      expect(firstPosition.text).toContain('Referenz: WC-2024-001');
    });
  });

  describe('Utility Methods', () => {
    it('sollte Verbindungstest durchführen', async () => {
      (sevdeskService.testConnection as any).mockResolvedValue(true);

      const result = await integration.testConnection();

      expect(result).toBe(true);
      expect(sevdeskService.testConnection).toHaveBeenCalled();
    });

    it('sollte Kundenrechnungen abrufen', async () => {
      const mockInvoices = [
        { id: 1, invoiceNumber: 'RE-001' },
        { id: 2, invoiceNumber: 'RE-002' }
      ];

      (sevdeskService.getInvoices as any).mockResolvedValue(mockInvoices);

      const result = await integration.getCustomerInvoices(123);

      expect(result).toEqual(mockInvoices);
      expect(sevdeskService.getInvoices).toHaveBeenCalledWith(123);
    });

    it('sollte Rechnungsdetails abrufen', async () => {
      const mockInvoice = { id: 456, invoiceNumber: 'RE-001' };
      const mockPositions = [
        { id: 1, name: 'Position 1', price: 100 },
        { id: 2, name: 'Position 2', price: 200 }
      ];

      (sevdeskService.getInvoice as any).mockResolvedValue(mockInvoice);
      (sevdeskService.getInvoicePositions as any).mockResolvedValue(mockPositions);

      const result = await integration.getInvoiceDetails(456);

      expect(result.invoice).toEqual(mockInvoice);
      expect(result.positions).toEqual(mockPositions);
      expect(sevdeskService.getInvoice).toHaveBeenCalledWith(456);
      expect(sevdeskService.getInvoicePositions).toHaveBeenCalledWith(456);
    });
  });

  describe('Error Scenarios', () => {
    it('sollte Fehler handhaben wenn Kunde nicht erstellt werden kann', async () => {
      (sevdeskService.searchContacts as any).mockResolvedValue([]);
      (sevdeskService.createContact as any).mockResolvedValue({ name: 'John' }); // No ID

      const result = await integration.createCompensationInvoice(mockInvoiceData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to create or find customer');
    });

    it('sollte Fehler bei SevDesk API-Problemen handhaben', async () => {
      (sevdeskService.searchContacts as any).mockRejectedValue(
        new Error('SevDesk API Error: Unauthorized (Code: 401)')
      );

      const result = await integration.createCompensationInvoice(mockInvoiceData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('SevDesk API Error: Unauthorized (Code: 401)');
    });
  });
});