/**
 * Data initialization service for loading airport and airline data
 * Provides sample data for development and testing
 */

import { Airport, Airline } from '../types/flight';
import { databaseService } from './database';

/**
 * Sample airport data with major international airports
 * Includes IATA codes, names, cities, countries, and coordinates
 */
export const SAMPLE_AIRPORTS: Airport[] = [
  // Major European airports
  {
    iataCode: 'LHR',
    name: 'London Heathrow Airport',
    city: 'London',
    country: 'United Kingdom',
    coordinates: { latitude: 51.4700, longitude: -0.4543 }
  },
  {
    iataCode: 'CDG',
    name: 'Charles de Gaulle Airport',
    city: 'Paris',
    country: 'France',
    coordinates: { latitude: 49.0097, longitude: 2.5479 }
  },
  {
    iataCode: 'FRA',
    name: 'Frankfurt Airport',
    city: 'Frankfurt',
    country: 'Germany',
    coordinates: { latitude: 50.0379, longitude: 8.5622 }
  },
  {
    iataCode: 'AMS',
    name: 'Amsterdam Airport Schiphol',
    city: 'Amsterdam',
    country: 'Netherlands',
    coordinates: { latitude: 52.3105, longitude: 4.7683 }
  },
  {
    iataCode: 'MAD',
    name: 'Adolfo Suárez Madrid–Barajas Airport',
    city: 'Madrid',
    country: 'Spain',
    coordinates: { latitude: 40.4839, longitude: -3.5680 }
  },
  {
    iataCode: 'FCO',
    name: 'Leonardo da Vinci International Airport',
    city: 'Rome',
    country: 'Italy',
    coordinates: { latitude: 41.8003, longitude: 12.2389 }
  },
  {
    iataCode: 'MUC',
    name: 'Munich Airport',
    city: 'Munich',
    country: 'Germany',
    coordinates: { latitude: 48.3537, longitude: 11.7750 }
  },
  {
    iataCode: 'ZUR',
    name: 'Zurich Airport',
    city: 'Zurich',
    country: 'Switzerland',
    coordinates: { latitude: 47.4647, longitude: 8.5492 }
  },
  {
    iataCode: 'VIE',
    name: 'Vienna International Airport',
    city: 'Vienna',
    country: 'Austria',
    coordinates: { latitude: 48.1103, longitude: 16.5697 }
  },
  {
    iataCode: 'CPH',
    name: 'Copenhagen Airport',
    city: 'Copenhagen',
    country: 'Denmark',
    coordinates: { latitude: 55.6181, longitude: 12.6561 }
  },

  // Major US airports
  {
    iataCode: 'JFK',
    name: 'John F. Kennedy International Airport',
    city: 'New York',
    country: 'United States',
    coordinates: { latitude: 40.6413, longitude: -73.7781 }
  },
  {
    iataCode: 'LAX',
    name: 'Los Angeles International Airport',
    city: 'Los Angeles',
    country: 'United States',
    coordinates: { latitude: 34.0522, longitude: -118.2437 }
  },
  {
    iataCode: 'ORD',
    name: 'O\'Hare International Airport',
    city: 'Chicago',
    country: 'United States',
    coordinates: { latitude: 41.9742, longitude: -87.9073 }
  },
  {
    iataCode: 'MIA',
    name: 'Miami International Airport',
    city: 'Miami',
    country: 'United States',
    coordinates: { latitude: 25.7959, longitude: -80.2870 }
  },
  {
    iataCode: 'SFO',
    name: 'San Francisco International Airport',
    city: 'San Francisco',
    country: 'United States',
    coordinates: { latitude: 37.6213, longitude: -122.3790 }
  },

  // Major Asian airports
  {
    iataCode: 'NRT',
    name: 'Narita International Airport',
    city: 'Tokyo',
    country: 'Japan',
    coordinates: { latitude: 35.7720, longitude: 140.3929 }
  },
  {
    iataCode: 'ICN',
    name: 'Incheon International Airport',
    city: 'Seoul',
    country: 'South Korea',
    coordinates: { latitude: 37.4602, longitude: 126.4407 }
  },
  {
    iataCode: 'SIN',
    name: 'Singapore Changi Airport',
    city: 'Singapore',
    country: 'Singapore',
    coordinates: { latitude: 1.3644, longitude: 103.9915 }
  },
  {
    iataCode: 'HKG',
    name: 'Hong Kong International Airport',
    city: 'Hong Kong',
    country: 'Hong Kong',
    coordinates: { latitude: 22.3080, longitude: 113.9185 }
  },
  {
    iataCode: 'PEK',
    name: 'Beijing Capital International Airport',
    city: 'Beijing',
    country: 'China',
    coordinates: { latitude: 40.0799, longitude: 116.6031 }
  },

  // Additional airports for testing distance bands
  {
    iataCode: 'DUS',
    name: 'Düsseldorf Airport',
    city: 'Düsseldorf',
    country: 'Germany',
    coordinates: { latitude: 51.2895, longitude: 6.7668 }
  },
  {
    iataCode: 'BRU',
    name: 'Brussels Airport',
    city: 'Brussels',
    country: 'Belgium',
    coordinates: { latitude: 50.9010, longitude: 4.4856 }
  },
  {
    iataCode: 'LGW',
    name: 'London Gatwick Airport',
    city: 'London',
    country: 'United Kingdom',
    coordinates: { latitude: 51.1537, longitude: -0.1821 }
  },
  {
    iataCode: 'ORY',
    name: 'Paris Orly Airport',
    city: 'Paris',
    country: 'France',
    coordinates: { latitude: 48.7262, longitude: 2.3656 }
  },
  {
    iataCode: 'BCN',
    name: 'Barcelona–El Prat Airport',
    city: 'Barcelona',
    country: 'Spain',
    coordinates: { latitude: 41.2974, longitude: 2.0833 }
  }
];

