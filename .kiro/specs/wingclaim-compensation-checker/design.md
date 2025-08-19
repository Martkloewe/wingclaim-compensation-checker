# Design Document

## Overview

WingClaim is a Next.js-based progressive web application that provides flight compensation eligibility checking through a multi-step wizard interface. The application operates primarily client-side with offline capabilities, using local data storage for airports and airlines, and integrates with payment providers for PDF generation. The system implements a rules engine for compensation calculation based on international aviation regulations.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    A[Landing Page] --> B[Multi-Step Wizard]
    B --> C[Distance Calculator]
    B --> D[Rules Engine]
    C --> E[Results Display]
    D --> E
    E --> F[Payment Gateway]
    F --> G[PDF Generator]
    
    H[Local Database] --> B
    H --> C
    H --> D
    
    I[Service Worker] --> H
    I --> B
    
    J[Feedback System] --> K[Email Service]
```

### Technology Stack

- **Frontend Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with custom design system
- **State Management**: React Context + useReducer for wizard state
- **Local Storage**: IndexedDB for offline data persistence
- **Distance Calculation**: Custom Haversine formula implementation
- **Payment Processing**: Stripe integration (primary), PayPal (secondary)
- **PDF Generation**: pdf-lib for client-side PDF creation
- **Offline Support**: Service Worker with cache-first strategy
- **Email Service**: EmailJS for feedback form submissions

### Data Flow

1. User navigates through 6-step wizard
2. Each step validates and stores data in React state
3. Step 4 triggers distance calculation using local airport coordinates
4. Step 5 applies rules engine based on calculated distance and flight details
5. Step 6 displays results with option to purchase PDF
6. Payment processing triggers PDF generation and download

## Components and Interfaces

### Core Components

#### 1. Landing Page (`/`)
- Hero section with brand colors and value proposition
- Call-to-action button leading to wizard
- Responsive design with mobile-first approach

#### 2. Multi-Step Wizard (`/claim`)
- **WizardContainer**: Main container managing step progression
- **StepIndicator**: Visual progress indicator (1-6)
- **StepOne**: Flight details input with autocomplete
- **StepTwo**: Problem type selection
- **StepThree**: Additional details based on problem type
- **StepFour**: Distance calculation (automatic)
- **StepFive**: Rules engine application (automatic)
- **StepSix**: Results display and PDF purchase

#### 3. Autocomplete Components
- **AirportAutocomplete**: IATA code search with fuzzy matching
- **AirlineAutocomplete**: Airline search with carrier code lookup

#### 4. Payment Components
- **PaymentModal**: Stripe Elements integration
- **PaymentSuccess**: Confirmation and PDF download trigger

#### 5. PDF Components
- **PDFGenerator**: Client-side PDF creation using pdf-lib
- **ClaimLetterTemplate**: Structured PDF template

### Data Models

#### Flight Data Model
```typescript
interface FlightData {
  departureAirport: Airport;
  arrivalAirport: Airport;
  flightDate: Date;
  airline: Airline;
  problemType: ProblemType;
  additionalDetails: AdditionalDetails;
  distance?: number;
  applicableLaw?: CompensationLaw;
  eligibility?: EligibilityResult;
}

interface Airport {
  iataCode: string;
  name: string;
  city: string;
  country: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

interface Airline {
  iataCode: string;
  name: string;
  country: string;
}

type ProblemType = 'delay' | 'cancellation' | 'denied-boarding' | 'downgrade' | 'baggage';

interface AdditionalDetails {
  delayDuration?: number;
  foodHotelProvided?: boolean;
  baggageDelayDays?: number;
  advanceNotice?: number;
}

type CompensationLaw = 'EU261' | 'UK261' | 'MONTREAL' | 'US_DOT';

interface EligibilityResult {
  eligible: boolean;
  compensationAmount?: number;
  currency: string;
  reasoning: string;
  distanceBand?: 'short' | 'medium' | 'long';
}
```

### Rules Engine Architecture

#### Distance Calculation Service
```typescript
class DistanceCalculator {
  static calculateHaversineDistance(
    coord1: Coordinates, 
    coord2: Coordinates
  ): number {
    // Haversine formula implementation
    // Returns distance in kilometers
  }
}
```

#### Compensation Rules Engine
```typescript
class CompensationRulesEngine {
  static determineApplicableLaw(
    airline: Airline, 
    route: Route
  ): CompensationLaw;
  
