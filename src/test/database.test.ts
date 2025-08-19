/**
 * Unit tests for database operations
 * Tests IndexedDB wrapper service and data initialization
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DatabaseService, DB_CONFIG } from '../services/database';
import { DataInitializer, SAMPLE_AIRPORTS, SAMPLE_AIRLINES } from '../services/dataInitializer';
import { Airport, Airline } from '../types/flight';

describe('DatabaseService Configuration', () => {
  it('should have correct database configuration', () => {
    expect(DB_CONFIG.name).toBe('WingClaimDB');
    expect(DB_CONFIG.version).toBe(1);
    expect(DB_CONFIG.stores.airports).toBe('airports');
    expect(DB_CONFIG.stores.airlines).toBe('airlines');
  });

  it('should create database service instance', () => {
    const dbService = new DatabaseService();
    expect(dbService).toBeInstanceOf(DatabaseService);
  });
});

describe('DataInitializer', () => {
  it('should have static methods available', () => {
    expect(typeof DataInitializer.initializeData).toBe('function');
    expect(typeof DataInitializer.reloadData).toBe('function');
    expect(typeof DataInitializer.getStats).toBe('function');
  });
});

describe('Sample Data Validation', () => {
  it('should have valid airport data structure', () => {
    SAMPLE_AIRPORTS.forEach(airport => {
      expect(airport).toHaveProperty('iataCode');
      expect(airport).toHaveProperty('name');
      expect(airport).toHaveProperty('city');
      expect(airport).toHaveProperty('country');
      expect(airport).toHaveProperty('coordinates');
      expect(airport.coordinates).toHaveProperty('latitude');
      expect(airport.coordinates).toHaveProperty('longitude');
      
      expect(typeof airport.iataCode).toBe('string');
      expect(airport.iataCode).toHaveLength(3);
      expect(typeof airport.coordinates.latitude).toBe('number');
      expect(typeof airport.coordinates.longitude).toBe('number');
    });
  });

  it('should have valid airline data structure', () => {
    SAMPLE_AIRLINES.forEach(airline => {
      expect(airline).toHaveProperty('iataCode');
      expect(airline).toHaveProperty('name');
      expect(airline).toHaveProperty('country');
      
      expect(typeof airline.iataCode).toBe('string');
      expect(airline.iataCode.length).toBeGreaterThanOrEqual(2);
      expect(airline.iataCode.length).toBeLessThanOrEqual(3);
    });
  });

  it('should have airports from different regions', () => {
    const countries = new Set(SAMPLE_AIRPORTS.map(a => a.country));
    
    expect(countries.has('United States')).toBe(true);
    expect(countries.has('Germany')).toBe(true);
    expect(countries.has('United Kingdom')).toBe(true);
    expect(countries.has('Japan')).toBe(true);
    expect(countries.size).toBeGreaterThan(10);
  });

  it('should have airlines from different regions for law testing', () => {
    const countries = new Set(SAMPLE_AIRLINES.map(a => a.country));
    
    // EU airlines for EU261 testing
    expect(countries.has('Germany')).toBe(true);
    expect(countries.has('France')).toBe(true);
    
    // US airlines for US-DOT testing
    expect(countries.has('United States')).toBe(true);
    
    // Asian airlines for Montreal Convention testing
    expect(countries.has('Japan')).toBe(true);
    expect(countries.has('Singapore')).toBe(true);
  });
});