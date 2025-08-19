/**
 * Form Recovery Hook
 * Provides automatic form data backup and recovery functionality
 */

import { useCallback, useEffect, useRef } from 'react';
import { errorHandler } from '@/services/errorHandler';

export interface UseFormRecoveryOptions {
  formId: string;
  autoSave?: boolean;
  saveInterval?: number;
  maxAge?: number; // Maximum age of backup data in milliseconds
}

export function useFormRecovery<T extends Record<string, any>>(
  formData: T,
  options: UseFormRecoveryOptions
) {
  const {
    formId,
    autoSave = true,
    saveInterval = 5000, // 5 seconds
    maxAge = 24 * 60 * 60 * 1000, // 24 hours
  } = options;

  const saveTimeoutRef = useRef<NodeJS.Timeout>();
  const lastSaveRef = useRef<string>('');

  // Save form data
  const saveFormData = useCallback((data: T) => {
    try {
      const dataToSave = {
        data,
        timestamp: Date.now(),
        version: '1.0',
      };
      
      localStorage.setItem(`form_backup_${formId}`, JSON.stringify(dataToSave));
      lastSaveRef.current = JSON.stringify(data);
    } catch (error) {
      console.warn('Failed to save form data:', error);
    }
  }, [formId]);

  // Load form data
  const loadFormData = useCallback((): T | null => {
    try {
      const savedData = localStorage.getItem(`form_backup_${formId}`);
      if (!savedData) {
        return null;
      }

      const parsed = JSON.parse(savedData);
      
      // Check if data is too old
      if (parsed.timestamp && (Date.now() - parsed.timestamp) > maxAge) {
        clearFormData();
        return null;
      }

      return parsed.data || null;
    } catch (error) {
      console.warn('Failed to load form data:', error);
      return null;
    }
  }, [formId, maxAge]);

  // Clear form data
  const clearFormData = useCallback(() => {
    try {
      localStorage.removeItem(`form_backup_${formId}`);
      lastSaveRef.current = '';
    } catch (error) {
      console.warn('Failed to clear form data:', error);
    }
  }, [formId]);

  // Check if recovery data exists
  const hasRecoveryData = useCallback((): boolean => {
    const data = loadFormData();
    return data !== null && Object.keys(data).length > 0;
  }, [loadFormData]);

  // Get recovery data age
  const getRecoveryDataAge = useCallback((): number | null => {
    try {
      const savedData = localStorage.getItem(`form_backup_${formId}`);
      if (!savedData) {
        return null;
      }

      const parsed = JSON.parse(savedData);
      return parsed.timestamp ? Date.now() - parsed.timestamp : null;
    } catch (error) {
      return null;
    }
  }, [formId]);

  // Auto-save effect
  useEffect(() => {
    if (!autoSave) {
      return;
    }

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Check if data has changed
    const currentDataString = JSON.stringify(formData);
    if (currentDataString === lastSaveRef.current) {
      return;
    }

    // Set new timeout for saving
    saveTimeoutRef.current = setTimeout(() => {
      saveFormData(formData);
    }, saveInterval);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [formData, autoSave, saveInterval, saveFormData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    saveFormData,
    loadFormData,
    clearFormData,
    hasRecoveryData,
    getRecoveryDataAge,
  };
}