/**
 * Sample airline data with major international carriers
 * Includes IATA codes, names, and countries for law determination
 */
export const SAMPLE_AIRLINES: Airline[] = [
  // European airlines (EU261/UK261)
  {
    iataCode: 'LH',
    name: 'Lufthansa',
    country: 'Germany'
  },
  {
    iataCode: 'AF',
    name: 'Air France',
    country: 'France'
  },
  {
    iataCode: 'BA',
    name: 'British Airways',
    country: 'United Kingdom'
  },
  {
    iataCode: 'KL',
    name: 'KLM Royal Dutch Airlines',
    country: 'Netherlands'
  },
  {
    iataCode: 'IB',
    name: 'Iberia',
    country: 'Spain'
  },
  {
    iataCode: 'AZ',
    name: 'Alitalia',
    country: 'Italy'
  },
  {
    iataCode: 'OS',
    name: 'Austrian Airlines',
    country: 'Austria'
  },
  {
    iataCode: 'LX',
    name: 'Swiss International Air Lines',
    country: 'Switzerland'
  },
  {
    iataCode: 'SK',
    name: 'Scandinavian Airlines',
    country: 'Sweden'
  },
  {
    iataCode: 'FR',
    name: 'Ryanair',
    country: 'Ireland'
  },
  {
    iataCode: 'U2',
    name: 'easyJet',
    country: 'United Kingdom'
  },

  // US airlines (US-DOT)
  {
    iataCode: 'AA',
    name: 'American Airlines',
    country: 'United States'
  },
  {
    iataCode: 'DL',
    name: 'Delta Air Lines',
    country: 'United States'
  },
  {
    iataCode: 'UA',
    name: 'United Airlines',
    country: 'United States'
  },
  {
    iataCode: 'WN',
    name: 'Southwest Airlines',
    country: 'United States'
  },
  {
    iataCode: 'B6',
    name: 'JetBlue Airways',
    country: 'United States'
  },

  // Asian airlines (Montreal Convention)
  {
    iataCode: 'JL',
    name: 'Japan Airlines',
    country: 'Japan'
  },
  {
    iataCode: 'NH',
    name: 'All Nippon Airways',
    country: 'Japan'
  },
  {
    iataCode: 'KE',
    name: 'Korean Air',
    country: 'South Korea'
  },
  {
    iataCode: 'OZ',
    name: 'Asiana Airlines',
    country: 'South Korea'
  },
  {
    iataCode: 'SQ',
    name: 'Singapore Airlines',
    country: 'Singapore'
  },
  {
    iataCode: 'CX',
    name: 'Cathay Pacific',
    country: 'Hong Kong'
  },
  {
    iataCode: 'CA',
    name: 'Air China',
    country: 'China'
  },
  {
    iataCode: 'MU',
    name: 'China Eastern Airlines',
    country: 'China'
  },

  // Middle Eastern airlines
  {
    iataCode: 'EK',
    name: 'Emirates',
    country: 'United Arab Emirates'
  },
  {
    iataCode: 'QR',
    name: 'Qatar Airways',
    country: 'Qatar'
  },
  {
    iataCode: 'EY',
    name: 'Etihad Airways',
    country: 'United Arab Emirates'
  },

  // Other international airlines
  {
    iataCode: 'AC',
    name: 'Air Canada',
    country: 'Canada'
  },
  {
    iataCode: 'QF',
    name: 'Qantas',
    country: 'Australia'
  },
  {
    iataCode: 'TK',
    name: 'Turkish Airlines',
    country: 'Turkey'
  }
];

/**
 * Data initialization service
 */
export class DataInitializer {
  /**
   * Initialize the database with sample data if not already present
   */
  static async initializeData(): Promise<void> {
    try {
      await databaseService.init();

      // Check if data already exists
      const hasAirports = await databaseService.hasAirportData();
      const hasAirlines = await databaseService.hasAirlineData();

      // Load airports if not present
      if (!hasAirports) {
        console.log('Loading airport data...');
        await databaseService.addAirports(SAMPLE_AIRPORTS);
        console.log(`Loaded ${SAMPLE_AIRPORTS.length} airports`);
      }

      // Load airlines if not present
      if (!hasAirlines) {
        console.log('Loading airline data...');
        await databaseService.addAirlines(SAMPLE_AIRLINES);
        console.log(`Loaded ${SAMPLE_AIRLINES.length} airlines`);
      }

      console.log('Database initialization complete');
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }

  /**
   * Force reload all data (useful for development/testing)
   */
  static async reloadData(): Promise<void> {
    try {
      await databaseService.init();
      await databaseService.clearAll();
      
      console.log('Loading fresh airport data...');
      await databaseService.addAirports(SAMPLE_AIRPORTS);
      
      console.log('Loading fresh airline data...');
      await databaseService.addAirlines(SAMPLE_AIRLINES);
      
      console.log('Data reload complete');
    } catch (error) {
      console.error('Failed to reload data:', error);
      throw error;
    }
  }

  /**
   * Get database statistics
   */
  static async getStats(): Promise<{
    airportCount: number;
    airlineCount: number;
  }> {
    try {
      await databaseService.init();
      
      const airports = await databaseService.getAllAirports();
      const airlines = await databaseService.getAllAirlines();
      
      return {
        airportCount: airports.length,
        airlineCount: airlines.length
      };
    } catch (error) {
      console.error('Failed to get database stats:', error);
      throw error;
    }
  }
}