# Requirements Document

## Introduction

WingClaim is a professional, mobile-responsive web application that enables passengers worldwide to check their flight compensation eligibility under various international regulations (EU261, UK261, Montreal Convention, US-DOT rules). The system features a six-step multi-step claim wizard that uses the Haversine formula for distance calculation combined with a conditional rules engine for law selection and compensation logic. The application includes a professional landing page, autocomplete functionality, secure payment processing with PDF generation, and operates offline with local data storage.

## Requirements

### Requirement 1

**User Story:** As a passenger, I want to access a professional landing page that clearly explains the service, so that I understand the value proposition and can start my compensation claim.

#### Acceptance Criteria

1. WHEN a user visits the landing page THEN the system SHALL display a hero section with navy (#0B1220) and yellow (#FFC107) brand colors
2. WHEN a user views the landing page THEN the system SHALL present a clear value proposition explaining flight compensation rights
3. WHEN a user is on the landing page THEN the system SHALL provide a prominent call-to-action button to start the claim wizard
4. WHEN the page loads THEN the system SHALL be fully responsive across mobile, tablet, and desktop devices

### Requirement 2

**User Story:** As a passenger, I want to enter my flight details through an intuitive wizard, so that I can provide the necessary information for compensation calculation.

#### Acceptance Criteria

1. WHEN a user starts the claim wizard THEN the system SHALL present Step 1 with fields for departure airport, arrival airport, flight date, and airline
2. WHEN a user types in airport fields THEN the system SHALL provide autocomplete suggestions from the local IATA airport database
3. WHEN a user types in airline field THEN the system SHALL provide autocomplete suggestions from the local airline database
4. WHEN a user completes Step 1 THEN the system SHALL validate all required fields before allowing progression to Step 2
5. WHEN a user progresses through steps THEN the system SHALL maintain a visual progress indicator showing current step (1 of 6)

### Requirement 3

**User Story:** As a passenger, I want to specify what problem occurred with my flight, so that the system can determine the appropriate compensation rules.

#### Acceptance Criteria

1. WHEN a user reaches Step 2 THEN the system SHALL present options for flight problems: delay, cancellation, denied boarding, downgrade, baggage issues
2. WHEN a user selects a problem type THEN the system SHALL allow only one selection at a time
3. WHEN a user selects their problem THEN the system SHALL enable progression to Step 3
4. WHEN a user goes back to Step 2 THEN the system SHALL preserve their previous selection

### Requirement 4

**User Story:** As a passenger, I want to provide additional details about my flight problem, so that the system can accurately calculate my compensation eligibility.

#### Acceptance Criteria

1. WHEN a user reaches Step 3 AND selected "delay" THEN the system SHALL request delay duration in hours
2. WHEN a user reaches Step 3 AND selected "delay" THEN the system SHALL ask if food/hotel was provided
3. WHEN a user reaches Step 3 AND selected "baggage" THEN the system SHALL request number of days baggage was delayed
4. WHEN a user reaches Step 3 AND selected "cancellation" THEN the system SHALL ask about advance notice received
5. WHEN a user completes Step 3 THEN the system SHALL validate all conditional required fields

### Requirement 5

**User Story:** As a passenger, I want the system to automatically calculate flight distance and determine applicable laws, so that I receive accurate compensation information.

#### Acceptance Criteria

1. WHEN a user reaches Step 4 THEN the system SHALL calculate flight distance using the Haversine formula based on airport coordinates
2. WHEN distance is calculated THEN the system SHALL determine applicable law based on airline nationality and route
3. WHEN EU261/UK261 applies THEN the system SHALL categorize flight into distance bands (short ≤250km, medium 250-1500km, long >1500km)
4. WHEN Montreal Convention applies THEN the system SHALL apply SDR (Special Drawing Rights) limits for baggage and damage claims
5. WHEN US-DOT rules apply THEN the system SHALL apply appropriate denied boarding, refund, and tarmac delay rules

### Requirement 6

**User Story:** As a passenger, I want to see my compensation eligibility results with clear explanations, so that I understand my rights and the legal basis for any compensation.

#### Acceptance Criteria

1. WHEN a user reaches Step 6 THEN the system SHALL display the applicable law (EU261, UK261, Montreal, US-DOT)
2. WHEN results are shown THEN the system SHALL indicate eligibility (yes/no) with compensation amount if applicable
3. WHEN results are displayed THEN the system SHALL show the distance band and delay threshold used in calculation
4. WHEN results are shown THEN the system SHALL include an "extraordinary circumstances" disclaimer
5. WHEN results indicate eligibility THEN the system SHALL provide clear reasoning for the decision

### Requirement 7

**User Story:** As a passenger, I want to purchase and download a PDF claim letter, so that I can formally submit my compensation request to the airline.

#### Acceptance Criteria

1. WHEN a user views results THEN the system SHALL show results for free without requiring payment
2. WHEN a user wants to download PDF THEN the system SHALL require payment of €3.99
3. WHEN payment is processed THEN the system SHALL generate a PDF with two pages: summary and formal claim letter
4. WHEN PDF is generated THEN the system SHALL include claim details, compensation amount, and applicable law on page 1
5. WHEN PDF is generated THEN the system SHALL include legal foundation and formal claim letter text on page 2
6. WHEN payment fails THEN the system SHALL display appropriate error messages and allow retry

### Requirement 8

**User Story:** As a passenger, I want to use the application offline, so that I can check my compensation eligibility even without internet connectivity.

#### Acceptance Criteria

1. WHEN the application loads THEN the system SHALL store all airport data locally using IndexedDB
2. WHEN the application loads THEN the system SHALL store all airline data locally using IndexedDB
3. WHEN a user is offline THEN the system SHALL function normally for all steps except payment processing
4. WHEN a user is offline THEN the system SHALL cache the application using a service worker
5. WHEN connectivity is restored THEN the system SHALL sync any pending operations

### Requirement 9

**User Story:** As a passenger, I want to report missing airports or issues, so that I can help improve the system and receive a free PDF in return.

#### Acceptance Criteria

1. WHEN a user encounters a missing airport THEN the system SHALL provide a feedback form
2. WHEN a user submits feedback THEN the system SHALL send an automated email to support
3. WHEN feedback is submitted THEN the system SHALL provide a free PDF download as a reward
4. WHEN a user reports an issue THEN the system SHALL display a thank you message explaining the free PDF benefit
5. WHEN feedback is processed THEN the system SHALL track the report to prevent duplicate free PDFs

### Requirement 10

**User Story:** As a passenger, I want the application to be accessible and professionally designed, so that I can use it regardless of my abilities and trust the service.

#### Acceptance Criteria

1. WHEN a user interacts with the application THEN the system SHALL meet WCAG 2.1 AA compliance standards
2. WHEN the application renders THEN the system SHALL use the defined color scheme: navy (#0B1220), yellow (#FFC107), white (#FFFFFF)
3. WHEN text is displayed THEN the system SHALL use clean, accessible sans-serif system fonts
4. WHEN forms are presented THEN the system SHALL use card-based, step-by-step layout design
5. WHEN the application loads THEN the system SHALL maintain a professional, Lufthansa-inspired minimalistic style