/**
 * Performance Benchmarking Tests
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { performance } from 'perf_hooks';
import { DistanceCalculator } from '@/services/distanceCalculator';
import { CompensationRulesEngine } from '@/services/compensationRulesEngine';
import { DatabaseService } from '@/services/database';
import { PDFGenerator } from '@/services/pdfGenerator';
import { allTestCases, mockAirportData } from './test-data-sets';

// Performance-Metriken
interface PerformanceMetrics {
  operation: string;
  duration: number;
  iterations: number;
  averageTime: number;
  minTime: number;
  maxTime: number;
  memoryUsage?: number;
}

const measurePerformance = async (
  operation: string,
  fn: () => Promise<unknown> | unknown,
  iterations: number = 100
): Promise<PerformanceMetrics> => {
  const times: number[] = [];
  const startMemory = process.memoryUsage().heapUsed;

  // Warm-up
  for (let i = 0; i < 5; i++) {
    await fn();
  }

  // Eigentliche Messungen
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    await fn();
    const end = performance.now();
    times.push(end - start);
  }

  const endMemory = process.memoryUsage().heapUsed;
  const totalTime = times.reduce((sum, time) => sum + time, 0);

  return {
    operation,
    duration: totalTime,
    iterations,
    averageTime: totalTime / iterations,
    minTime: Math.min(...times),
    maxTime: Math.max(...times),
    memoryUsage: endMemory - startMemory
  };
};

describe('Performance Benchmarks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Entfernungsberechnung Performance', () => {
    it('sollte Haversine-Berechnung unter 1ms durchführen', async () => {
      const testCoordinates = [
        { lat: 50.0379, lng: 8.5622 }, // Frankfurt
        { lat: 40.6413, lng: -73.7781 } // JFK
      ];

      const metrics = await measurePerformance(
        'Haversine Distance Calculation',
        () => {
          return DistanceCalculator.calculateHaversineDistance(
            testCoordinates[0],
            testCoordinates[1]
          );
        },
        1000
      );

      console.log('Entfernungsberechnung Metriken:', metrics);

      expect(metrics.averageTime).toBeLessThan(1); // Unter 1ms
      expect(metrics.maxTime).toBeLessThan(5); // Max 5ms
    });

    it('sollte Batch-Entfernungsberechnungen effizient durchführen', async () => {
      const coordinatePairs = allTestCases.map(testCase => ({
        departure: testCase.departureAirport.coordinates,
        arrival: testCase.arrivalAirport.coordinates
      }));

      const metrics = await measurePerformance(
        'Batch Distance Calculations',
        () => {
          return coordinatePairs.map(pair => 
            DistanceCalculator.calculateHaversineDistance(pair.departure, pair.arrival)
          );
        },
        100
      );

      console.log('Batch-Entfernungsberechnung Metriken:', metrics);

      expect(metrics.averageTime).toBeLessThan(50); // Unter 50ms für alle Testfälle
    });
  });

  describe('Rules Engine Performance', () => {
    it('sollte Gesetzesbestimmung unter 1ms durchführen', async () => {
      const testCase = allTestCases[0];

      const metrics = await measurePerformance(
        'Law Determination',
        () => {
          return CompensationRulesEngine.determineApplicableLaw(
            testCase.airline,
            {
              departure: testCase.departureAirport,
              arrival: testCase.arrivalAirport
            }
          );
        },
        1000
      );

      console.log('Gesetzesbestimmung Metriken:', metrics);

      expect(metrics.averageTime).toBeLessThan(1); // Unter 1ms
    });

    it('sollte Entschädigungsberechnung unter 5ms durchführen', async () => {
      const testCase = allTestCases[0];
      const flightData = {
        departureAirport: testCase.departureAirport,
        arrivalAirport: testCase.arrivalAirport,
        airline: testCase.airline,
        flightDate: new Date(testCase.flightDate),
        problemType: testCase.problemType,
        additionalDetails: testCase.additionalDetails,
        distance: testCase.expectedDistance,
        applicableLaw: testCase.expectedLaw as any
      };

      const metrics = await measurePerformance(
        'Compensation Calculation',
        () => {
          return CompensationRulesEngine.calculateCompensation(flightData);
        },
        1000
      );

      console.log('Entschädigungsberechnung Metriken:', metrics);

      expect(metrics.averageTime).toBeLessThan(5); // Unter 5ms
    });

    it('sollte Batch-Entschädigungsberechnungen effizient durchführen', async () => {
      const flightDataBatch = allTestCases.map(testCase => ({
        departureAirport: testCase.departureAirport,
        arrivalAirport: testCase.arrivalAirport,
        airline: testCase.airline,
        flightDate: new Date(testCase.flightDate),
        problemType: testCase.problemType,
        additionalDetails: testCase.additionalDetails,
        distance: testCase.expectedDistance,
        applicableLaw: testCase.expectedLaw as any
      }));

      const metrics = await measurePerformance(
        'Batch Compensation Calculations',
        () => {
          return flightDataBatch.map(flightData => 
            CompensationRulesEngine.calculateCompensation(flightData)
          );
        },
        50
      );

      console.log('Batch-Entschädigungsberechnung Metriken:', metrics);

      expect(metrics.averageTime).toBeLessThan(100); // Unter 100ms für alle Testfälle
    });
  });

  describe('Database Performance', () => {
    beforeEach(() => {
      // Mock IndexedDB
      global.indexedDB = {
        open: vi.fn().mockReturnValue({
          onsuccess: null,
          onerror: null,
          result: {
            createObjectStore: vi.fn(),
            transaction: vi.fn().mockReturnValue({
              objectStore: vi.fn().mockReturnValue({
                add: vi.fn(),
                get: vi.fn().mockReturnValue({ onsuccess: null }),
                getAll: vi.fn().mockReturnValue({ 
                  onsuccess: null,
                  result: mockAirportData
                }),
                createIndex: vi.fn()
              })
            })
          }
        })
      } as any;
    });

    it('sollte Flughafen-Suche unter 10ms durchführen', async () => {
      const metrics = await measurePerformance(
        'Airport Search',
        async () => {
          return DatabaseService.searchAirports('FRA');
        },
        100
      );

      console.log('Flughafen-Suche Metriken:', metrics);

      expect(metrics.averageTime).toBeLessThan(10); // Unter 10ms
    });

    it('sollte Fluggesellschaft-Suche unter 10ms durchführen', async () => {
      const metrics = await measurePerformance(
        'Airline Search',
        async () => {
          return DatabaseService.searchAirlines('LH');
        },
        100
      );

      console.log('Fluggesellschaft-Suche Metriken:', metrics);

      expect(metrics.averageTime).toBeLessThan(10); // Unter 10ms
    });

    it('sollte Datenbank-Initialisierung unter 1000ms durchführen', async () => {
      const metrics = await measurePerformance(
        'Database Initialization',
        async () => {
          return DatabaseService.initialize();
        },
        10
      );

      console.log('Datenbank-Initialisierung Metriken:', metrics);

      expect(metrics.averageTime).toBeLessThan(1000); // Unter 1s
    });
  });

  describe('PDF Generation Performance', () => {
    it('sollte PDF-Generierung unter 2000ms durchführen', async () => {
      const testCase = allTestCases[0];
      const claimData = {
        flightData: {
          departureAirport: testCase.departureAirport,
          arrivalAirport: testCase.arrivalAirport,
          airline: testCase.airline,
          flightDate: new Date(testCase.flightDate),
          problemType: testCase.problemType,
          additionalDetails: testCase.additionalDetails
        },
        eligibilityResult: {
          eligible: testCase.expectedEligible,
          compensationAmount: testCase.expectedCompensation,
          currency: testCase.expectedCurrency,
          reasoning: 'Test reasoning',
          distanceBand: testCase.expectedDistanceBand
        },
        distance: testCase.expectedDistance,
        applicableLaw: testCase.expectedLaw
      };

      const metrics = await measurePerformance(
        'PDF Generation',
        async () => {
          return PDFGenerator.generateClaimPDF(claimData);
        },
        10
      );

      console.log('PDF-Generierung Metriken:', metrics);

      expect(metrics.averageTime).toBeLessThan(2000); // Unter 2s
      expect(metrics.maxTime).toBeLessThan(5000); // Max 5s
    });

    it('sollte PDF-Größe unter 500KB bleiben', async () => {
      const testCase = allTestCases[0];
      const claimData = {
        flightData: {
          departureAirport: testCase.departureAirport,
          arrivalAirport: testCase.arrivalAirport,
          airline: testCase.airline,
          flightDate: new Date(testCase.flightDate),
          problemType: testCase.problemType,
          additionalDetails: testCase.additionalDetails
        },
        eligibilityResult: {
          eligible: testCase.expectedEligible,
          compensationAmount: testCase.expectedCompensation,
          currency: testCase.expectedCurrency,
          reasoning: 'Test reasoning',
          distanceBand: testCase.expectedDistanceBand
        },
        distance: testCase.expectedDistance,
        applicableLaw: testCase.expectedLaw
      };

      const pdfBytes = await PDFGenerator.generateClaimPDF(claimData);
      const pdfSizeKB = pdfBytes.length / 1024;

      console.log(`PDF-Größe: ${pdfSizeKB.toFixed(2)} KB`);

      expect(pdfSizeKB).toBeLessThan(500); // Unter 500KB
    });
  });

  describe('Memory Usage Tests', () => {
    it('sollte Memory Leaks bei wiederholten Operationen vermeiden', async () => {
      const initialMemory = process.memoryUsage().heapUsed;
      
      // 1000 Operationen durchführen
      for (let i = 0; i < 1000; i++) {
        const testCase = allTestCases[i % allTestCases.length];
        
        // Entfernungsberechnung
        DistanceCalculator.calculateHaversineDistance(
          testCase.departureAirport.coordinates,
          testCase.arrivalAirport.coordinates
        );
        
        // Entschädigungsberechnung
        const flightData = {
          departureAirport: testCase.departureAirport,
          arrivalAirport: testCase.arrivalAirport,
          airline: testCase.airline,
          flightDate: new Date(testCase.flightDate),
          problemType: testCase.problemType,
          additionalDetails: testCase.additionalDetails,
          distance: testCase.expectedDistance,
          applicableLaw: testCase.expectedLaw as any
        };
        
        CompensationRulesEngine.calculateCompensation(flightData);
      }

      // Garbage Collection forcieren (falls verfügbar)
      if (global.gc) {
        global.gc();
      }

      const finalMemory = process.memoryUsage().heapUsed;
      const memoryIncrease = (finalMemory - initialMemory) / 1024 / 1024; // MB

      console.log(`Memory-Anstieg nach 1000 Operationen: ${memoryIncrease.toFixed(2)} MB`);

      expect(memoryIncrease).toBeLessThan(50); // Unter 50MB Anstieg
    });

    it('sollte große Datensätze effizient verarbeiten', async () => {
      const largeDataset = Array(10000).fill(null).map((_, index) => ({
        ...allTestCases[index % allTestCases.length],
        id: `large-dataset-${index}`
      }));

      const startMemory = process.memoryUsage().heapUsed;
      const startTime = performance.now();

      // Alle Datensätze verarbeiten
      const results = largeDataset.map(testCase => {
        const distance = DistanceCalculator.calculateHaversineDistance(
          testCase.departureAirport.coordinates,
          testCase.arrivalAirport.coordinates
        );

        const flightData = {
          departureAirport: testCase.departureAirport,
          arrivalAirport: testCase.arrivalAirport,
          airline: testCase.airline,
          flightDate: new Date(testCase.flightDate),
          problemType: testCase.problemType,
          additionalDetails: testCase.additionalDetails,
          distance: distance,
          applicableLaw: testCase.expectedLaw as any
        };

        return CompensationRulesEngine.calculateCompensation(flightData);
      });

      const endTime = performance.now();
      const endMemory = process.memoryUsage().heapUsed;

      const processingTime = endTime - startTime;
      const memoryUsage = (endMemory - startMemory) / 1024 / 1024; // MB

      console.log(`Verarbeitung von 10.000 Datensätzen:`);
      console.log(`Zeit: ${processingTime.toFixed(2)}ms`);
      console.log(`Memory: ${memoryUsage.toFixed(2)}MB`);
      console.log(`Durchsatz: ${(largeDataset.length / processingTime * 1000).toFixed(0)} Operationen/s`);

      expect(processingTime).toBeLessThan(10000); // Unter 10s
      expect(memoryUsage).toBeLessThan(100); // Unter 100MB
      expect(results.length).toBe(largeDataset.length);
    });
  });

  describe('Concurrent Operations', () => {
    it('sollte parallele Berechnungen effizient handhaben', async () => {
      const testCases = allTestCases.slice(0, 10);
      
      const startTime = performance.now();

      // Parallele Ausführung
      const parallelResults = await Promise.all(
        testCases.map(async (testCase) => {
          const distance = DistanceCalculator.calculateHaversineDistance(
            testCase.departureAirport.coordinates,
            testCase.arrivalAirport.coordinates
          );

          const flightData = {
            departureAirport: testCase.departureAirport,
            arrivalAirport: testCase.arrivalAirport,
            airline: testCase.airline,
            flightDate: new Date(testCase.flightDate),
            problemType: testCase.problemType,
            additionalDetails: testCase.additionalDetails,
            distance: distance,
            applicableLaw: testCase.expectedLaw as any
          };

          return CompensationRulesEngine.calculateCompensation(flightData);
        })
      );

      const parallelTime = performance.now() - startTime;

      // Sequenzielle Ausführung zum Vergleich
      const sequentialStartTime = performance.now();
      
      const sequentialResults = [];
      for (const testCase of testCases) {
        const distance = DistanceCalculator.calculateHaversineDistance(
          testCase.departureAirport.coordinates,
          testCase.arrivalAirport.coordinates
        );

        const flightData = {
          departureAirport: testCase.departureAirport,
          arrivalAirport: testCase.arrivalAirport,
          airline: testCase.airline,
          flightDate: new Date(testCase.flightDate),
          problemType: testCase.problemType,
          additionalDetails: testCase.additionalDetails,
          distance: distance,
          applicableLaw: testCase.expectedLaw as any
        };

        sequentialResults.push(CompensationRulesEngine.calculateCompensation(flightData));
      }

      const sequentialTime = performance.now() - sequentialStartTime;

      console.log(`Parallele Ausführung: ${parallelTime.toFixed(2)}ms`);
      console.log(`Sequenzielle Ausführung: ${sequentialTime.toFixed(2)}ms`);
      console.log(`Speedup: ${(sequentialTime / parallelTime).toFixed(2)}x`);

      expect(parallelResults.length).toBe(testCases.length);
      expect(sequentialResults.length).toBe(testCases.length);
      
      // Parallele Ausführung sollte nicht signifikant langsamer sein
      // (bei CPU-bound Operationen kann sie sogar gleich schnell sein)
      expect(parallelTime).toBeLessThan(sequentialTime * 2);
    });
  });

  describe('Performance Regression Tests', () => {
    it('sollte Performance-Baselines einhalten', async () => {
      const baselines = {
        distanceCalculation: 1, // ms
        lawDetermination: 1, // ms
        compensationCalculation: 5, // ms
        airportSearch: 10, // ms
        pdfGeneration: 2000 // ms
      };

      // Entfernungsberechnung
      const distanceMetrics = await measurePerformance(
        'Distance Calculation Baseline',
        () => DistanceCalculator.calculateHaversineDistance(
          { latitude: 50.0379, longitude: 8.5622 },
          { latitude: 40.6413, longitude: -73.7781 }
        ),
        100
      );

      // Gesetzesbestimmung
      const lawMetrics = await measurePerformance(
        'Law Determination Baseline',
        () => CompensationRulesEngine.determineApplicableLaw(
          { iataCode: 'LH', name: 'Lufthansa', country: 'Germany' },
          {
            departure: { country: 'Germany' },
            arrival: { country: 'United States' }
          } as any
        ),
        100
      );

      console.log('Performance Baselines:');
      console.log(`Entfernungsberechnung: ${distanceMetrics.averageTime.toFixed(2)}ms (Baseline: ${baselines.distanceCalculation}ms)`);
      console.log(`Gesetzesbestimmung: ${lawMetrics.averageTime.toFixed(2)}ms (Baseline: ${baselines.lawDetermination}ms)`);

      expect(distanceMetrics.averageTime).toBeLessThan(baselines.distanceCalculation);
      expect(lawMetrics.averageTime).toBeLessThan(baselines.lawDetermination);
    });
  });
});