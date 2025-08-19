/**
 * PDF Generator Service
 * Creates professional PDF claim letters using pdf-lib
 */

import { PDFDocument, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import { FlightData, EligibilityResult, ProblemType, CompensationLaw } from '../types/flight';

// Brand colors
const BRAND_COLORS = {
  navy: rgb(0.043, 0.071, 0.125), // #0B1220
  yellow: rgb(1, 0.757, 0.027),   // #FFC107
  white: rgb(1, 1, 1),
  lightGray: rgb(0.95, 0.95, 0.95),
  darkGray: rgb(0.3, 0.3, 0.3),
  black: rgb(0, 0, 0)
};

// Page dimensions and margins
const PAGE_WIDTH = 595.28; // A4 width in points
const PAGE_HEIGHT = 841.89; // A4 height in points
const MARGIN = 50;
const CONTENT_WIDTH = PAGE_WIDTH - (MARGIN * 2);

export interface PDFGenerationData {
  flightData: FlightData;
  eligibilityResult: EligibilityResult;
  passengerName?: string;
  passengerEmail?: string;
  generationDate: Date;
}

export class PDFGenerator {
  /**
   * Generate a complete PDF claim document
   */
  static async generateClaimPDF(data: PDFGenerationData): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.create();
    
    // Embed fonts
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    
    // Create pages
    await this.createSummaryPage(pdfDoc, data, helveticaFont, helveticaBoldFont);
    await this.createClaimLetterPage(pdfDoc, data, helveticaFont, helveticaBoldFont);
    
    // Return PDF as bytes
    return await pdfDoc.save();
  }

  /**
   * Create the first page with claim summary
   */
  private static async createSummaryPage(
    pdfDoc: PDFDocument,
    data: PDFGenerationData,
    regularFont: any,
    boldFont: any
  ): Promise<void> {
    const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    let yPosition = PAGE_HEIGHT - MARGIN;

    // Header with WingClaim branding
    yPosition = this.addHeader(page, yPosition, boldFont);
    yPosition -= 30;

    // Title
    page.drawText('Flight Compensation Claim Summary', {
      x: MARGIN,
      y: yPosition,
      size: 20,
      font: boldFont,
      color: BRAND_COLORS.navy
    });
    yPosition -= 40;

    // Flight details section
    yPosition = this.addSectionTitle(page, 'Flight Details', yPosition, boldFont);
    yPosition = this.addFlightDetails(page, data.flightData, yPosition, regularFont, boldFont);
    yPosition -= 20;

    // Problem details section
    yPosition = this.addSectionTitle(page, 'Problem Details', yPosition, boldFont);
    yPosition = this.addProblemDetails(page, data.flightData, yPosition, regularFont, boldFont);
    yPosition -= 20;

    // Compensation analysis section
    yPosition = this.addSectionTitle(page, 'Compensation Analysis', yPosition, boldFont);
    yPosition = this.addCompensationAnalysis(page, data.eligibilityResult, yPosition, regularFont, boldFont);
    yPosition -= 20;

    // Results section
    yPosition = this.addSectionTitle(page, 'Results', yPosition, boldFont);
    yPosition = this.addResults(page, data.eligibilityResult, yPosition, regularFont, boldFont);

    // Footer
    this.addFooter(page, data.generationDate, regularFont);
  }

  /**
   * Create the second page with formal claim letter
   */
  private static async createClaimLetterPage(
    pdfDoc: PDFDocument,
    data: PDFGenerationData,
    regularFont: any,
    boldFont: any
  ): Promise<void> {
    const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    let yPosition = PAGE_HEIGHT - MARGIN;

    // Header
    yPosition = this.addHeader(page, yPosition, boldFont);
    yPosition -= 30;

    // Title
    page.drawText('Formal Compensation Claim Letter', {
      x: MARGIN,
      y: yPosition,
      size: 18,
      font: boldFont,
      color: BRAND_COLORS.navy
    });
    yPosition -= 40;

    // Date and airline address placeholder
    const dateStr = data.generationDate.toLocaleDateString('en-GB');
    page.drawText(`Date: ${dateStr}`, {
      x: MARGIN,
      y: yPosition,
      size: 12,
      font: regularFont,
      color: BRAND_COLORS.black
    });
    yPosition -= 30;

    page.drawText(`To: ${data.flightData.airline.name} Customer Service`, {
      x: MARGIN,
      y: yPosition,
      size: 12,
      font: boldFont,
      color: BRAND_COLORS.black
    });
    yPosition -= 15;

    page.drawText('[Airline Address - Please add airline\'s customer service address]', {
      x: MARGIN,
      y: yPosition,
      size: 10,
      font: regularFont,
      color: BRAND_COLORS.darkGray
    });
    yPosition -= 40;

    // Subject line
    const subject = this.getClaimSubject(data.flightData, data.eligibilityResult);
    page.drawText(`Subject: ${subject}`, {
      x: MARGIN,
      y: yPosition,
      size: 12,
      font: boldFont,
      color: BRAND_COLORS.black
    });
    yPosition -= 30;

    // Claim letter content
    yPosition = this.addClaimLetterContent(page, data, yPosition, regularFont, boldFont);

    // Footer
    this.addFooter(page, data.generationDate, regularFont);
  }

  /**
   * Add WingClaim header to page
   */
  private static addHeader(page: PDFPage, yPosition: number, boldFont: any): number {
    // Background bar
    page.drawRectangle({
      x: 0,
      y: yPosition - 25,
      width: PAGE_WIDTH,
      height: 40,
      color: BRAND_COLORS.navy
    });

    // WingClaim logo text
    page.drawText('WingClaim', {
      x: MARGIN,
      y: yPosition - 15,
      size: 24,
      font: boldFont,
      color: BRAND_COLORS.yellow
    });

    // Tagline
    page.drawText('Flight Compensation Made Simple', {
      x: MARGIN + 150,
      y: yPosition - 15,
      size: 12,
      font: boldFont,
      color: BRAND_COLORS.white
    });

    return yPosition - 40;
  }

  /**
   * Add section title with underline
   */
  private static addSectionTitle(page: PDFPage, title: string, yPosition: number, boldFont: any): number {
    page.drawText(title, {
      x: MARGIN,
      y: yPosition,
      size: 14,
      font: boldFont,
      color: BRAND_COLORS.navy
    });

    // Underline
    page.drawLine({
      start: { x: MARGIN, y: yPosition - 5 },
      end: { x: MARGIN + 200, y: yPosition - 5 },
      thickness: 2,
      color: BRAND_COLORS.yellow
    });

    return yPosition - 25;
  }

  /**
   * Add flight details to page
   */
  private static addFlightDetails(
    page: PDFPage,
    flightData: FlightData,
    yPosition: number,
    regularFont: any,
    boldFont: any
  ): number {
    const details = [
      { label: 'Flight Date:', value: flightData.flightDate.toLocaleDateString('en-GB') },
      { label: 'Airline:', value: `${flightData.airline.name} (${flightData.airline.iataCode})` },
      { label: 'Route:', value: `${flightData.departureAirport.iataCode} (${flightData.departureAirport.city}) to ${flightData.arrivalAirport.iataCode} (${flightData.arrivalAirport.city})` },
      { label: 'Distance:', value: `${flightData.distance?.toFixed(0)} km` }
    ];

    for (const detail of details) {
      page.drawText(detail.label, {
        x: MARGIN,
        y: yPosition,
        size: 11,
        font: boldFont,
        color: BRAND_COLORS.black
      });

      page.drawText(detail.value, {
        x: MARGIN + 100,
        y: yPosition,
        size: 11,
        font: regularFont,
        color: BRAND_COLORS.black
      });

      yPosition -= 18;
    }

    return yPosition;
  }

  /**
   * Add problem details to page
   */
  private static addProblemDetails(
    page: PDFPage,
    flightData: FlightData,
    yPosition: number,
    regularFont: any,
    boldFont: any
  ): number {
    page.drawText('Problem Type:', {
      x: MARGIN,
      y: yPosition,
      size: 11,
      font: boldFont,
      color: BRAND_COLORS.black
    });

    page.drawText(this.formatProblemType(flightData.problemType), {
      x: MARGIN + 100,
      y: yPosition,
      size: 11,
      font: regularFont,
      color: BRAND_COLORS.black
    });

    yPosition -= 18;

    // Add specific details based on problem type
    const additionalDetails = this.getAdditionalDetailsText(flightData);
    if (additionalDetails.length > 0) {
      for (const detail of additionalDetails) {
        page.drawText(detail.label, {
          x: MARGIN,
          y: yPosition,
          size: 11,
          font: boldFont,
          color: BRAND_COLORS.black
        });

        page.drawText(detail.value, {
          x: MARGIN + 100,
          y: yPosition,
          size: 11,
          font: regularFont,
          color: BRAND_COLORS.black
        });

        yPosition -= 18;
      }
    }

    return yPosition;
  }

  /**
   * Add compensation analysis to page
   */
  private static addCompensationAnalysis(
    page: PDFPage,
    eligibilityResult: EligibilityResult,
    yPosition: number,
    regularFont: any,
    boldFont: any
  ): number {
    const details = [
      { label: 'Applicable Law:', value: eligibilityResult.applicableLaw },
      { label: 'Distance Band:', value: eligibilityResult.distanceBand || 'N/A' },
      { label: 'Legal Basis:', value: this.getLegalBasisText(eligibilityResult.applicableLaw) }
    ];

    for (const detail of details) {
      page.drawText(detail.label, {
        x: MARGIN,
        y: yPosition,
        size: 11,
        font: boldFont,
        color: BRAND_COLORS.black
      });

      const textWidth = this.getTextWidth(detail.value, 11);
      const maxWidth = CONTENT_WIDTH - 120;
      
      if (textWidth > maxWidth) {
        // Wrap text if too long
        const words = detail.value.split(' ');
        let line = '';
        let lineY = yPosition;
        
        for (const word of words) {
          const testLine = line + (line ? ' ' : '') + word;
          const testWidth = this.getTextWidth(testLine, 11);
          
          if (testWidth > maxWidth && line) {
            page.drawText(line, {
              x: MARGIN + 120,
              y: lineY,
              size: 11,
              font: regularFont,
              color: BRAND_COLORS.black
            });
            line = word;
            lineY -= 15;
          } else {
            line = testLine;
          }
        }
        
        if (line) {
          page.drawText(line, {
            x: MARGIN + 120,
            y: lineY,
            size: 11,
            font: regularFont,
            color: BRAND_COLORS.black
          });
        }
        
        yPosition = lineY - 18;
      } else {
        page.drawText(detail.value, {
          x: MARGIN + 120,
          y: yPosition,
          size: 11,
          font: regularFont,
          color: BRAND_COLORS.black
        });
        yPosition -= 18;
      }
    }

    return yPosition;
  }

  /**
   * Add results section to page
   */
  private static addResults(
    page: PDFPage,
    eligibilityResult: EligibilityResult,
    yPosition: number,
    regularFont: any,
    boldFont: any
  ): number {
    // Eligibility status
    const eligibilityText = eligibilityResult.eligible ? 'ELIGIBLE' : 'NOT ELIGIBLE';
    const eligibilityColor = eligibilityResult.eligible ? rgb(0, 0.6, 0) : rgb(0.8, 0, 0);

    page.drawText('Status:', {
      x: MARGIN,
      y: yPosition,
      size: 11,
      font: boldFont,
      color: BRAND_COLORS.black
    });

    page.drawText(eligibilityText, {
      x: MARGIN + 100,
      y: yPosition,
      size: 12,
      font: boldFont,
      color: eligibilityColor
    });

    yPosition -= 25;

    // Compensation amount if eligible
    if (eligibilityResult.eligible && eligibilityResult.compensationAmount) {
      page.drawText('Compensation:', {
        x: MARGIN,
        y: yPosition,
        size: 11,
        font: boldFont,
        color: BRAND_COLORS.black
      });

      const amountText = `${eligibilityResult.compensationAmount} ${eligibilityResult.currency}`;
      page.drawText(amountText, {
        x: MARGIN + 100,
        y: yPosition,
        size: 14,
        font: boldFont,
        color: rgb(0, 0.6, 0)
      });

      yPosition -= 25;
    }

    // Reasoning
    page.drawText('Reasoning:', {
      x: MARGIN,
      y: yPosition,
      size: 11,
      font: boldFont,
      color: BRAND_COLORS.black
    });

    yPosition -= 15;

    // Wrap reasoning text
    const reasoningLines = this.wrapText(eligibilityResult.reasoning, CONTENT_WIDTH - 20, 10);
    for (const line of reasoningLines) {
      page.drawText(line, {
        x: MARGIN + 20,
        y: yPosition,
        size: 10,
        font: regularFont,
        color: BRAND_COLORS.black
      });
      yPosition -= 15;
    }

    return yPosition;
  }

  /**
   * Add claim letter content
   */
  private static addClaimLetterContent(
    page: PDFPage,
    data: PDFGenerationData,
    yPosition: number,
    regularFont: any,
    boldFont: any
  ): number {
    const { flightData, eligibilityResult } = data;
    
    // Opening paragraph
    const openingText = `Dear Sir/Madam,

I am writing to formally request compensation for the ${this.formatProblemType(flightData.problemType).toLowerCase()} of my flight on ${flightData.flightDate.toLocaleDateString('en-GB')}.`;

    const openingLines = this.wrapText(openingText, CONTENT_WIDTH, 12);
    for (const line of openingLines) {
      page.drawText(line, {
        x: MARGIN,
        y: yPosition,
        size: 12,
        font: regularFont,
        color: BRAND_COLORS.black
      });
      yPosition -= 18;
    }

    yPosition -= 10;

    // Flight details paragraph
    const flightDetailsText = `Flight Details:
- Flight Date: ${flightData.flightDate.toLocaleDateString('en-GB')}
- Route: ${flightData.departureAirport.iataCode} (${flightData.departureAirport.city}) to ${flightData.arrivalAirport.iataCode} (${flightData.arrivalAirport.city})
- Airline: ${flightData.airline.name} (${flightData.airline.iataCode})
- Distance: ${flightData.distance?.toFixed(0)} km`;

    const flightLines = flightDetailsText.split('\n');
    for (const line of flightLines) {
      page.drawText(line, {
        x: MARGIN,
        y: yPosition,
        size: 11,
        font: regularFont,
        color: BRAND_COLORS.black
      });
      yPosition -= 16;
    }

    yPosition -= 10;

    // Legal basis paragraph
    const legalText = this.getLegalClaimText(eligibilityResult);
    const legalLines = this.wrapText(legalText, CONTENT_WIDTH, 12);
    for (const line of legalLines) {
      page.drawText(line, {
        x: MARGIN,
        y: yPosition,
        size: 12,
        font: regularFont,
        color: BRAND_COLORS.black
      });
      yPosition -= 18;
    }

    yPosition -= 10;

    // Compensation request
    if (eligibilityResult.eligible && eligibilityResult.compensationAmount) {
      const compensationText = `Based on the applicable regulations, I am entitled to compensation of ${eligibilityResult.compensationAmount} ${eligibilityResult.currency}. I request that you process this compensation within the legally required timeframe.`;
      
      const compensationLines = this.wrapText(compensationText, CONTENT_WIDTH, 12);
      for (const line of compensationLines) {
        page.drawText(line, {
          x: MARGIN,
          y: yPosition,
          size: 12,
          font: regularFont,
          color: BRAND_COLORS.black
        });
        yPosition -= 18;
      }

      yPosition -= 10;
    }

    // Closing
    const closingText = `I look forward to your prompt response and resolution of this matter.

Sincerely,

[Your Name]
[Your Contact Information]

Note: This letter was generated by WingClaim. Please add your personal details before sending.`;

    const closingLines = closingText.split('\n');
    for (const line of closingLines) {
      if (yPosition < 100) break; // Avoid footer overlap
      
      page.drawText(line, {
        x: MARGIN,
        y: yPosition,
        size: 12,
        font: regularFont,
        color: BRAND_COLORS.black
      });
      yPosition -= 18;
    }

    return yPosition;
  }

  /**
   * Add footer to page
   */
  private static addFooter(page: PDFPage, generationDate: Date, regularFont: any): void {
    const footerY = 30;
    
    page.drawText(`Generated by WingClaim on ${generationDate.toLocaleDateString('en-GB')}`, {
      x: MARGIN,
      y: footerY,
      size: 9,
      font: regularFont,
      color: BRAND_COLORS.darkGray
    });

    page.drawText('www.wingclaim.com', {
      x: PAGE_WIDTH - MARGIN - 100,
      y: footerY,
      size: 9,
      font: regularFont,
      color: BRAND_COLORS.darkGray
    });
  }

  /**
   * Helper methods
   */
  private static formatProblemType(problemType: ProblemType): string {
    switch (problemType) {
      case ProblemType.DELAY:
        return 'Flight Delay';
      case ProblemType.CANCELLATION:
        return 'Flight Cancellation';
      case ProblemType.DENIED_BOARDING:
        return 'Denied Boarding';
      case ProblemType.DOWNGRADE:
        return 'Class Downgrade';
      case ProblemType.BAGGAGE:
        return 'Baggage Issues';
      default:
        return problemType;
    }
  }

  private static getAdditionalDetailsText(flightData: FlightData): Array<{ label: string; value: string }> {
    const details: Array<{ label: string; value: string }> = [];
    const { problemType, additionalDetails } = flightData;

    switch (problemType) {
      case ProblemType.DELAY:
        if (additionalDetails.delayDuration) {
          details.push({ label: 'Delay Duration:', value: `${additionalDetails.delayDuration} hours` });
        }
        if (additionalDetails.foodHotelProvided !== undefined) {
          details.push({ 
            label: 'Care Provided:', 
            value: additionalDetails.foodHotelProvided ? 'Yes (food/hotel)' : 'No' 
          });
        }
        break;
      case ProblemType.CANCELLATION:
        if (additionalDetails.advanceNotice !== undefined) {
          details.push({ label: 'Advance Notice:', value: `${additionalDetails.advanceNotice} days` });
        }
        break;
      case ProblemType.BAGGAGE:
        if (additionalDetails.baggageDelayDays) {
          details.push({ label: 'Baggage Delay:', value: `${additionalDetails.baggageDelayDays} days` });
        }
        break;
    }

    return details;
  }

  private static getLegalBasisText(law: CompensationLaw): string {
    switch (law) {
      case CompensationLaw.EU261:
        return 'European Union Regulation 261/2004 on air passenger rights';
      case CompensationLaw.UK261:
        return 'UK Regulation on air passenger rights (post-Brexit UK261)';
      case CompensationLaw.MONTREAL:
        return 'Montreal Convention 1999 on international carriage by air';
      case CompensationLaw.US_DOT:
        return 'US Department of Transportation regulations (14 CFR Part 250)';
      default:
        return 'International aviation regulations';
    }
  }

  private static getLegalClaimText(eligibilityResult: EligibilityResult): string {
    const law = eligibilityResult.applicableLaw;
    
    switch (law) {
      case CompensationLaw.EU261:
      case CompensationLaw.UK261:
        return `Under ${this.getLegalBasisText(law)}, passengers are entitled to compensation for flight disruptions that are within the airline's control. ${eligibilityResult.reasoning}`;
      
      case CompensationLaw.MONTREAL:
        return `Under the Montreal Convention 1999, airlines are liable for damages caused by delays, cancellations, and baggage issues. ${eligibilityResult.reasoning}`;
      
      case CompensationLaw.US_DOT:
        return `Under US Department of Transportation regulations, passengers have specific rights regarding flight disruptions and denied boarding. ${eligibilityResult.reasoning}`;
      
      default:
        return eligibilityResult.reasoning;
    }
  }

  private static getClaimSubject(flightData: FlightData, eligibilityResult: EligibilityResult): string {
    const problemType = this.formatProblemType(flightData.problemType);
    const route = `${flightData.departureAirport.iataCode}-${flightData.arrivalAirport.iataCode}`;
    const date = flightData.flightDate.toLocaleDateString('en-GB');
    
    return `Compensation Claim - ${problemType} on ${route} flight on ${date}`;
  }

  private static wrapText(text: string, maxWidth: number, fontSize: number): string[] {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      const testWidth = this.getTextWidth(testLine, fontSize);

      if (testWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines;
  }

  private static getTextWidth(text: string, fontSize: number): number {
    // Approximate text width calculation (Helvetica font)
    return text.length * fontSize * 0.6;
  }
}

// Export convenience function for backward compatibility
export const generatePDF = PDFGenerator.generateClaimPDF;