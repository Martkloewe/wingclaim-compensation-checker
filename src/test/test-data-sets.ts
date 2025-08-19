/**
 * Umfassende Testdatensätze für alle Entschädigungsszenarien
 */

export interface TestFlightData {
  id: string;
  description: string;
  departureAirport: {
    iataCode: string;
    name: string;
    city: string;
    country: string;
    coordinates: { latitude: number; longitude: number };
  };
  arrivalAirport: {
    iataCode: string;
    name: string;
    city: string;
    country: string;
    coordinates: { latitude: number; longitude: number };
  };
  airline: {
    iataCode: string;
    name: string;
    country: string;
  };
  flightDate: string;
  problemType: 'delay' | 'cancellation' | 'denied-boarding' | 'downgrade' | 'baggage';
  additionalDetails: any;
  expectedLaw: 'EU261' | 'UK261' | 'MONTREAL' | 'US_DOT';
  expectedEligible: boolean;
  expectedCompensation?: number;
  expectedCurrency: string;
  expectedDistanceBand?: 'short' | 'medium' | 'long';
  expectedDistance: number;
}

// EU261 Testfälle
export const eu261TestCases: TestFlightData[] = [
  {
    id: 'eu261-short-delay-eligible',
    description: 'EU261 - Kurze Strecke, 3h Verspätung, berechtigt',
    departureAirport: {
      iataCode: 'FRA',
      name: 'Frankfurt Airport',
      city: 'Frankfurt',
      country: 'Germany',
      coordinates: { latitude: 50.0379, longitude: 8.5622 }
    },
    arrivalAirport: {
      iataCode: 'MUC',
      name: 'Munich Airport',
      city: 'Munich',
      country: 'Germany',
      coordinates: { latitude: 48.3538, longitude: 11.7861 }
    },
    airline: {
      iataCode: 'LH',
      name: 'Lufthansa',
      country: 'Germany'
    },
    flightDate: '2024-01-15',
    problemType: 'delay',
    additionalDetails: {
      delayDuration: 3,
      foodHotelProvided: false
    },
    expectedLaw: 'EU261',
    expectedEligible: true,
    expectedCompensation: 250,
    expectedCurrency: 'EUR',
    expectedDistanceBand: 'short',
    expectedDistance: 299
  },
  {
    id: 'eu261-medium-delay-eligible',
    description: 'EU261 - Mittlere Strecke, 4h Verspätung, berechtigt',
    departureAirport: {
      iataCode: 'FRA',
      name: 'Frankfurt Airport',
      city: 'Frankfurt',
      country: 'Germany',
      coordinates: { latitude: 50.0379, longitude: 8.5622 }
    },
    arrivalAirport: {
      iataCode: 'BCN',
      name: 'Barcelona Airport',
      city: 'Barcelona',
      country: 'Spain',
      coordinates: { latitude: 41.2971, longitude: 2.0833 }
    },
    airline: {
      iataCode: 'LH',
      name: 'Lufthansa',
      country: 'Germany'
    },
    flightDate: '2024-01-15',
    problemType: 'delay',
    additionalDetails: {
      delayDuration: 4,
      foodHotelProvided: true
    },
    expectedLaw: 'EU261',
    expectedEligible: true,
    expectedCompensation: 400,
    expectedCurrency: 'EUR',
    expectedDistanceBand: 'medium',
    expectedDistance: 1098
  },
  {
    id: 'eu261-long-delay-eligible',
    description: 'EU261 - Lange Strecke, 5h Verspätung, berechtigt',
    departureAirport: {
      iataCode: 'FRA',
      name: 'Frankfurt Airport',
      city: 'Frankfurt',
      country: 'Germany',
      coordinates: { latitude: 50.0379, longitude: 8.5622 }
    },
    arrivalAirport: {
      iataCode: 'JFK',
      name: 'John F. Kennedy International Airport',
      city: 'New York',
      country: 'United States',
      coordinates: { latitude: 40.6413, longitude: -73.7781 }
    },
    airline: {
      iataCode: 'LH',
      name: 'Lufthansa',
      country: 'Germany'
    },
    flightDate: '2024-01-15',
    problemType: 'delay',
    additionalDetails: {
      delayDuration: 5,
      foodHotelProvided: false
    },
    expectedLaw: 'EU261',
    expectedEligible: true,
    expectedCompensation: 600,
    expectedCurrency: 'EUR',
    expectedDistanceBand: 'long',
    expectedDistance: 6200
  },
  {
    id: 'eu261-cancellation-short-notice',
    description: 'EU261 - Stornierung mit kurzer Vorankündigung',
    departureAirport: {
      iataCode: 'FRA',
      name: 'Frankfurt Airport',
      city: 'Frankfurt',
      country: 'Germany',
      coordinates: { latitude: 50.0379, longitude: 8.5622 }
    },
    arrivalAirport: {
      iataCode: 'CDG',
      name: 'Charles de Gaulle Airport',
      city: 'Paris',
      country: 'France',
      coordinates: { latitude: 49.0097, longitude: 2.5479 }
    },
    airline: {
      iataCode: 'AF',
      name: 'Air France',
      country: 'France'
    },
    flightDate: '2024-01-15',
    problemType: 'cancellation',
    additionalDetails: {
      advanceNotice: 5 // 5 Tage Vorankündigung
    },
    expectedLaw: 'EU261',
    expectedEligible: true,
    expectedCompensation: 250,
    expectedCurrency: 'EUR',
    expectedDistanceBand: 'short',
    expectedDistance: 479
  },
  {
    id: 'eu261-denied-boarding',
    description: 'EU261 - Verweigerung der Beförderung',
    departureAirport: {
      iataCode: 'FRA',
      name: 'Frankfurt Airport',
      city: 'Frankfurt',
      country: 'Germany',
      coordinates: { latitude: 50.0379, longitude: 8.5622 }
    },
    arrivalAirport: {
      iataCode: 'LHR',
      name: 'London Heathrow Airport',
      city: 'London',
      country: 'United Kingdom',
      coordinates: { latitude: 51.4700, longitude: -0.4543 }
    },
    airline: {
      iataCode: 'BA',
      name: 'British Airways',
      country: 'United Kingdom'
    },
    flightDate: '2024-01-15',
    problemType: 'denied-boarding',
    additionalDetails: {},
    expectedLaw: 'EU261',
    expectedEligible: true,
    expectedCompensation: 250,
    expectedCurrency: 'EUR',
    expectedDistanceBand: 'short',
    expectedDistance: 659
  }
];

