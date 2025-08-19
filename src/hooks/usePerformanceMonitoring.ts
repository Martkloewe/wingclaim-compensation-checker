/**
 * Performance Monitoring Hook
 * Provides utilities for monitoring application performance
 */

import { useEffect, useRef, useCallback } from 'react';

interface PerformanceMetrics {
  renderTime: number;
  interactionTime: number;
  memoryUsage?: {
    used: number;
    total: number;
  };
}

interface UsePerformanceMonitoringOptions {
  trackRender?: boolean;
  trackInteractions?: boolean;
  trackMemory?: boolean;
  onMetrics?: (metrics: PerformanceMetrics) => void;
}

export const usePerformanceMonitoring = (
  componentName: string,
  options: UsePerformanceMonitoringOptions = {}
) => {
  const {
    trackRender = true,
    trackInteractions = false,
    trackMemory = false,
    onMetrics,
  } = options;

  const renderStartTime = useRef<number>(0);
  const interactionStartTime = useRef<number>(0);
  const metricsRef = useRef<Partial<PerformanceMetrics>>({});

  // Track component render time
  useEffect(() => {
    if (!trackRender) return;

    renderStartTime.current = performance.now();

    return () => {
      const renderTime = performance.now() - renderStartTime.current;
      metricsRef.current.renderTime = renderTime;

      // Log slow renders in development
      if (process.env.NODE_ENV === 'development' && renderTime > 16) {
        console.warn(`Slow render detected in ${componentName}: ${renderTime.toFixed(2)}ms`);
      }
    };
  }, [componentName, trackRender]);

  // Track memory usage
  useEffect(() => {
    if (!trackMemory || typeof window === 'undefined') return;

    const measureMemory = () => {
      // @ts-ignore - performance.memory is not in all browsers
      if (performance.memory) {
        // @ts-ignore
        const { usedJSHeapSize, totalJSHeapSize } = performance.memory;
        metricsRef.current.memoryUsage = {
          used: usedJSHeapSize,
          total: totalJSHeapSize,
        };
      }
    };

    measureMemory();
    const interval = setInterval(measureMemory, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, [trackMemory]);

  // Track user interactions
  const trackInteraction = useCallback((interactionName: string) => {
    if (!trackInteractions) return () => {};

    interactionStartTime.current = performance.now();

    return () => {
      const interactionTime = performance.now() - interactionStartTime.current;
      metricsRef.current.interactionTime = interactionTime;

      // Log slow interactions in development
      if (process.env.NODE_ENV === 'development' && interactionTime > 100) {
        console.warn(
          `Slow interaction detected in ${componentName}.${interactionName}: ${interactionTime.toFixed(2)}ms`
        );
      }

      // Call metrics callback if provided
      if (onMetrics && metricsRef.current.renderTime !== undefined) {
        onMetrics(metricsRef.current as PerformanceMetrics);
      }
    };
  }, [componentName, trackInteractions, onMetrics]);

  // Measure async operations
  const measureAsync = useCallback(async <T>(
    operationName: string,
    operation: () => Promise<T>
  ): Promise<T> => {
    const startTime = performance.now();
    
    try {
      const result = await operation();
      const duration = performance.now() - startTime;

      // Log slow async operations in development
      if (process.env.NODE_ENV === 'development' && duration > 1000) {
        console.warn(
          `Slow async operation in ${componentName}.${operationName}: ${duration.toFixed(2)}ms`
        );
      }

      return result;
    } catch (error) {
      const duration = performance.now() - startTime;
      console.error(
        `Failed async operation in ${componentName}.${operationName} after ${duration.toFixed(2)}ms:`,
        error
      );
      throw error;
    }
  }, [componentName]);

  // Get current metrics
  const getMetrics = useCallback((): Partial<PerformanceMetrics> => {
    return { ...metricsRef.current };
  }, []);

  // Performance mark for profiling
  const mark = useCallback((markName: string) => {
    if (typeof performance !== 'undefined' && performance.mark) {
      performance.mark(`${componentName}-${markName}`);
    }
  }, [componentName]);

  // Performance measure for profiling
  const measure = useCallback((measureName: string, startMark: string, endMark?: string) => {
    if (typeof performance !== 'undefined' && performance.measure) {
      const fullStartMark = `${componentName}-${startMark}`;
      const fullEndMark = endMark ? `${componentName}-${endMark}` : undefined;
      
      try {
        performance.measure(`${componentName}-${measureName}`, fullStartMark, fullEndMark);
      } catch (error) {
        console.warn(`Failed to measure ${measureName}:`, error);
      }
    }
  }, [componentName]);

  return {
    trackInteraction,
    measureAsync,
    getMetrics,
    mark,
    measure,
  };
};

// Performance monitoring utilities
export const performanceUtils = {
  /**
   * Check if the current device is low-end based on various metrics
   */
  isLowEndDevice(): boolean {
    if (typeof navigator === 'undefined') return false;

    // Check for device memory (if available)
    // @ts-ignore - deviceMemory is not in all browsers
    if (navigator.deviceMemory && navigator.deviceMemory <= 2) {
      return true;
    }

    // Check for hardware concurrency (CPU cores)
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) {
      return true;
    }

    // Check for connection type (if available)
    // @ts-ignore - connection is not in all browsers
    if (navigator.connection) {
      // @ts-ignore
      const { effectiveType, downlink } = navigator.connection;
      if (effectiveType === '2g' || effectiveType === 'slow-2g' || downlink < 1) {
        return true;
      }
    }

    return false;
  },

  /**
   * Get performance timing information
   */
  getNavigationTiming(): Record<string, number> | null {
    if (typeof performance === 'undefined' || !performance.timing) {
      return null;
    }

    const timing = performance.timing;
    return {
      dns: timing.domainLookupEnd - timing.domainLookupStart,
      tcp: timing.connectEnd - timing.connectStart,
      request: timing.responseStart - timing.requestStart,
      response: timing.responseEnd - timing.responseStart,
      dom: timing.domContentLoadedEventEnd - timing.navigationStart,
      load: timing.loadEventEnd - timing.navigationStart,
    };
  },

  /**
   * Monitor Core Web Vitals
   */
  observeWebVitals(callback: (metric: { name: string; value: number }) => void): void {
    if (typeof window === 'undefined') return;

    // Largest Contentful Paint (LCP)
    if ('PerformanceObserver' in window) {
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          callback({ name: 'LCP', value: lastEntry.startTime });
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

        // First Input Delay (FID)
        const fidObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            // @ts-ignore - processingStart is not in all entry types
            if (entry.processingStart) {
              // @ts-ignore
              const fid = entry.processingStart - entry.startTime;
              callback({ name: 'FID', value: fid });
            }
          });
        });
        fidObserver.observe({ entryTypes: ['first-input'] });

        // Cumulative Layout Shift (CLS)
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            // @ts-ignore - value is not in all entry types
            if (!entry.hadRecentInput) {
              // @ts-ignore
              clsValue += entry.value;
            }
          });
          callback({ name: 'CLS', value: clsValue });
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (error) {
        console.warn('Failed to observe web vitals:', error);
      }
    }
  },
};