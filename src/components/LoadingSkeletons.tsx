/**
 * Loading Skeleton Components
 * Provides consistent loading states across the application
 */

import React from 'react';

// Generic skeleton component
export const Skeleton: React.FC<{ 
  className?: string; 
  width?: string; 
  height?: string;
  rounded?: boolean;
}> = ({ 
  className = '', 
  width = 'w-full', 
  height = 'h-4', 
  rounded = true 
}) => (
  <div 
    className={`animate-pulse bg-gray-200 ${width} ${height} ${rounded ? 'rounded' : ''} ${className}`}
    aria-hidden="true"
  />
);

// Form field skeleton
export const FormFieldSkeleton: React.FC = () => (
  <div className="space-y-2">
    <Skeleton width="w-24" height="h-4" />
    <Skeleton width="w-full" height="h-10" />
  </div>
);

// Card skeleton
export const CardSkeleton: React.FC<{ lines?: number }> = ({ lines = 3 }) => (
  <div className="bg-white rounded-lg shadow-lg p-6 animate-pulse">
    <div className="space-y-4">
      <Skeleton width="w-3/4" height="h-6" />
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton key={index} width={index === lines - 1 ? 'w-5/6' : 'w-full'} height="h-4" />
      ))}
    </div>
  </div>
);

// Autocomplete skeleton
export const AutocompleteSkeleton: React.FC = () => (
  <div className="space-y-2">
    <Skeleton width="w-32" height="h-4" />
    <div className="relative">
      <Skeleton width="w-full" height="h-10" />
      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-300" />
      </div>
    </div>
  </div>
);

// Results skeleton
export const ResultsSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow-lg p-8 animate-pulse">
    <div className="text-center space-y-6">
      <div className="space-y-2">
        <Skeleton width="w-48 mx-auto" height="h-8" />
        <Skeleton width="w-64 mx-auto" height="h-4" />
      </div>
      
      <div className="bg-gray-50 rounded-lg p-6 space-y-4">
        <Skeleton width="w-40 mx-auto" height="h-6" />
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Skeleton width="w-full" height="h-4" />
            <Skeleton width="w-3/4" height="h-4" />
          </div>
          <div className="space-y-2">
            <Skeleton width="w-full" height="h-4" />
            <Skeleton width="w-2/3" height="h-4" />
          </div>
        </div>
      </div>
      
      <div className="flex justify-center space-x-4">
        <Skeleton width="w-32" height="h-10" />
        <Skeleton width="w-32" height="h-10" />
      </div>
    </div>
  </div>
);

// Payment modal skeleton
export const PaymentSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg p-6 animate-pulse">
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <Skeleton width="w-48 mx-auto" height="h-6" />
        <Skeleton width="w-32 mx-auto" height="h-8" />
      </div>
      
      <div className="space-y-4">
        <FormFieldSkeleton />
        <FormFieldSkeleton />
        <div className="grid grid-cols-2 gap-4">
          <FormFieldSkeleton />
          <FormFieldSkeleton />
        </div>
      </div>
      
      <div className="flex justify-between">
        <Skeleton width="w-20" height="h-10" />
        <Skeleton width="w-32" height="h-10" />
      </div>
    </div>
  </div>
);

// List skeleton for autocomplete suggestions
export const ListSkeleton: React.FC<{ items?: number }> = ({ items = 5 }) => (
  <div className="bg-white border border-gray-300 rounded-md shadow-lg">
    {Array.from({ length: items }).map((_, index) => (
      <div key={index} className="px-3 py-2 border-b border-gray-100 last:border-b-0 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="space-y-1 flex-1">
            <Skeleton width="w-3/4" height="h-4" />
            <Skeleton width="w-1/2" height="h-3" />
          </div>
          <Skeleton width="w-8" height="h-4" />
        </div>
      </div>
    ))}
  </div>
);

// PDF generation skeleton
export const PDFGenerationSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow-lg p-8 animate-pulse">
    <div className="text-center space-y-6">
      <div className="space-y-2">
        <Skeleton width="w-56 mx-auto" height="h-6" />
        <Skeleton width="w-72 mx-auto" height="h-4" />
      </div>
      
      <div className="flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-navy" />
      </div>
      
      <div className="space-y-2">
        <Skeleton width="w-48 mx-auto" height="h-4" />
        <Skeleton width="w-64 mx-auto" height="h-4" />
      </div>
    </div>
  </div>
);