// UK261 Testfälle (Post-Brexit)
export const uk261TestCases: TestFlightData[] = [
  {
    id: 'uk261-domestic-delay',
    description: 'UK261 - Inlandsflug UK, 3h Verspätung',
    departureAirport: {
      iataCode: 'LHR',
      name: 'London Heathrow Airport',
      city: 'London',
      country: 'United Kingdom',
      coordinates: { latitude: 51.4700, longitude: -0.4543 }
    },
    arrivalAirport: {
      iataCode: 'EDI',
      name: 'Edinburgh Airport',
      city: 'Edinburgh',
      country: 'United Kingdom',
      coordinates: { latitude: 55.9500, longitude: -3.3725 }
    },
    airline: {
      iataCode: 'BA',
      name: 'British Airways',
      country: 'United Kingdom'
    },
    flightDate: '2024-01-15',
    problemType: 'delay',
    additionalDetails: {
      delayDuration: 3,
      foodHotelProvided: false
    },
    expectedLaw: 'UK261',
    expectedEligible: true,
    expectedCompensation: 250,
    expectedCurrency: 'GBP',
    expectedDistanceBand: 'short',
    expectedDistance: 534
  }
];

// Montreal Convention Testfälle
export const montrealTestCases: TestFlightData[] = [
  {
    id: 'montreal-baggage-delay',
    description: 'Montreal - Gepäckverspätung international',
    departureAirport: {
      iataCode: 'JFK',
      name: 'John F. Kennedy International Airport',
      city: 'New York',
      country: 'United States',
      coordinates: { latitude: 40.6413, longitude: -73.7781 }
    },
    arrivalAirport: {
      iataCode: 'NRT',
      name: 'Narita International Airport',
      city: 'Tokyo',
      country: 'Japan',
      coordinates: { latitude: 35.7647, longitude: 140.3864 }
    },
    airline: {
      iataCode: 'JL',
      name: 'Japan Airlines',
      country: 'Japan'
    },
    flightDate: '2024-01-15',
    problemType: 'baggage',
    additionalDetails: {
      baggageDelayDays: 3
    },
    expectedLaw: 'MONTREAL',
    expectedEligible: true,
    expectedCompensation: 1500, // SDR Limit
    expectedCurrency: 'USD',
    expectedDistance: 10838
  }
];

