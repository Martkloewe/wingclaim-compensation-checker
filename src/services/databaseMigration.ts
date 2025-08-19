/**
 * Database migration utilities for handling schema changes
 * Provides version management and data migration capabilities
 */

import { databaseService, DB_CONFIG } from './database';
import { DataInitializer } from './dataInitializer';

export interface MigrationInfo {
  currentVersion: number;
  targetVersion: number;
  needsMigration: boolean;
  migrationSteps: string[];
}

/**
 * Database migration service
 */
export class DatabaseMigration {
  /**
   * Check if database needs migration
   */
  static async checkMigrationStatus(): Promise<MigrationInfo> {
    try {
      await databaseService.init();
      
      // For now, we only have version 1
      // In future versions, we can add more sophisticated version checking
      const currentVersion = DB_CONFIG.version;
      const targetVersion = DB_CONFIG.version;
      
      const hasAirports = await databaseService.hasAirportData();
      const hasAirlines = await databaseService.hasAirlineData();
      
      const needsMigration = !hasAirports || !hasAirlines;
      const migrationSteps: string[] = [];
      
      if (!hasAirports) {
        migrationSteps.push('Load airport data');
      }
      
      if (!hasAirlines) {
        migrationSteps.push('Load airline data');
      }
      
      return {
        currentVersion,
        targetVersion,
        needsMigration,
        migrationSteps
      };
    } catch (error) {
      console.error('Failed to check migration status:', error);
      throw error;
    }
  }

  /**
   * Perform database migration
   */
  static async migrate(): Promise<void> {
    try {
      const migrationInfo = await this.checkMigrationStatus();
      
      if (!migrationInfo.needsMigration) {
        console.log('Database is up to date, no migration needed');
        return;
      }
      
      console.log('Starting database migration...');
      console.log('Migration steps:', migrationInfo.migrationSteps);
      
      // Initialize data (this will only load missing data)
      await DataInitializer.initializeData();
      
      console.log('Database migration completed successfully');
    } catch (error) {
      console.error('Database migration failed:', error);
      throw error;
    }
  }

  /**
   * Reset database to clean state
   */
  static async reset(): Promise<void> {
    try {
      console.log('Resetting database...');
      await databaseService.init();
      await databaseService.clearAll();
      await DataInitializer.initializeData();
      console.log('Database reset completed');
    } catch (error) {
      console.error('Database reset failed:', error);
      throw error;
    }
  }

  /**
   * Get database health information
   */
  static async getHealthInfo(): Promise<{
    isHealthy: boolean;
    airportCount: number;
    airlineCount: number;
    issues: string[];
  }> {
    try {
      await databaseService.init();
      
      const stats = await DataInitializer.getStats();
      const issues: string[] = [];
      
      // Check for minimum expected data
      if (stats.airportCount === 0) {
        issues.push('No airport data found');
      } else if (stats.airportCount < 10) {
        issues.push('Insufficient airport data (less than 10 airports)');
      }
      
      if (stats.airlineCount === 0) {
        issues.push('No airline data found');
      } else if (stats.airlineCount < 5) {
        issues.push('Insufficient airline data (less than 5 airlines)');
      }
      
      const isHealthy = issues.length === 0;
      
      return {
        isHealthy,
        airportCount: stats.airportCount,
        airlineCount: stats.airlineCount,
        issues
      };
    } catch (error) {
      console.error('Failed to get database health info:', error);
      return {
        isHealthy: false,
        airportCount: 0,
        airlineCount: 0,
        issues: [`Database error: ${error instanceof Error ? error.message : 'Unknown error'}`]
      };
    }
  }

  /**
   * Backup database data (export to JSON)
   */
  static async exportData(): Promise<{
    airports: any[];
    airlines: any[];
    exportDate: string;
    version: number;
  }> {
    try {
      await databaseService.init();
      
      const airports = await databaseService.getAllAirports();
      const airlines = await databaseService.getAllAirlines();
      
      return {
        airports,
        airlines,
        exportDate: new Date().toISOString(),
        version: DB_CONFIG.version
      };
    } catch (error) {
      console.error('Failed to export database data:', error);
      throw error;
    }
  }

  /**
   * Import database data from backup
   */
  static async importData(data: {
    airports: any[];
    airlines: any[];
    version?: number;
  }): Promise<void> {
    try {
      await databaseService.init();
      
      console.log('Importing database data...');
      console.log(`Importing ${data.airports.length} airports and ${data.airlines.length} airlines`);
      
      // Clear existing data
      await databaseService.clearAll();
      
      // Import new data
      await databaseService.addAirports(data.airports);
      await databaseService.addAirlines(data.airlines);
      
      console.log('Database import completed successfully');
    } catch (error) {
      console.error('Failed to import database data:', error);
      throw error;
    }
  }
}