/**
 * Service layer exports
 * Central export point for all database and data services
 */

export { CompensationRulesEngine } from './compensationRulesEngine';
export { DatabaseService, databaseService, DB_CONFIG } from './database';
export { DataInitializer, SAMPLE_AIRPORTS, SAMPLE_AIRLINES } from './dataInitializer';
export { DatabaseMigration } from './databaseMigration';
export { DistanceCalculator } from './distanceCalculator';
export { errorHandler, ErrorHandler } from './errorHandler';
export { FeedbackService, type FeedbackData, type FeedbackResult } from './feedbackService';
export { PDFGenerator, type PDFGenerationData } from './pdfGenerator';
export { ServiceWorkerManager } from './serviceWorkerManager';
export { SevDeskService, sevdeskService } from './sevdeskService';
export { WingClaimSevDeskIntegration, wingclaimSevdeskIntegration } from './wingclaimSevdeskIntegration';

/**
 * Initialize the application database
 * Call this function when the app starts to ensure database is ready
 */
export async function initializeApp(): Promise<void> {
  try {
    console.log('Initializing WingClaim database...');
    
    // Check if migration is needed
    const migrationInfo = await DatabaseMigration.checkMigrationStatus();
    
    if (migrationInfo.needsMigration) {
      console.log('Database migration required:', migrationInfo.migrationSteps);
      await DatabaseMigration.migrate();
    } else {
      console.log('Database is up to date');
    }
    
    // Verify database health
    const healthInfo = await DatabaseMigration.getHealthInfo();
    
    if (healthInfo.isHealthy) {
      console.log(`Database ready: ${healthInfo.airportCount} airports, ${healthInfo.airlineCount} airlines`);
    } else {
      console.warn('Database health issues detected:', healthInfo.issues);
    }
    
  } catch (error) {
    console.error('Failed to initialize application database:', error);
    throw error;
  }
}