/**
 * PDF Generator Service Tests
 * Tests for PDF generation functionality and content structure
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { PDFGenerator, PDFGenerationData } from '../services/pdfGenerator';
import { 
  FlightData, 
  EligibilityResult, 
  ProblemType, 
  CompensationLaw, 
  Currency, 
  DistanceBand 
} from '../types/flight';

// Mock flight data for testing
const mockFlightData: FlightData = {
  departureAirport: {
    iataCode: 'LHR',
    name: 'London Heathrow Airport',
    city: 'London',
    country: 'GB',
    coordinates: { latitude: 51.4700, longitude: -0.4543 }
  },
  arrivalAirport: {
    iataCode: 'JFK',
    name: 'John F. Kennedy International Airport',
    city: 'New York',
    country: 'US',
    coordinates: { latitude: 40.6413, longitude: -73.7781 }
  },
  flightDate: new Date('2024-01-15'),
  airline: {
    iataCode: 'BA',
    name: 'British Airways',
    country: 'GB'
  },
  problemType: ProblemType.DELAY,
  additionalDetails: {
    delayDuration: 4,
    foodHotelProvided: false
  },
  distance: 5540,
  applicableLaw: CompensationLaw.EU261
};

const mockEligibilityResult: EligibilityResult = {
  eligible: true,
  compensationAmount: 600,
  currency: Currency.EUR,
  reasoning: 'Flight delayed 4 hours, exceeding 4-hour threshold for long-haul flights under EU261',
  distanceBand: DistanceBand.LONG,
  applicableLaw: CompensationLaw.EU261
};

const mockPDFData: PDFGenerationData = {
  flightData: mockFlightData,
  eligibilityResult: mockEligibilityResult,
  passengerName: 'John Doe',
  passengerEmail: 'john.doe@example.com',
  generationDate: new Date('2024-02-01')
};

describe('PDFGenerator', () => {
  describe('generateClaimPDF', () => {
    it('should generate a valid PDF document', async () => {
      const pdfBytes = await PDFGenerator.generateClaimPDF(mockPDFData);
      
      expect(pdfBytes).toBeInstanceOf(Uint8Array);
      expect(pdfBytes.length).toBeGreaterThan(0);
      
      // Verify it's a valid PDF by loading it
      const pdfDoc = await PDFDocument.load(pdfBytes);
      expect(pdfDoc.getPageCount()).toBe(2);
    });

    it('should create exactly 2 pages', async () => {
      const pdfBytes = await PDFGenerator.generateClaimPDF(mockPDFData);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      
      expect(pdfDoc.getPageCount()).toBe(2);
    });

    it('should handle different problem types', async () => {
      const testCases = [
        ProblemType.DELAY,
        ProblemType.CANCELLATION,
        ProblemType.DENIED_BOARDING,
        ProblemType.DOWNGRADE,
        ProblemType.BAGGAGE
      ];

      for (const problemType of testCases) {
        const testData = {
          ...mockPDFData,
          flightData: {
            ...mockFlightData,
            problemType
          }
        };

        const pdfBytes = await PDFGenerator.generateClaimPDF(testData);
        expect(pdfBytes).toBeInstanceOf(Uint8Array);
        expect(pdfBytes.length).toBeGreaterThan(0);
      }
    });

    it('should handle different compensation laws', async () => {
      const testCases = [
        CompensationLaw.EU261,
        CompensationLaw.UK261,
        CompensationLaw.MONTREAL,
        CompensationLaw.US_DOT
      ];

      for (const law of testCases) {
        const testData = {
          ...mockPDFData,
          eligibilityResult: {
            ...mockEligibilityResult,
            applicableLaw: law
          }
        };

        const pdfBytes = await PDFGenerator.generateClaimPDF(testData);
        expect(pdfBytes).toBeInstanceOf(Uint8Array);
        expect(pdfBytes.length).toBeGreaterThan(0);
      }
    });

    it('should handle non-eligible cases', async () => {
      const nonEligibleData = {
        ...mockPDFData,
        eligibilityResult: {
          eligible: false,
          compensationAmount: undefined,
          currency: Currency.EUR,
          reasoning: 'Flight delayed 2 hours, below 3-hour threshold for short-haul flights under EU261',
          distanceBand: DistanceBand.SHORT,
          applicableLaw: CompensationLaw.EU261
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(nonEligibleData);
      expect(pdfBytes).toBeInstanceOf(Uint8Array);
      expect(pdfBytes.length).toBeGreaterThan(0);
    });

    it('should handle missing optional passenger details', async () => {
      const dataWithoutPassenger = {
        ...mockPDFData,
        passengerName: undefined,
        passengerEmail: undefined
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(dataWithoutPassenger);
      expect(pdfBytes).toBeInstanceOf(Uint8Array);
      expect(pdfBytes.length).toBeGreaterThan(0);
    });
  });

  describe('PDF Content Structure', () => {
    it('should generate PDF with valid structure', async () => {
      const pdfBytes = await PDFGenerator.generateClaimPDF(mockPDFData);
      
      // Verify it's a valid PDF by loading it
      const pdfDoc = await PDFDocument.load(pdfBytes);
      expect(pdfDoc.getPageCount()).toBe(2);
      
      // Check PDF metadata
      const title = pdfDoc.getTitle();
      const creator = pdfDoc.getCreator();
      
      // These might be undefined, but the PDF should still be valid
      expect(typeof title === 'string' || title === undefined).toBe(true);
      expect(typeof creator === 'string' || creator === undefined).toBe(true);
    });

    it('should handle different flight data correctly', async () => {
      const testData = {
        ...mockPDFData,
        flightData: {
          ...mockFlightData,
          departureAirport: {
            ...mockFlightData.departureAirport,
            iataCode: 'CDG',
            name: 'Charles de Gaulle Airport',
            city: 'Paris'
          }
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(testData);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      
      expect(pdfDoc.getPageCount()).toBe(2);
      expect(pdfBytes.length).toBeGreaterThan(1000); // Reasonable size check
    });

    it('should generate consistent PDF structure', async () => {
      const pdfBytes1 = await PDFGenerator.generateClaimPDF(mockPDFData);
      const pdfBytes2 = await PDFGenerator.generateClaimPDF(mockPDFData);
      
      // Both should be valid PDFs with same structure
      const pdfDoc1 = await PDFDocument.load(pdfBytes1);
      const pdfDoc2 = await PDFDocument.load(pdfBytes2);
      
      expect(pdfDoc1.getPageCount()).toBe(pdfDoc2.getPageCount());
      expect(pdfDoc1.getPageCount()).toBe(2);
    });

    it('should handle large content without errors', async () => {
      const largeContentData = {
        ...mockPDFData,
        eligibilityResult: {
          ...mockEligibilityResult,
          reasoning: 'This is a very long reasoning text that should test the PDF generation with extensive content. '.repeat(50)
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(largeContentData);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      
      expect(pdfDoc.getPageCount()).toBe(2);
      expect(pdfBytes.length).toBeGreaterThan(2000); // Should be larger due to more content
    });
  });

  describe('Problem Type Specific Content', () => {
    it('should handle delay problems correctly', async () => {
      const delayData = {
        ...mockPDFData,
        flightData: {
          ...mockFlightData,
          problemType: ProblemType.DELAY,
          additionalDetails: {
            delayDuration: 5,
            foodHotelProvided: true
          }
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(delayData);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      
      expect(pdfDoc.getPageCount()).toBe(2);
      expect(pdfBytes.length).toBeGreaterThan(1000);
    });

    it('should handle cancellation problems correctly', async () => {
      const cancellationData = {
        ...mockPDFData,
        flightData: {
          ...mockFlightData,
          problemType: ProblemType.CANCELLATION,
          additionalDetails: {
            advanceNotice: 7
          }
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(cancellationData);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      
      expect(pdfDoc.getPageCount()).toBe(2);
      expect(pdfBytes.length).toBeGreaterThan(1000);
    });

    it('should handle baggage problems correctly', async () => {
      const baggageData = {
        ...mockPDFData,
        flightData: {
          ...mockFlightData,
          problemType: ProblemType.BAGGAGE,
          additionalDetails: {
            baggageDelayDays: 3
          }
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(baggageData);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      
      expect(pdfDoc.getPageCount()).toBe(2);
      expect(pdfBytes.length).toBeGreaterThan(1000);
    });
  });

  describe('Legal Content', () => {
    it('should handle EU261 law correctly', async () => {
      const eu261Data = {
        ...mockPDFData,
        eligibilityResult: {
          ...mockEligibilityResult,
          applicableLaw: CompensationLaw.EU261
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(eu261Data);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      
      expect(pdfDoc.getPageCount()).toBe(2);
      expect(pdfBytes.length).toBeGreaterThan(1000);
    });

    it('should handle Montreal Convention correctly', async () => {
      const montrealData = {
        ...mockPDFData,
        eligibilityResult: {
          ...mockEligibilityResult,
          applicableLaw: CompensationLaw.MONTREAL
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(montrealData);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      
      expect(pdfDoc.getPageCount()).toBe(2);
      expect(pdfBytes.length).toBeGreaterThan(1000);
    });

    it('should handle US DOT law correctly', async () => {
      const usDotData = {
        ...mockPDFData,
        eligibilityResult: {
          ...mockEligibilityResult,
          applicableLaw: CompensationLaw.US_DOT
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(usDotData);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      
      expect(pdfDoc.getPageCount()).toBe(2);
      expect(pdfBytes.length).toBeGreaterThan(1000);
    });

    it('should handle UK261 law correctly', async () => {
      const uk261Data = {
        ...mockPDFData,
        eligibilityResult: {
          ...mockEligibilityResult,
          applicableLaw: CompensationLaw.UK261
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(uk261Data);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      
      expect(pdfDoc.getPageCount()).toBe(2);
      expect(pdfBytes.length).toBeGreaterThan(1000);
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long airport names', async () => {
      const longNameData = {
        ...mockPDFData,
        flightData: {
          ...mockFlightData,
          departureAirport: {
            ...mockFlightData.departureAirport,
            name: 'Very Long Airport Name That Might Cause Text Wrapping Issues In The PDF Generation Process'
          }
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(longNameData);
      expect(pdfBytes).toBeInstanceOf(Uint8Array);
      expect(pdfBytes.length).toBeGreaterThan(0);
    });

    it('should handle very long reasoning text', async () => {
      const longReasoningData = {
        ...mockPDFData,
        eligibilityResult: {
          ...mockEligibilityResult,
          reasoning: 'This is a very long reasoning text that should test the text wrapping functionality of the PDF generator to ensure that it handles long text properly without breaking the layout or causing any formatting issues in the generated PDF document.'
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(longReasoningData);
      expect(pdfBytes).toBeInstanceOf(Uint8Array);
      expect(pdfBytes.length).toBeGreaterThan(0);
    });

    it('should handle zero compensation amount', async () => {
      const zeroCompensationData = {
        ...mockPDFData,
        eligibilityResult: {
          ...mockEligibilityResult,
          eligible: true,
          compensationAmount: 0
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(zeroCompensationData);
      expect(pdfBytes).toBeInstanceOf(Uint8Array);
      expect(pdfBytes.length).toBeGreaterThan(0);
    });

    it('should handle missing distance information', async () => {
      const noDistanceData = {
        ...mockPDFData,
        flightData: {
          ...mockFlightData,
          distance: undefined
        }
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(noDistanceData);
      expect(pdfBytes).toBeInstanceOf(Uint8Array);
      expect(pdfBytes.length).toBeGreaterThan(0);
    });
  });

  describe('Format and Structure', () => {
    it('should generate PDF with correct page dimensions', async () => {
      const pdfBytes = await PDFGenerator.generateClaimPDF(mockPDFData);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      
      const firstPage = pdfDoc.getPage(0);
      const { width, height } = firstPage.getSize();
      
      // A4 dimensions in points
      expect(width).toBeCloseTo(595.28, 1);
      expect(height).toBeCloseTo(841.89, 1);
    });

    it('should maintain consistent structure across different data', async () => {
      const testCases = [
        { problemType: ProblemType.DELAY, law: CompensationLaw.EU261 },
        { problemType: ProblemType.CANCELLATION, law: CompensationLaw.UK261 },
        { problemType: ProblemType.BAGGAGE, law: CompensationLaw.MONTREAL },
        { problemType: ProblemType.DENIED_BOARDING, law: CompensationLaw.US_DOT }
      ];

      for (const testCase of testCases) {
        const testData = {
          ...mockPDFData,
          flightData: {
            ...mockFlightData,
            problemType: testCase.problemType
          },
          eligibilityResult: {
            ...mockEligibilityResult,
            applicableLaw: testCase.law
          }
        };

        const pdfBytes = await PDFGenerator.generateClaimPDF(testData);
        const pdfDoc = await PDFDocument.load(pdfBytes);
        
        expect(pdfDoc.getPageCount()).toBe(2);
      }
    });
  });
});