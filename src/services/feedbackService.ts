import emailjs from '@emailjs/browser';

export interface FeedbackData {
  type: string;
  email: string;
  subject: string;
  message: string;
  missingAirportCode?: string;
}

export interface FeedbackResult {
  success: boolean;
  hasFreeReward: boolean;
  message: string;
}

export class FeedbackService {
  private static readonly EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || 'service_wingclaim';
  private static readonly EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || 'template_feedback';
  private static readonly EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || 'your_public_key';
  
  private static readonly STORAGE_KEY = 'wingclaim_feedback_submissions';
  
  static async submitFeedback(feedbackData: FeedbackData): Promise<FeedbackResult> {
    try {
      // Prüfe auf doppelte Einreichungen
      const isDuplicate = this.checkForDuplicate(feedbackData);
      
      // Sende E-Mail über EmailJS
      await this.sendEmailNotification(feedbackData);
      
      // Speichere Einreichung zur Duplikatsprüfung
      this.recordSubmission(feedbackData);
      
      return {
        success: true,
        hasFreeReward: !isDuplicate,
        message: isDuplicate 
          ? 'Feedback erfolgreich gesendet. Sie haben bereits eine Belohnung für ähnliches Feedback erhalten.'
          : 'Feedback erfolgreich gesendet! Sie erhalten eine kostenlose PDF als Dankeschön.'
      };
    } catch (error) {
      console.error('Fehler beim Senden des Feedbacks:', error);
      throw new Error('Feedback konnte nicht gesendet werden. Bitte versuchen Sie es später erneut.');
    }
  }
  
  private static async sendEmailNotification(feedbackData: FeedbackData): Promise<void> {
    const templateParams = {
      from_email: feedbackData.email,
      subject: feedbackData.subject,
      message: feedbackData.message,
      feedback_type: feedbackData.type,
      missing_airport: feedbackData.missingAirportCode || 'N/A',
      timestamp: new Date().toISOString(),
      to_email: 'support@wingclaim.com' // Ziel-E-Mail für Support
    };
    
    try {
      await emailjs.send(
        this.EMAILJS_SERVICE_ID,
        this.EMAILJS_TEMPLATE_ID,
        templateParams,
        this.EMAILJS_PUBLIC_KEY
      );
    } catch (error) {
      console.error('EmailJS Fehler:', error);
      // In einer echten Anwendung könnte hier ein Fallback-Mechanismus implementiert werden
      throw error;
    }
  }
  
  private static checkForDuplicate(feedbackData: FeedbackData): boolean {
    try {
      const submissions = this.getStoredSubmissions();
      const submissionKey = this.generateSubmissionKey(feedbackData);
      
      // Prüfe auf identische Einreichungen in den letzten 24 Stunden
      const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
      
      return submissions.some(submission => 
        submission.key === submissionKey && 
        submission.timestamp > oneDayAgo
      );
    } catch (error) {
      console.error('Fehler bei Duplikatsprüfung:', error);
      return false; // Im Zweifelsfall Belohnung gewähren
    }
  }
  
  private static recordSubmission(feedbackData: FeedbackData): void {
    try {
      const submissions = this.getStoredSubmissions();
      const submissionKey = this.generateSubmissionKey(feedbackData);
      
      submissions.push({
        key: submissionKey,
        timestamp: Date.now(),
        type: feedbackData.type
      });
      
      // Behalte nur Einreichungen der letzten 30 Tage
      const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
      const filteredSubmissions = submissions.filter(s => s.timestamp > thirtyDaysAgo);
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredSubmissions));
    } catch (error) {
      console.error('Fehler beim Speichern der Einreichung:', error);
    }
  }
  
  private static getStoredSubmissions(): Array<{key: string, timestamp: number, type: string}> {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Fehler beim Laden der Einreichungen:', error);
      return [];
    }
  }
  
  private static generateSubmissionKey(feedbackData: FeedbackData): string {
    // Erstelle einen eindeutigen Schlüssel basierend auf E-Mail und Feedback-Typ
    const keyData = `${feedbackData.email.toLowerCase()}_${feedbackData.type}_${feedbackData.missingAirportCode || ''}`;
    return btoa(keyData).replace(/[^a-zA-Z0-9]/g, '');
  }
  
  static initializeEmailJS(): void {
    try {
      emailjs.init(this.EMAILJS_PUBLIC_KEY);
    } catch (error) {
      console.error('Fehler bei EmailJS-Initialisierung:', error);
    }
  }
  
  // Hilfsmethode für Tests
  static clearStoredSubmissions(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Fehler beim Löschen der Einreichungen:', error);
    }
  }
}