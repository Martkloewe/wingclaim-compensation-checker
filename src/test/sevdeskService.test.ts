/**
 * Unit Tests für SevDesk Service
 * Testet die SevDesk API Integration
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { SevDeskService } from '../services/sevdeskService';
import { SEVDESK_CONSTANTS } from '../types/sevdesk';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('SevDeskService', () => {
  let sevdeskService: SevDeskService;
  const testApiKey = 'test-api-key-123';

  beforeEach(() => {
    sevdeskService = new SevDeskService(testApiKey);
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Constructor', () => {
    it('sollte Service mit API Key initialisieren', () => {
      expect(sevdeskService).toBeInstanceOf(SevDeskService);
    });
  });

  describe('API Request Handling', () => {
    it('sollte erfolgreiche GET Requests handhaben', async () => {
      const mockResponse = {
        objects: [
          {
            id: 1,
            name: 'Test Contact',
            category: { id: 3, objectName: 'Category' }
          }
        ]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await sevdeskService.getContact(1);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://my.sevdesk.de/api/v1/Contact/1',
        {
          method: 'GET',
          headers: {
            'Authorization': testApiKey,
            'Content-Type': 'application/json'
          }
        }
      );

      expect(result).toEqual(mockResponse.objects[0]);
    });

    it('sollte POST Requests mit Daten handhaben', async () => {
      const contactData = {
        name: 'John Doe',
        category: { id: 3, objectName: 'Category' }
      };

      const mockResponse = {
        objects: [{ id: 123, ...contactData }]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await sevdeskService.createContact(contactData);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://my.sevdesk.de/api/v1/Contact',
        {
          method: 'POST',
          headers: {
            'Authorization': testApiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(contactData)
        }
      );

      expect(result).toEqual(mockResponse.objects[0]);
    });

    it('sollte API Fehler bei createContact korrekt handhaben', async () => {
      const errorResponse = {
        error: {
          message: 'Invalid API key',
          code: 401
        }
      };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse
      });

      await expect(sevdeskService.createContact({
        name: 'Test',
        category: { id: 3, objectName: 'Category' }
      })).rejects.toThrow('SevDesk API Error: Invalid API key (Code: 401)');
    });

    it('sollte Netzwerk-Fehler bei createContact handhaben', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(sevdeskService.createContact({
        name: 'Test',
        category: { id: 3, objectName: 'Category' }
      })).rejects.toThrow('Network error');
    });
  });

  describe('Contact Management', () => {
    it('sollte Kontakt erstellen', async () => {
      const contactData = {
        name: 'Max Mustermann',
        familyname: 'Mustermann',
        category: {
          id: SEVDESK_CONSTANTS.CONTACT_CATEGORIES.CUSTOMER,
          objectName: 'Category'
        }
      };

      const mockResponse = {
        objects: [{ id: 456, ...contactData }]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await sevdeskService.createContact(contactData);

      expect(result.id).toBe(456);
      expect(result.name).toBe('Max Mustermann');
      expect(result.familyname).toBe('Mustermann');
    });

    it('sollte Kontakte suchen', async () => {
      const mockResponse = {
        objects: [
          { id: 1, name: 'John', familyname: 'Doe' },
          { id: 2, name: 'Jane', familyname: 'Doe' }
        ]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await sevdeskService.searchContacts('Doe');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://my.sevdesk.de/api/v1/Contact?name=Doe',
        expect.any(Object)
      );

      expect(result).toHaveLength(2);
      expect(result[0].familyname).toBe('Doe');
    });

    it('sollte Kontakt aktualisieren', async () => {
      const updateData = { name: 'Updated Name' };
      const mockResponse = {
        objects: [{ id: 1, name: 'Updated Name', familyname: 'Doe' }]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await sevdeskService.updateContact(1, updateData);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://my.sevdesk.de/api/v1/Contact/1',
        {
          method: 'PUT',
          headers: {
            'Authorization': testApiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(updateData)
        }
      );

      expect(result.name).toBe('Updated Name');
    });
  });

  describe('Invoice Management', () => {
    it('sollte Rechnung erstellen', async () => {
      const invoiceData = {
        contact: { id: 1, objectName: 'Contact' },
        invoiceDate: '2024-01-15',
        createUser: { id: 1, objectName: 'SevUser' },
        contactPerson: { id: 1, objectName: 'SevUser' }
      };

      const mockResponse = {
        objects: [{ id: 789, invoiceNumber: 'RE-2024-001', ...invoiceData }]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await sevdeskService.createInvoice(invoiceData);

      expect(result.id).toBe(789);
      expect(result.invoiceNumber).toBe('RE-2024-001');
    });

    it('sollte Rechnungen abrufen', async () => {
      const mockResponse = {
        objects: [
          { id: 1, invoiceNumber: 'RE-001' },
          { id: 2, invoiceNumber: 'RE-002' }
        ]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await sevdeskService.getInvoices(undefined, 10);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://my.sevdesk.de/api/v1/Invoice?limit=10',
        expect.any(Object)
      );

      expect(result).toHaveLength(2);
    });

    it('sollte Rechnungen für spezifischen Kontakt abrufen', async () => {
      const mockResponse = { objects: [] };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      await sevdeskService.getInvoices(123, 20);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://my.sevdesk.de/api/v1/Invoice?limit=20&contact[id]=123',
        expect.any(Object)
      );
    });
  });

  describe('Invoice Position Management', () => {
    it('sollte Rechnungsposition erstellen', async () => {
      const positionData = {
        invoice: { id: 1, objectName: 'Invoice' },
        name: 'Test Service',
        quantity: 1,
        price: 100.00,
        unity: { id: 6, objectName: 'Unity' }
      };

      const mockResponse = {
        objects: [{ id: 999, ...positionData }]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await sevdeskService.createInvoicePosition(positionData);

      expect(result.id).toBe(999);
      expect(result.name).toBe('Test Service');
      expect(result.price).toBe(100.00);
    });

    it('sollte Rechnungspositionen abrufen', async () => {
      const mockResponse = {
        objects: [
          { id: 1, name: 'Position 1', price: 50 },
          { id: 2, name: 'Position 2', price: 75 }
        ]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await sevdeskService.getInvoicePositions(123);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://my.sevdesk.de/api/v1/InvoicePos?invoice[id]=123',
        expect.any(Object)
      );

      expect(result).toHaveLength(2);
    });
  });

  describe('Complete Invoice Creation', () => {
    it('sollte komplette Rechnung mit Positionen erstellen', async () => {
      const invoiceData = {
        contact: { id: 1, objectName: 'Contact' },
        invoiceDate: '2024-01-15',
        createUser: { id: 1, objectName: 'SevUser' },
        contactPerson: { id: 1, objectName: 'SevUser' }
      };

      const positions = [
        {
          name: 'Service 1',
          quantity: 1,
          price: 100,
          unity: { id: 6, objectName: 'Unity' }
        },
        {
          name: 'Service 2',
          quantity: 2,
          price: 50,
          unity: { id: 6, objectName: 'Unity' }
        }
      ];

      // Mock invoice creation
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          objects: [{ id: 123, invoiceNumber: 'RE-001', ...invoiceData }]
        })
      });

      // Mock position creation (called twice)
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          objects: [{ id: 1, ...positions[0], invoice: { id: 123, objectName: 'Invoice' } }]
        })
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          objects: [{ id: 2, ...positions[1], invoice: { id: 123, objectName: 'Invoice' } }]
        })
      });

      const result = await sevdeskService.createCompleteInvoice(invoiceData, positions);

      expect(result.invoice.id).toBe(123);
      expect(result.positions).toHaveLength(2);
      expect(mockFetch).toHaveBeenCalledTimes(3); // 1 invoice + 2 positions
    });
  });

  describe('Connection Test', () => {
    it('sollte erfolgreiche Verbindung testen', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ objects: [] })
      });

      const result = await sevdeskService.testConnection();

      expect(result).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://my.sevdesk.de/api/v1/Contact?limit=1',
        expect.any(Object)
      );
    });

    it('sollte fehlgeschlagene Verbindung erkennen', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Connection failed'));

      const result = await sevdeskService.testConnection();

      expect(result).toBe(false);
    });
  });

  describe('Error Handling', () => {
    it('sollte null zurückgeben bei nicht gefundenem Kontakt', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          error: { message: 'Contact not found', code: 404 }
        })
      });

      const result = await sevdeskService.getContact(999);

      expect(result).toBe(null);
    });

    it('sollte null zurückgeben bei nicht gefundener Rechnung', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          error: { message: 'Invoice not found', code: 404 }
        })
      });

      const result = await sevdeskService.getInvoice(999);

      expect(result).toBe(null);
    });

    it('sollte Fehler werfen wenn Kontakt-Erstellung fehlschlägt', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ objects: [] }) // Empty response
      });

      await expect(sevdeskService.createContact({
        name: 'Test',
        category: { id: 3, objectName: 'Category' }
      })).rejects.toThrow('Failed to create contact');
    });
  });
});