// US-DOT Testfälle
export const usDotTestCases: TestFlightData[] = [
  {
    id: 'usdot-domestic-denied-boarding',
    description: 'US-DOT - Inlandsflug USA, Verweigerung der Beförderung',
    departureAirport: {
      iataCode: 'JFK',
      name: 'John F. Kennedy International Airport',
      city: 'New York',
      country: 'United States',
      coordinates: { latitude: 40.6413, longitude: -73.7781 }
    },
    arrivalAirport: {
      iataCode: 'LAX',
      name: 'Los Angeles International Airport',
      city: 'Los Angeles',
      country: 'United States',
      coordinates: { latitude: 33.9425, longitude: -118.4081 }
    },
    airline: {
      iataCode: 'AA',
      name: 'American Airlines',
      country: 'United States'
    },
    flightDate: '2024-01-15',
    problemType: 'denied-boarding',
    additionalDetails: {},
    expectedLaw: 'US_DOT',
    expectedEligible: true,
    expectedCompensation: 1350, // 4x Ticketpreis (angenommen $337.50)
    expectedCurrency: 'USD',
    expectedDistance: 3944
  },
  {
    id: 'usdot-tarmac-delay',
    description: 'US-DOT - Tarmac Delay über 3 Stunden',
    departureAirport: {
      iataCode: 'ORD',
      name: 'Chicago O\'Hare International Airport',
      city: 'Chicago',
      country: 'United States',
      coordinates: { latitude: 41.9742, longitude: -87.9073 }
    },
    arrivalAirport: {
      iataCode: 'MIA',
      name: 'Miami International Airport',
      city: 'Miami',
      country: 'United States',
      coordinates: { latitude: 25.7959, longitude: -80.2870 }
    },
    airline: {
      iataCode: 'UA',
      name: 'United Airlines',
      country: 'United States'
    },
    flightDate: '2024-01-15',
    problemType: 'delay',
    additionalDetails: {
      delayDuration: 4,
      tarmacDelay: true
    },
    expectedLaw: 'US_DOT',
    expectedEligible: true,
    expectedCompensation: 0, // Keine Geldentschädigung, aber Recht auf Ausstieg
    expectedCurrency: 'USD',
    expectedDistance: 1883
  }
];

// Negative Testfälle (nicht berechtigt)
export const negativeTestCases: TestFlightData[] = [
  {
    id: 'eu261-short-delay-not-eligible',
    description: 'EU261 - Kurze Verspätung unter Schwellenwert',
    departureAirport: {
      iataCode: 'FRA',
      name: 'Frankfurt Airport',
      city: 'Frankfurt',
      country: 'Germany',
      coordinates: { latitude: 50.0379, longitude: 8.5622 }
    },
    arrivalAirport: {
      iataCode: 'MUC',
      name: 'Munich Airport',
      city: 'Munich',
      country: 'Germany',
      coordinates: { latitude: 48.3538, longitude: 11.7861 }
    },
    airline: {
      iataCode: 'LH',
      name: 'Lufthansa',
      country: 'Germany'
    },
    flightDate: '2024-01-15',
    problemType: 'delay',
    additionalDetails: {
      delayDuration: 2, // Unter 3h Schwellenwert
      foodHotelProvided: false
    },
    expectedLaw: 'EU261',
    expectedEligible: false,
    expectedCurrency: 'EUR',
    expectedDistanceBand: 'short',
    expectedDistance: 299
  },
  {
    id: 'eu261-cancellation-long-notice',
    description: 'EU261 - Stornierung mit ausreichender Vorankündigung',
    departureAirport: {
      iataCode: 'FRA',
      name: 'Frankfurt Airport',
      city: 'Frankfurt',
      country: 'Germany',
      coordinates: { latitude: 50.0379, longitude: 8.5622 }
    },
    arrivalAirport: {
      iataCode: 'CDG',
      name: 'Charles de Gaulle Airport',
      city: 'Paris',
      country: 'France',
      coordinates: { latitude: 49.0097, longitude: 2.5479 }
    },
    airline: {
      iataCode: 'AF',
      name: 'Air France',
      country: 'France'
    },
    flightDate: '2024-01-15',
    problemType: 'cancellation',
    additionalDetails: {
      advanceNotice: 20 // Über 14 Tage Vorankündigung
    },
    expectedLaw: 'EU261',
    expectedEligible: false,
    expectedCurrency: 'EUR',
    expectedDistanceBand: 'short',
    expectedDistance: 479
  }
];

