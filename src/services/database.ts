/**
 * IndexedDB wrapper service for offline data storage
 * Handles airport and airline data with initialization and migration utilities
 */

import { Airport, Airline } from '../types/flight';

export interface DatabaseConfig {
  name: string;
  version: number;
  stores: {
    airports: string;
    airlines: string;
  };
}

export const DB_CONFIG: DatabaseConfig = {
  name: 'WingClaimDB',
  version: 1,
  stores: {
    airports: 'airports',
    airlines: 'airlines'
  }
};

export class DatabaseService {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  /**
   * Initialize the database connection
   */
  async init(): Promise<void> {
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_CONFIG.name, DB_CONFIG.version);

      request.onerror = () => {
        reject(new Error(`Failed to open database: ${request.error?.message}`));
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        this.handleUpgrade(db, event.oldVersion, event.newVersion || 1);
      };
    });

    return this.initPromise;
  }

  /**
   * Handle database schema upgrades
   */
  private handleUpgrade(db: IDBDatabase, oldVersion: number, newVersion: number): void {
    console.log(`Upgrading database from version ${oldVersion} to ${newVersion}`);

    // Create airports store
    if (!db.objectStoreNames.contains(DB_CONFIG.stores.airports)) {
      const airportsStore = db.createObjectStore(DB_CONFIG.stores.airports, {
        keyPath: 'iataCode'
      });
      
      // Create indexes for efficient searching
      airportsStore.createIndex('city', 'city', { unique: false });
      airportsStore.createIndex('country', 'country', { unique: false });
      airportsStore.createIndex('name', 'name', { unique: false });
    }

    // Create airlines store
    if (!db.objectStoreNames.contains(DB_CONFIG.stores.airlines)) {
      const airlinesStore = db.createObjectStore(DB_CONFIG.stores.airlines, {
        keyPath: 'iataCode'
      });
      
      // Create indexes for efficient searching
      airlinesStore.createIndex('name', 'name', { unique: false });
      airlinesStore.createIndex('country', 'country', { unique: false });
    }
  }

  /**
   * Ensure database is initialized before operations
   */
  private async ensureInitialized(): Promise<IDBDatabase> {
    if (!this.db) {
      await this.init();
    }
    
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    
    return this.db;
  }

  /**
   * Generic method to add data to a store
   */
  private async addToStore<T>(storeName: string, data: T[]): Promise<void> {
    const db = await this.ensureInitialized();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      
      data.forEach(item => {
        store.put(item);
      });
    });
  }

  /**
   * Generic method to get all data from a store
   */
  private async getAllFromStore<T>(storeName: string): Promise<T[]> {
    const db = await this.ensureInitialized();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Generic method to search in a store using an index
   */
  private async searchInStore<T>(
    storeName: string, 
    indexName: string, 
    query: string
  ): Promise<T[]> {
    const db = await this.ensureInitialized();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll();
      
      request.onsuccess = () => {
        const results = request.result.filter((item: any) => 
          item[indexName].toLowerCase().includes(query.toLowerCase())
        );
        resolve(results);
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get a single item by key from a store
   */
  private async getFromStore<T>(storeName: string, key: string): Promise<T | undefined> {
    const db = await this.ensureInitialized();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(key);
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Check if a store has data
   */
  private async storeHasData(storeName: string): Promise<boolean> {
    const db = await this.ensureInitialized();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.count();
      
      request.onsuccess = () => resolve(request.result > 0);
      request.onerror = () => reject(request.error);
    });
  }

  // Airport-specific methods
  async addAirports(airports: Airport[]): Promise<void> {
    return this.addToStore(DB_CONFIG.stores.airports, airports);
  }

  async getAllAirports(): Promise<Airport[]> {
    return this.getAllFromStore<Airport>(DB_CONFIG.stores.airports);
  }

  async getAirport(iataCode: string): Promise<Airport | undefined> {
    return this.getFromStore<Airport>(DB_CONFIG.stores.airports, iataCode.toUpperCase());
  }

  async searchAirports(query: string): Promise<Airport[]> {
    const db = await this.ensureInitialized();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([DB_CONFIG.stores.airports], 'readonly');
      const store = transaction.objectStore(DB_CONFIG.stores.airports);
      
      // Use cursor for better performance with large datasets
      const results: Airport[] = [];
      const searchText = query.toLowerCase().trim();
      const request = store.openCursor();
      
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          const airport: Airport = cursor.value;
          
          // Optimized search with early exit conditions
          if (
            airport.iataCode.toLowerCase().includes(searchText) ||
            airport.name.toLowerCase().includes(searchText) ||
            airport.city.toLowerCase().includes(searchText) ||
            airport.country.toLowerCase().includes(searchText)
          ) {
            results.push(airport);
            
            // Limit results for better performance
            if (results.length >= 20) {
              resolve(results);
              return;
            }
          }
          
          cursor.continue();
        } else {
          // Sort results by relevance (IATA code matches first, then name, etc.)
          results.sort((a, b) => {
            const aIataMatch = a.iataCode.toLowerCase().startsWith(searchText);
            const bIataMatch = b.iataCode.toLowerCase().startsWith(searchText);
            const aNameMatch = a.name.toLowerCase().startsWith(searchText);
            const bNameMatch = b.name.toLowerCase().startsWith(searchText);
            
            if (aIataMatch && !bIataMatch) return -1;
            if (!aIataMatch && bIataMatch) return 1;
            if (aNameMatch && !bNameMatch) return -1;
            if (!aNameMatch && bNameMatch) return 1;
            
            return a.name.localeCompare(b.name);
          });
          
          resolve(results);
        }
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  async hasAirportData(): Promise<boolean> {
    return this.storeHasData(DB_CONFIG.stores.airports);
  }

  // Airline-specific methods
  async addAirlines(airlines: Airline[]): Promise<void> {
    return this.addToStore(DB_CONFIG.stores.airlines, airlines);
  }

  async getAllAirlines(): Promise<Airline[]> {
    return this.getAllFromStore<Airline>(DB_CONFIG.stores.airlines);
  }

  async getAirline(iataCode: string): Promise<Airline | undefined> {
    return this.getFromStore<Airline>(DB_CONFIG.stores.airlines, iataCode.toUpperCase());
  }

  async searchAirlines(query: string): Promise<Airline[]> {
    const db = await this.ensureInitialized();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([DB_CONFIG.stores.airlines], 'readonly');
      const store = transaction.objectStore(DB_CONFIG.stores.airlines);
      
      // Use cursor for better performance with large datasets
      const results: Airline[] = [];
      const searchText = query.toLowerCase().trim();
      const request = store.openCursor();
      
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          const airline: Airline = cursor.value;
          
          // Optimized search with early exit conditions
          if (
            airline.iataCode.toLowerCase().includes(searchText) ||
            airline.name.toLowerCase().includes(searchText) ||
            airline.country.toLowerCase().includes(searchText)
          ) {
            results.push(airline);
            
            // Limit results for better performance
            if (results.length >= 20) {
              resolve(results);
              return;
            }
          }
          
          cursor.continue();
        } else {
          // Sort results by relevance (IATA code matches first, then name)
          results.sort((a, b) => {
            const aIataMatch = a.iataCode.toLowerCase().startsWith(searchText);
            const bIataMatch = b.iataCode.toLowerCase().startsWith(searchText);
            const aNameMatch = a.name.toLowerCase().startsWith(searchText);
            const bNameMatch = b.name.toLowerCase().startsWith(searchText);
            
            if (aIataMatch && !bIataMatch) return -1;
            if (!aIataMatch && bIataMatch) return 1;
            if (aNameMatch && !bNameMatch) return -1;
            if (!aNameMatch && bNameMatch) return 1;
            
            return a.name.localeCompare(b.name);
          });
          
          resolve(results);
        }
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  async hasAirlineData(): Promise<boolean> {
    return this.storeHasData(DB_CONFIG.stores.airlines);
  }

  /**
   * Clear all data from the database
   */
  async clearAll(): Promise<void> {
    const db = await this.ensureInitialized();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([DB_CONFIG.stores.airports, DB_CONFIG.stores.airlines], 'readwrite');
      
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      
      transaction.objectStore(DB_CONFIG.stores.airports).clear();
      transaction.objectStore(DB_CONFIG.stores.airlines).clear();
    });
  }

  /**
   * Close the database connection
   */
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
      this.initPromise = null;
    }
  }
}

// Singleton instance
export const databaseService = new DatabaseService();