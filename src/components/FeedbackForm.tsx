'use client';

import React, { useState } from 'react';
import { FeedbackService } from '../services/feedbackService';

interface FeedbackFormProps {
  onClose: () => void;
  onSuccess: (hasFreeReward: boolean) => void;
  missingAirport?: string;
}

export const FeedbackForm: React.FC<FeedbackFormProps> = ({
  onClose,
  onSuccess,
  missingAirport
}) => {
  const [formData, setFormData] = useState({
    type: missingAirport ? 'missing-airport' : 'general',
    email: '',
    subject: missingAirport ? `Fehlender Flughafen: ${missingAirport}` : '',
    message: missingAirport ? `Ich konnte den Flughafen "${missingAirport}" nicht in der Liste finden.` : '',
    missingAirportCode: missingAirport || ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'E-Mail-Adresse ist erforderlich';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Ungültige E-Mail-Adresse';
    }
    
    if (!formData.subject.trim()) {
      newErrors.subject = 'Betreff ist erforderlich';
    }
    
    if (!formData.message.trim()) {
      newErrors.message = 'Nachricht ist erforderlich';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const result = await FeedbackService.submitFeedback(formData);
      onSuccess(result.hasFreeReward);
    } catch (error) {
      console.error('Fehler beim Senden des Feedbacks:', error);
      setErrors({ submit: 'Fehler beim Senden. Bitte versuchen Sie es erneut.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Feedback senden
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
              aria-label="Schließen"
            >
              ×
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="feedback-type" className="block text-sm font-medium text-gray-700 mb-1">
                Art des Feedbacks
              </label>
              <select
                id="feedback-type"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="missing-airport">Fehlender Flughafen</option>
                <option value="bug-report">Fehler melden</option>
                <option value="feature-request">Feature-Wunsch</option>
                <option value="general">Allgemeines Feedback</option>
              </select>
            </div>

            <div>
              <label htmlFor="feedback-email" className="block text-sm font-medium text-gray-700 mb-1">
                E-Mail-Adresse *
              </label>
              <input
                type="email"
                id="feedback-email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.email ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="ihre.email@beispiel.de"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="feedback-subject" className="block text-sm font-medium text-gray-700 mb-1">
                Betreff *
              </label>
              <input
                type="text"
                id="feedback-subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.subject ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Kurze Beschreibung des Problems"
              />
              {errors.subject && (
                <p className="text-red-500 text-sm mt-1">{errors.subject}</p>
              )}
            </div>

            <div>
              <label htmlFor="feedback-message" className="block text-sm font-medium text-gray-700 mb-1">
                Nachricht *
              </label>
              <textarea
                id="feedback-message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows={4}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.message ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Detaillierte Beschreibung..."
              />
              {errors.message && (
                <p className="text-red-500 text-sm mt-1">{errors.message}</p>
              )}
            </div>

            {formData.type === 'missing-airport' && (
              <div>
                <label htmlFor="airport-code" className="block text-sm font-medium text-gray-700 mb-1">
                  Flughafen-Code oder Name
                </label>
                <input
                  type="text"
                  id="airport-code"
                  value={formData.missingAirportCode}
                  onChange={(e) => setFormData({ ...formData, missingAirportCode: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="z.B. FRA oder Frankfurt"
                />
              </div>
            )}

            {errors.submit && (
              <div className="text-red-500 text-sm">{errors.submit}</div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
              <p className="text-sm text-yellow-800">
                <strong>Belohnung:</strong> Als Dankeschön für Ihr Feedback erhalten Sie eine kostenlose PDF-Datei!
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? 'Wird gesendet...' : 'Feedback senden'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};