// Edge Cases
export const edgeCaseTestData: TestFlightData[] = [
  {
    id: 'edge-exactly-1500km',
    description: 'Edge Case - Exakt 1500km Grenze zwischen medium/long',
    departureAirport: {
      iataCode: 'FRA',
      name: 'Frankfurt Airport',
      city: 'Frankfurt',
      country: 'Germany',
      coordinates: { latitude: 50.0379, longitude: 8.5622 }
    },
    arrivalAirport: {
      iataCode: 'ATH',
      name: 'Athens International Airport',
      city: 'Athens',
      country: 'Greece',
      coordinates: { latitude: 37.9364, longitude: 23.9445 }
    },
    airline: {
      iataCode: 'A3',
      name: 'Aegean Airlines',
      country: 'Greece'
    },
    flightDate: '2024-01-15',
    problemType: 'delay',
    additionalDetails: {
      delayDuration: 3,
      foodHotelProvided: false
    },
    expectedLaw: 'EU261',
    expectedEligible: true,
    expectedCompensation: 400, // Medium distance
    expectedCurrency: 'EUR',
    expectedDistanceBand: 'medium',
    expectedDistance: 1500
  },
  {
    id: 'edge-connecting-flight',
    description: 'Edge Case - Anschlussflug verpasst',
    departureAirport: {
      iataCode: 'FRA',
      name: 'Frankfurt Airport',
      city: 'Frankfurt',
      country: 'Germany',
      coordinates: { latitude: 50.0379, longitude: 8.5622 }
    },
    arrivalAirport: {
      iataCode: 'SIN',
      name: 'Singapore Changi Airport',
      city: 'Singapore',
      country: 'Singapore',
      coordinates: { latitude: 1.3644, longitude: 103.9915 }
    },
    airline: {
      iataCode: 'SQ',
      name: 'Singapore Airlines',
      country: 'Singapore'
    },
    flightDate: '2024-01-15',
    problemType: 'delay',
    additionalDetails: {
      delayDuration: 6,
      connectingFlight: true,
      missedConnection: true
    },
    expectedLaw: 'EU261',
    expectedEligible: true,
    expectedCompensation: 600,
    expectedCurrency: 'EUR',
    expectedDistanceBand: 'long',
    expectedDistance: 10309
  }
];

// Alle Testdatensätze kombiniert
export const allTestCases: TestFlightData[] = [
  ...eu261TestCases,
  ...uk261TestCases,
  ...montrealTestCases,
  ...usDotTestCases,
  ...negativeTestCases,
  ...edgeCaseTestData
];

// Hilfsfunktionen für Tests
export const getTestCasesByLaw = (law: string): TestFlightData[] => {
  return allTestCases.filter(testCase => testCase.expectedLaw === law);
};

export const getTestCasesByProblemType = (problemType: string): TestFlightData[] => {
  return allTestCases.filter(testCase => testCase.problemType === problemType);
};

export const getEligibleTestCases = (): TestFlightData[] => {
  return allTestCases.filter(testCase => testCase.expectedEligible);
};

export const getNonEligibleTestCases = (): TestFlightData[] => {
  return allTestCases.filter(testCase => !testCase.expectedEligible);
};

// Mock-Daten für Autocomplete-Tests
export const mockAirportData = [
  {
    iataCode: 'FRA',
    name: 'Frankfurt Airport',
    city: 'Frankfurt',
    country: 'Germany',
    coordinates: { latitude: 50.0379, longitude: 8.5622 }
  },
  {
    iataCode: 'MUC',
    name: 'Munich Airport',
    city: 'Munich',
    country: 'Germany',
    coordinates: { latitude: 48.3538, longitude: 11.7861 }
  },
  {
    iataCode: 'JFK',
    name: 'John F. Kennedy International Airport',
    city: 'New York',
    country: 'United States',
    coordinates: { latitude: 40.6413, longitude: -73.7781 }
  },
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
  }
];

export const mockAirlineData = [
  {
    iataCode: 'LH',
    name: 'Lufthansa',
    country: 'Germany'
  },
  {
    iataCode: 'BA',
    name: 'British Airways',
    country: 'United Kingdom'
  },
  {
    iataCode: 'AF',
    name: 'Air France',
    country: 'France'
  },
  {
    iataCode: 'AA',
    name: 'American Airlines',
    country: 'United States'
  },
  {
    iataCode: 'UA',
    name: 'United Airlines',
    country: 'United States'
  }
];