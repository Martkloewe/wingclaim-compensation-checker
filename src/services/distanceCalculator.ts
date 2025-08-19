/**
 * Distance calculation service using Haversine formula
 * Calculates great-circle distances between airport coordinates
 */

import { Coordinates, DistanceBand } from '../types/flight';

export class DistanceCalculator {
  // Earth's radius in kilometers
  private static readonly EARTH_RADIUS_KM = 6371;

  // Distance band thresholds in kilometers (EU261/UK261 standards)
  private static readonly SHORT_DISTANCE_THRESHOLD = 250;
  private static readonly MEDIUM_DISTANCE_THRESHOLD = 1500;

  /**
   * Calculate the great-circle distance between two coordinates using Haversine formula
   * @param coord1 First coordinate point
   * @param coord2 Second coordinate point
   * @returns Distance in kilometers
   */
  static calculateHaversineDistance(coord1: Coordinates, coord2: Coordinates): number {
    // Convert latitude and longitude from degrees to radians
    const lat1Rad = this.degreesToRadians(coord1.latitude);
    const lat2Rad = this.degreesToRadians(coord2.latitude);
    const deltaLatRad = this.degreesToRadians(coord2.latitude - coord1.latitude);
    const deltaLngRad = this.degreesToRadians(coord2.longitude - coord1.longitude);

    // Haversine formula
    const a = Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
              Math.cos(lat1Rad) * Math.cos(lat2Rad) *
              Math.sin(deltaLngRad / 2) * Math.sin(deltaLngRad / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    
    // Distance in kilometers
    const distance = this.EARTH_RADIUS_KM * c;
    
    // Round to 2 decimal places for precision
    return Math.round(distance * 100) / 100;
  }

  /**
   * Categorize flight distance into bands for compensation calculation
   * Based on EU261/UK261 distance thresholds
   * @param distance Distance in kilometers
   * @returns Distance band category
   */
  static categorizeDistanceBand(distance: number): DistanceBand {
    if (distance <= this.SHORT_DISTANCE_THRESHOLD) {
      return DistanceBand.SHORT;
    } else if (distance <= this.MEDIUM_DISTANCE_THRESHOLD) {
      return DistanceBand.MEDIUM;
    } else {
      return DistanceBand.LONG;
    }
  }

  /**
   * Calculate distance and return both distance and band
   * @param coord1 Departure airport coordinates
   * @param coord2 Arrival airport coordinates
   * @returns Object containing distance in km and distance band
   */
  static calculateDistanceWithBand(coord1: Coordinates, coord2: Coordinates): {
    distance: number;
    distanceBand: DistanceBand;
  } {
    const distance = this.calculateHaversineDistance(coord1, coord2);
    const distanceBand = this.categorizeDistanceBand(distance);
    
    return {
      distance,
      distanceBand
    };
  }

  /**
   * Convert degrees to radians
   * @param degrees Angle in degrees
   * @returns Angle in radians
   */
  private static degreesToRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Validate coordinates are within valid ranges
   * @param coordinates Coordinates to validate
   * @returns True if coordinates are valid
   */
  static validateCoordinates(coordinates: Coordinates): boolean {
    const { latitude, longitude } = coordinates;
    
    // Latitude must be between -90 and 90 degrees
    // Longitude must be between -180 and 180 degrees
    return latitude >= -90 && latitude <= 90 && 
           longitude >= -180 && longitude <= 180;
  }

  /**
   * Get distance band thresholds for reference
   * @returns Object containing threshold values
   */
  static getDistanceBandThresholds(): {
    short: number;
    medium: number;
  } {
    return {
      short: this.SHORT_DISTANCE_THRESHOLD,
      medium: this.MEDIUM_DISTANCE_THRESHOLD
    };
  }
}