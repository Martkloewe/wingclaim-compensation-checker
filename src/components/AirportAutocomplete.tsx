/**
 * AirportAutocomplete Component
 * Provides fuzzy search functionality for airports with keyboard navigation and accessibility
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Airport } from '../types/flight';
import { databaseService } from '../services/database';

interface AirportAutocompleteProps {
  value: Airport | null;
  onChange: (airport: Airport | null) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  label?: string;
  id?: string;
  required?: boolean;
}

export const AirportAutocomplete: React.FC<AirportAutocompleteProps> = ({
  value,
  onChange,
  placeholder = "Flughafen suchen...",
  disabled = false,
  error,
  label,
  id,
  required = false
}) => {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<Airport[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Update input value when value prop changes
  useEffect(() => {
    if (value) {
      setInputValue(`${value.name} (${value.iataCode}) - ${value.city}, ${value.country}`);
    } else {
      setInputValue('');
    }
  }, [value]);

  // Optimized debounced search with caching
  const searchCache = useRef<Map<string, Airport[]>>(new Map());
  
  const debouncedSearch = useCallback(async (query: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(async () => {
      if (query.length < 2) {
        setSuggestions([]);
        setIsOpen(false);
        return;
      }

      // Check cache first
      const normalizedQuery = query.toLowerCase().trim();
      if (searchCache.current.has(normalizedQuery)) {
        const cachedResults = searchCache.current.get(normalizedQuery)!;
        setSuggestions(cachedResults);
        setIsOpen(cachedResults.length > 0);
        setHighlightedIndex(-1);
        return;
      }

      setIsLoading(true);
      try {
        const results = await databaseService.searchAirports(query);
        const limitedResults = results.slice(0, 8); // Reduced from 10 to 8 for better performance
        
        // Cache results
        searchCache.current.set(normalizedQuery, limitedResults);
        
        // Limit cache size to prevent memory issues
        if (searchCache.current.size > 50) {
          const firstKey = searchCache.current.keys().next().value;
          searchCache.current.delete(firstKey);
        }
        
        setSuggestions(limitedResults);
        setIsOpen(limitedResults.length > 0);
        setHighlightedIndex(-1);
      } catch (error) {
        console.error('Airport search error:', error);
        setSuggestions([]);
        setIsOpen(false);
      } finally {
        setIsLoading(false);
      }
    }, 200); // Reduced debounce time from 300ms to 200ms for better responsiveness
  }, []);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    
    // Clear selection if input doesn't match current value
    if (value && !newValue.includes(value.iataCode)) {
      onChange(null);
    }
    
    debouncedSearch(newValue);
  };

  // Handle suggestion selection
  const handleSuggestionSelect = (airport: Airport) => {
    onChange(airport);
    setIsOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.blur();
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' && suggestions.length > 0) {
        setIsOpen(true);
        setHighlightedIndex(0);
        e.preventDefault();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && suggestions[highlightedIndex]) {
          handleSuggestionSelect(suggestions[highlightedIndex]);
        }
        break;
      
      case 'Escape':
        setIsOpen(false);
        setHighlightedIndex(-1);
        inputRef.current?.blur();
        break;
      
      case 'Tab':
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;
    }
  };

  // Handle input focus
  const handleFocus = () => {
    if (suggestions.length > 0) {
      setIsOpen(true);
    }
  };

  // Handle input blur
  const handleBlur = () => {
    // Delay closing to allow for suggestion clicks
    setTimeout(() => {
      if (!listRef.current?.contains(document.activeElement)) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    }, 150);
  };

  // Scroll highlighted item into view
  useEffect(() => {
    if (highlightedIndex >= 0 && listRef.current) {
      const highlightedElement = listRef.current.children[highlightedIndex] as HTMLElement;
      if (highlightedElement) {
        highlightedElement.scrollIntoView({
          block: 'nearest',
          behavior: 'smooth'
        });
      }
    }
  }, [highlightedIndex]);

  const inputId = id || 'airport-autocomplete';
  const listId = `${inputId}-list`;

  return (
    <div className="relative">
      {label && (
        <label 
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`
            w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-navy focus:border-transparent
            ${error ? 'border-red-500' : 'border-gray-300'}
            ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}
          `}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-owns={listId}
          aria-autocomplete="list"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${inputId}-error` : undefined}
          role="combobox"
        />
        
        {isLoading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2" aria-hidden="true">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-brand-navy" role="status" aria-label="Loading airport suggestions"></div>
          </div>
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto"
        >
          {suggestions.map((airport, index) => (
            <li
              key={airport.iataCode}
              role="option"
              aria-selected={index === highlightedIndex}
              className={`
                px-3 py-2 cursor-pointer border-b border-gray-100 last:border-b-0
                ${index === highlightedIndex ? 'bg-blue-50 text-blue-900' : 'hover:bg-gray-50'}
              `}
              onClick={() => handleSuggestionSelect(airport)}
              onMouseEnter={() => setHighlightedIndex(index)}
            >
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium text-sm">
                    {airport.name} ({airport.iataCode})
                  </div>
                  <div className="text-xs text-gray-600">
                    {airport.city}, {airport.country}
                  </div>
                </div>
                <div className="text-xs text-gray-500 font-mono">
                  {airport.iataCode}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="mt-1 text-sm text-red-600" role="alert" id={`${inputId}-error`} aria-live="polite">
          {error}
        </p>
      )}
      
      {inputValue.length >= 2 && suggestions.length === 0 && !isLoading && (
        <div className="mt-2 text-sm text-gray-600">
          Flughafen nicht gefunden?{' '}
          <button
            type="button"
            onClick={() => {
              // This will be handled by parent component
              const event = new CustomEvent('airport-not-found', {
                detail: { searchTerm: inputValue }
              });
              document.dispatchEvent(event);
            }}
            className="text-blue-600 hover:text-blue-800 underline"
          >
            Fehlenden Flughafen melden
          </button>
        </div>
      )}
    </div>
  );
};