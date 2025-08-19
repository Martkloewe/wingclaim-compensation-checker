import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { FeedbackService, FeedbackData } from '../services/feedbackService';

// Mock EmailJS
vi.mock('@emailjs/browser', () => ({
  default: {
    send: vi.fn(),
    init: vi.fn()
  }
}));

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('FeedbackService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  afterEach(() => {
    FeedbackService.clearStoredSubmissions();
  });

  describe('submitFeedback', () => {
    const mockFeedbackData: FeedbackData = {
      type: 'missing-airport',
      email: 'test@example.com',
      subject: 'Fehlender Flughafen: FRA',
      message: 'Frankfurt Flughafen fehlt in der Liste',
      missingAirportCode: 'FRA'
    };

    it('should submit feedback successfully and return free reward for new submission', async () => {
      const emailjs = await import('@emailjs/browser');
      vi.mocked(emailjs.default.send).mockResolvedValue({} as any);
      
      const result = await FeedbackService.submitFeedback(mockFeedbackData);
      
      expect(result.success).toBe(true);
      expect(result.hasFreeReward).toBe(true);
      expect(result.message).toContain('kostenlose PDF');
      expect(emailjs.default.send).toHaveBeenCalledOnce();
    });

    it('should detect duplicate submissions and not give free reward', async () => {
      const emailjs = await import('@emailjs/browser');
      vi.mocked(emailjs.default.send).mockResolvedValue({} as any);
      
      // Mock existing submission
      const existingSubmissions = [{
        key: btoa('test@example.com_missing-airport_FRA').replace(/[^a-zA-Z0-9]/g, ''),
        timestamp: Date.now() - 1000, // 1 second ago
        type: 'missing-airport'
      }];
      
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingSubmissions));
      
      const result = await FeedbackService.submitFeedback(mockFeedbackData);
      
      expect(result.success).toBe(true);
      expect(result.hasFreeReward).toBe(false);
      expect(result.message).toContain('bereits eine Belohnung');
    });

    it('should handle EmailJS errors gracefully', async () => {
      const emailjs = await import('@emailjs/browser');
      vi.mocked(emailjs.default.send).mockRejectedValue(new Error('EmailJS Error'));
      
      await expect(FeedbackService.submitFeedback(mockFeedbackData)).rejects.toThrow(
        'Feedback konnte nicht gesendet werden'
      );
    });

    it('should store submission after successful send', async () => {
      const emailjs = await import('@emailjs/browser');
      vi.mocked(emailjs.default.send).mockResolvedValue({} as any);
      
      await FeedbackService.submitFeedback(mockFeedbackData);
      
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'wingclaim_feedback_submissions',
        expect.stringContaining('missing-airport')
      );
    });
  });

  describe('duplicate detection', () => {
    it('should not detect duplicate for different email addresses', async () => {
      const emailjs = await import('@emailjs/browser');
      vi.mocked(emailjs.default.send).mockResolvedValue({} as any);
      
      const existingSubmissions = [{
        key: btoa('other@example.com_missing-airport_FRA').replace(/[^a-zA-Z0-9]/g, ''),
        timestamp: Date.now() - 1000,
        type: 'missing-airport'
      }];
      
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingSubmissions));
      
      const result = await FeedbackService.submitFeedback({
        type: 'missing-airport',
        email: 'test@example.com',
        subject: 'Test',
        message: 'Test message',
        missingAirportCode: 'FRA'
      });
      
      expect(result.hasFreeReward).toBe(true);
    });

    it('should not detect duplicate for submissions older than 24 hours', async () => {
      const emailjs = await import('@emailjs/browser');
      vi.mocked(emailjs.default.send).mockResolvedValue({} as any);
      
      const existingSubmissions = [{
        key: btoa('test@example.com_missing-airport_FRA').replace(/[^a-zA-Z0-9]/g, ''),
        timestamp: Date.now() - (25 * 60 * 60 * 1000), // 25 hours ago
        type: 'missing-airport'
      }];
      
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingSubmissions));
      
      const result = await FeedbackService.submitFeedback({
        type: 'missing-airport',
        email: 'test@example.com',
        subject: 'Test',
        message: 'Test message',
        missingAirportCode: 'FRA'
      });
      
      expect(result.hasFreeReward).toBe(true);
    });

    it('should clean up old submissions when storing new ones', async () => {
      const emailjs = await import('@emailjs/browser');
      vi.mocked(emailjs.default.send).mockResolvedValue({} as any);
      
      const oldSubmissions = [{
        key: 'old_submission',
        timestamp: Date.now() - (31 * 24 * 60 * 60 * 1000), // 31 days ago
        type: 'general'
      }];
      
      localStorageMock.getItem.mockReturnValue(JSON.stringify(oldSubmissions));
      
      await FeedbackService.submitFeedback({
        type: 'missing-airport',
        email: 'test@example.com',
        subject: 'Test',
        message: 'Test message'
      });
      
      const setItemCall = localStorageMock.setItem.mock.calls[0];
      const storedData = JSON.parse(setItemCall[1]);
      
      // Old submission should be filtered out
      expect(storedData).not.toContainEqual(
        expect.objectContaining({ key: 'old_submission' })
      );
    });
  });

  describe('initializeEmailJS', () => {
    it('should initialize EmailJS without errors', () => {
      expect(() => FeedbackService.initializeEmailJS()).not.toThrow();
    });
  });

  describe('clearStoredSubmissions', () => {
    it('should clear localStorage submissions', () => {
      FeedbackService.clearStoredSubmissions();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('wingclaim_feedback_submissions');
    });
  });

  describe('error handling', () => {
    it('should handle localStorage errors gracefully', async () => {
      const emailjs = await import('@emailjs/browser');
      vi.mocked(emailjs.default.send).mockResolvedValue({} as any);
      
      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('localStorage error');
      });
      
      // Should not throw and should still give reward in case of localStorage error
      const result = await FeedbackService.submitFeedback({
        type: 'missing-airport',
        email: 'test@example.com',
        subject: 'Test',
        message: 'Test message'
      });
      
      expect(result.success).toBe(true);
      expect(result.hasFreeReward).toBe(true);
    });

    it('should handle JSON parsing errors gracefully', async () => {
      const emailjs = await import('@emailjs/browser');
      vi.mocked(emailjs.default.send).mockResolvedValue({} as any);
      
      localStorageMock.getItem.mockReturnValue('invalid json');
      
      const result = await FeedbackService.submitFeedback({
        type: 'missing-airport',
        email: 'test@example.com',
        subject: 'Test',
        message: 'Test message'
      });
      
      expect(result.success).toBe(true);
      expect(result.hasFreeReward).toBe(true);
    });
  });
});