  static calculateCompensation(
    flightData: FlightData
  ): EligibilityResult;
  
  private static applyEU261Rules(data: FlightData): EligibilityResult;
  private static applyMontrealRules(data: FlightData): EligibilityResult;
  private static applyUSDOTRules(data: FlightData): EligibilityResult;
}
```

## Data Models

### Local Database Schema

#### Airports Collection
- Primary key: IATA code
- Fields: name, city, country, coordinates (lat/lng)
- Indexes: city, country for search optimization

#### Airlines Collection  
- Primary key: IATA code
- Fields: name, country
- Indexes: name for autocomplete search

#### Compensation Rules Collection
- Distance bands and thresholds for EU261/UK261
- SDR limits for Montreal Convention
- US-DOT compensation tables

### State Management

#### Wizard State Context
```typescript
interface WizardState {
  currentStep: number;
  flightData: Partial<FlightData>;
  isLoading: boolean;
  errors: Record<string, string>;
  paymentStatus: 'idle' | 'processing' | 'success' | 'error';
}

type WizardAction = 
  | { type: 'SET_STEP'; payload: number }
  | { type: 'UPDATE_FLIGHT_DATA'; payload: Partial<FlightData> }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: { field: string; message: string } }
  | { type: 'CLEAR_ERRORS' }
  | { type: 'SET_PAYMENT_STATUS'; payload: WizardState['paymentStatus'] };
```

## Error Handling

### Client-Side Error Boundaries
- **WizardErrorBoundary**: Catches and displays wizard-specific errors
- **PaymentErrorBoundary**: Handles payment processing errors
- **OfflineErrorBoundary**: Manages offline state and connectivity issues

### Error Types and Handling
1. **Validation Errors**: Form field validation with inline error messages
2. **Network Errors**: Graceful degradation for offline mode
3. **Payment Errors**: Clear error messages with retry options
4. **PDF Generation Errors**: Fallback to email delivery option
5. **Data Loading Errors**: Retry mechanisms for local database operations

### Error Recovery Strategies
- Automatic retry for transient network errors
- Local storage backup for form data
- Progressive enhancement for offline functionality
- Clear user feedback for all error states

## Testing Strategy

### Unit Testing
- **Distance Calculator**: Test Haversine formula accuracy with known coordinates
- **Rules Engine**: Test compensation calculations for all law types
- **Form Validation**: Test all input validation rules
- **PDF Generation**: Test PDF structure and content accuracy

### Integration Testing
- **Wizard Flow**: End-to-end testing of complete user journey
- **Payment Integration**: Test Stripe/PayPal payment flows
- **Offline Functionality**: Test service worker and IndexedDB operations
- **Autocomplete**: Test search functionality with local data

### E2E Testing
- **Complete Claim Process**: From landing page to PDF download
- **Cross-Browser Compatibility**: Test on major browsers
- **Mobile Responsiveness**: Test on various device sizes
- **Accessibility**: Test with screen readers and keyboard navigation

### Performance Testing
- **Local Database Queries**: Ensure fast autocomplete responses
- **PDF Generation**: Test generation time for large documents
- **Offline Loading**: Test service worker cache performance
- **Bundle Size**: Monitor and optimize JavaScript bundle size

### Test Data Strategy
- Mock airport database with representative global airports
- Mock airline database with major carriers
- Test cases covering all compensation law scenarios
- Edge cases for distance calculations and rule applications

## Security Considerations

### Payment Security
- PCI DSS compliance through Stripe/PayPal
- No storage of payment information client-side
- HTTPS enforcement for all payment operations

### Data Privacy
- No personal data stored permanently
- Local storage cleared after session completion
- GDPR compliance for EU users
- Clear privacy policy and data handling disclosure

### Client-Side Security
- Input sanitization for all form fields
- XSS prevention in dynamic content rendering
- Content Security Policy headers
- Secure PDF generation without external dependencies