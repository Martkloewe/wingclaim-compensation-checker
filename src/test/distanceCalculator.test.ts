/**
 * Unit tests for DistanceCalculator service
 * Tests Haversine formula accuracy and distance band categorization
 */

import { describe, it, expect } from 'vitest';
import { DistanceCalculator } from '../services/distanceCalculator';
import { Coordinates, DistanceBand } from '../types/flight';

describe('DistanceCalculator', () => {
  describe('calculateHaversineDistance', () => {
    it('should calculate distance between London and Paris correctly', () => {
      // London Heathrow (LHR): 51.4700° N, 0.4543° W
      const london: Coordinates = { latitude: 51.4700, longitude: -0.4543 };
      // Paris Charles de Gaulle (CDG): 49.0097° N, 2.5479° E
      const paris: Coordinates = { latitude: 49.0097, longitude: 2.5479 };
      
      const distance = DistanceCalculator.calculateHaversineDistance(london, paris);
      
      // Expected distance is approximately 347 km
      expect(distance).toBeCloseTo(347, 0);
    });

    it('should calculate distance between New York and Los Angeles correctly', () => {
      // New York JFK: 40.6413° N, 73.7781° W
      const newYork: Coordinates = { latitude: 40.6413, longitude: -73.7781 };
      // Los Angeles LAX: 33.9425° N, 118.4081° W
      const losAngeles: Coordinates = { latitude: 33.9425, longitude: -118.4081 };
      
      const distance = DistanceCalculator.calculateHaversineDistance(newYork, losAngeles);
      
      // Expected distance is approximately 3974 km
      expect(distance).toBeCloseTo(3974, 0);
    });

    it('should calculate distance between Tokyo and Sydney correctly', () => {
      // Tokyo Haneda (HND): 35.5494° N, 139.7798° E
      const tokyo: Coordinates = { latitude: 35.5494, longitude: 139.7798 };
      // Sydney Kingsford Smith (SYD): 33.9399° S, 151.1753° E
      const sydney: Coordinates = { latitude: -33.9399, longitude: 151.1753 };
      
      const distance = DistanceCalculator.calculateHaversineDistance(tokyo, sydney);
      
      // Expected distance is approximately 7817 km
      expect(distance).toBeCloseTo(7817, 0);
    });

    it('should calculate distance between Frankfurt and Munich correctly', () => {
      // Frankfurt (FRA): 50.0379° N, 8.5622° E
      const frankfurt: Coordinates = { latitude: 50.0379, longitude: 8.5622 };
      // Munich (MUC): 48.3537° N, 11.7750° E
      const munich: Coordinates = { latitude: 48.3537, longitude: 11.7750 };
      
      const distance = DistanceCalculator.calculateHaversineDistance(frankfurt, munich);
      
      // Expected distance is approximately 299 km
      expect(distance).toBeCloseTo(299, 0);
    });

    it('should return 0 for identical coordinates', () => {
      const coord: Coordinates = { latitude: 52.5200, longitude: 13.4050 };
      
      const distance = DistanceCalculator.calculateHaversineDistance(coord, coord);
      
      expect(distance).toBe(0);
    });

    it('should handle coordinates across the International Date Line', () => {
      // Anchorage (ANC): 61.2181° N, 149.9003° W
      const anchorage: Coordinates = { latitude: 61.2181, longitude: -149.9003 };
      // Tokyo Haneda (HND): 35.5494° N, 139.7798° E
      const tokyo: Coordinates = { latitude: 35.5494, longitude: 139.7798 };
      
      const distance = DistanceCalculator.calculateHaversineDistance(anchorage, tokyo);
      
      // Expected distance is approximately 5570 km
      expect(distance).toBeCloseTo(5570, 0);
    });

    it('should handle polar coordinates correctly', () => {
      // North Pole approximation
      const northPole: Coordinates = { latitude: 89.9, longitude: 0 };
      // Reykjavik (KEF): 63.9850° N, 22.6056° W
      const reykjavik: Coordinates = { latitude: 63.9850, longitude: -22.6056 };
      
      const distance = DistanceCalculator.calculateHaversineDistance(northPole, reykjavik);
      
      // Should calculate a reasonable distance
      expect(distance).toBeGreaterThan(0);
      expect(distance).toBeLessThan(3000);
    });
  });

  describe('categorizeDistanceBand', () => {
    it('should categorize short distances correctly', () => {
      expect(DistanceCalculator.categorizeDistanceBand(100)).toBe(DistanceBand.SHORT);
      expect(DistanceCalculator.categorizeDistanceBand(250)).toBe(DistanceBand.SHORT);
      expect(DistanceCalculator.categorizeDistanceBand(0)).toBe(DistanceBand.SHORT);
    });

    it('should categorize medium distances correctly', () => {
      expect(DistanceCalculator.categorizeDistanceBand(251)).toBe(DistanceBand.MEDIUM);
      expect(DistanceCalculator.categorizeDistanceBand(800)).toBe(DistanceBand.MEDIUM);
      expect(DistanceCalculator.categorizeDistanceBand(1500)).toBe(DistanceBand.MEDIUM);
    });

    it('should categorize long distances correctly', () => {
      expect(DistanceCalculator.categorizeDistanceBand(1501)).toBe(DistanceBand.LONG);
      expect(DistanceCalculator.categorizeDistanceBand(5000)).toBe(DistanceBand.LONG);
      expect(DistanceCalculator.categorizeDistanceBand(15000)).toBe(DistanceBand.LONG);
    });

    it('should handle boundary values correctly', () => {
      // Test exact boundary values
      expect(DistanceCalculator.categorizeDistanceBand(250)).toBe(DistanceBand.SHORT);
      expect(DistanceCalculator.categorizeDistanceBand(250.1)).toBe(DistanceBand.MEDIUM);
      expect(DistanceCalculator.categorizeDistanceBand(1500)).toBe(DistanceBand.MEDIUM);
      expect(DistanceCalculator.categorizeDistanceBand(1500.1)).toBe(DistanceBand.LONG);
    });
  });

  describe('calculateDistanceWithBand', () => {
    it('should return both distance and band for short flight', () => {
      // Berlin to Hamburg - approximately 255 km
      const berlin: Coordinates = { latitude: 52.5200, longitude: 13.4050 };
      const hamburg: Coordinates = { latitude: 53.5511, longitude: 9.9937 };
      
      const result = DistanceCalculator.calculateDistanceWithBand(berlin, hamburg);
      
      expect(result.distance).toBeCloseTo(255, 0);
      expect(result.distanceBand).toBe(DistanceBand.MEDIUM);
    });

    it('should return both distance and band for medium flight', () => {
      // London to Rome - approximately 1443 km
      const london: Coordinates = { latitude: 51.4700, longitude: -0.4543 };
      const rome: Coordinates = { latitude: 41.8002, longitude: 12.2389 };
      
      const result = DistanceCalculator.calculateDistanceWithBand(london, rome);
      
      expect(result.distance).toBeCloseTo(1443, 0);
      expect(result.distanceBand).toBe(DistanceBand.MEDIUM);
    });

    it('should return both distance and band for long flight', () => {
      // London to New York - approximately 5540 km
      const london: Coordinates = { latitude: 51.4700, longitude: -0.4543 };
      const newYork: Coordinates = { latitude: 40.6413, longitude: -73.7781 };
      
      const result = DistanceCalculator.calculateDistanceWithBand(london, newYork);
      
      expect(result.distance).toBeCloseTo(5540, 0);
      expect(result.distanceBand).toBe(DistanceBand.LONG);
    });
  });

  describe('validateCoordinates', () => {
    it('should validate correct coordinates', () => {
      const validCoord: Coordinates = { latitude: 52.5200, longitude: 13.4050 };
      expect(DistanceCalculator.validateCoordinates(validCoord)).toBe(true);
    });

    it('should validate boundary coordinates', () => {
      const northPole: Coordinates = { latitude: 90, longitude: 0 };
      const southPole: Coordinates = { latitude: -90, longitude: 0 };
      const eastBoundary: Coordinates = { latitude: 0, longitude: 180 };
      const westBoundary: Coordinates = { latitude: 0, longitude: -180 };
      
      expect(DistanceCalculator.validateCoordinates(northPole)).toBe(true);
      expect(DistanceCalculator.validateCoordinates(southPole)).toBe(true);
      expect(DistanceCalculator.validateCoordinates(eastBoundary)).toBe(true);
      expect(DistanceCalculator.validateCoordinates(westBoundary)).toBe(true);
    });

    it('should reject invalid latitude coordinates', () => {
      const invalidLat1: Coordinates = { latitude: 91, longitude: 0 };
      const invalidLat2: Coordinates = { latitude: -91, longitude: 0 };
      
      expect(DistanceCalculator.validateCoordinates(invalidLat1)).toBe(false);
      expect(DistanceCalculator.validateCoordinates(invalidLat2)).toBe(false);
    });

    it('should reject invalid longitude coordinates', () => {
      const invalidLng1: Coordinates = { latitude: 0, longitude: 181 };
      const invalidLng2: Coordinates = { latitude: 0, longitude: -181 };
      
      expect(DistanceCalculator.validateCoordinates(invalidLng1)).toBe(false);
      expect(DistanceCalculator.validateCoordinates(invalidLng2)).toBe(false);
    });
  });

  describe('getDistanceBandThresholds', () => {
    it('should return correct threshold values', () => {
      const thresholds = DistanceCalculator.getDistanceBandThresholds();
      
      expect(thresholds.short).toBe(250);
      expect(thresholds.medium).toBe(1500);
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle very small distances accurately', () => {
      // Two points very close together
      const coord1: Coordinates = { latitude: 52.5200, longitude: 13.4050 };
      const coord2: Coordinates = { latitude: 52.5201, longitude: 13.4051 };
      
      const distance = DistanceCalculator.calculateHaversineDistance(coord1, coord2);
      
      expect(distance).toBeGreaterThan(0);
      expect(distance).toBeLessThan(1);
    });

    it('should handle maximum possible distance (antipodal points)', () => {
      // Approximately antipodal points
      const coord1: Coordinates = { latitude: 0, longitude: 0 };
      const coord2: Coordinates = { latitude: 0, longitude: 180 };
      
      const distance = DistanceCalculator.calculateHaversineDistance(coord1, coord2);
      
      // Should be approximately half the Earth's circumference
      expect(distance).toBeCloseTo(20015, 0);
    });

    it('should maintain precision with decimal coordinates', () => {
      const coord1: Coordinates = { latitude: 52.518611, longitude: 13.408056 };
      const coord2: Coordinates = { latitude: 48.137222, longitude: 11.575556 };
      
      const distance = DistanceCalculator.calculateHaversineDistance(coord1, coord2);
      
      // Should return a precise decimal result
      expect(distance).toBeCloseTo(504.19, 1);
    });
  });
});