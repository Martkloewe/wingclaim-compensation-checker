/**
 * Demo component to showcase Autocomplete functionality
 * This component demonstrates the usage of both AirportAutocomplete and AirlineAutocomplete
 */

import React, { useState, useEffect } from 'react';
import { AirportAutocomplete, AirlineAutocomplete } from './index';
import { Airport, Airline } from '../types/flight';
import { DataInitializer } from '../services/dataInitializer';

export const AutocompleteDemo: React.FC = () => {
  const [departureAirport, setDepartureAirport] = useState<Airport | null>(null);
  const [arrivalAirport, setArrivalAirport] = useState<Airport | null>(null);
  const [airline, setAirline] = useState<Airline | null>(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [error, setError] = useState<string>('');

  // Initialize data on component mount
  useEffect(() => {
    const initData = async () => {
      try {
        await DataInitializer.initializeData();
        setIsDataLoaded(true);
      } catch (err) {
        console.error('Failed to initialize data:', err);
        setError('Fehler beim Laden der Daten');
      }
    };

    initData();
  }, []);

  const handleReset = () => {
    setDepartureAirport(null);
    setArrivalAirport(null);
    setAirline(null);
  };

  if (!isDataLoaded) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-2">Lade Daten...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-800">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Autocomplete Demo
        </h2>
        
        <div className="space-y-6">
          <AirportAutocomplete
            value={departureAirport}
            onChange={setDepartureAirport}
            label="Abflughafen"
            placeholder="Abflughafen suchen (z.B. London, LHR, Heathrow)..."
            required
          />

          <AirportAutocomplete
            value={arrivalAirport}
            onChange={setArrivalAirport}
            label="Ankunftsflughafen"
            placeholder="Ankunftsflughafen suchen..."
            required
          />

          <AirlineAutocomplete
            value={airline}
            onChange={setAirline}
            label="Fluggesellschaft"
            placeholder="Fluggesellschaft suchen (z.B. Lufthansa, LH)..."
            required
          />

          <div className="flex space-x-4">
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Zurücksetzen
            </button>
          </div>

          {(departureAirport || arrivalAirport || airline) && (
            <div className="mt-6 p-4 bg-gray-50 rounded-md">
              <h3 className="text-lg font-semibold mb-3">Ausgewählte Werte:</h3>
              
              {departureAirport && (
                <div className="mb-2">
                  <strong>Abflughafen:</strong> {departureAirport.name} ({departureAirport.iataCode}) - {departureAirport.city}, {departureAirport.country}
                </div>
              )}
              
              {arrivalAirport && (
                <div className="mb-2">
                  <strong>Ankunftsflughafen:</strong> {arrivalAirport.name} ({arrivalAirport.iataCode}) - {arrivalAirport.city}, {arrivalAirport.country}
                </div>
              )}
              
              {airline && (
                <div className="mb-2">
                  <strong>Fluggesellschaft:</strong> {airline.name} ({airline.iataCode}) - {airline.country}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};