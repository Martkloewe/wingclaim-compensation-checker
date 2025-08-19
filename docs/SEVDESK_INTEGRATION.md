# SevDesk Integration für WingClaim

Diese Dokumentation beschreibt die Integration zwischen WingClaim und SevDesk für die automatische Rechnungserstellung bei erfolgreichen Flugentschädigungsfällen.

## Übersicht

Die SevDesk Integration ermöglicht es, automatisch Rechnungen in SevDesk zu erstellen, wenn eine Flugentschädigung erfolgreich durchgesetzt wurde. Dies umfasst:

- Automatische Kundenerstellung in SevDesk
- Rechnungserstellung mit Entschädigungsbetrag und Servicegebühr
- Verwaltung von Kundenadressen
- Vollständige API-Integration mit Fehlerbehandlung

## Komponenten

### 1. SevDeskService (`src/services/sevdeskService.ts`)

Basis-Service für die direkte Kommunikation mit der SevDesk API.

**Hauptfunktionen:**
- `createContact()` - Erstellt neue Kunden
- `createInvoice()` - Erstellt Rechnungen
- `createInvoicePosition()` - Fügt Rechnungspositionen hinzu
- `createCompleteInvoice()` - Erstellt Rechnung mit Positionen in einem Schritt

**Beispiel:**
```typescript
import { sevdeskService } from './services/sevdeskService';

// Verbindung testen
const isConnected = await sevdeskService.testConnection();

// Kunde erstellen
const customer = await sevdeskService.createContact({
  name: 'Max',
  familyname: 'Mustermann',
  category: { id: 3, objectName: 'Category' }
});
```

### 2. WingClaimSevDeskIntegration (`src/services/wingclaimSevdeskIntegration.ts`)

Spezialisierter Service für WingClaim-spezifische SevDesk-Operationen.

**Hauptfunktionen:**
- `createCompensationInvoice()` - Erstellt komplette Entschädigungsrechnung
- `createOrFindCustomer()` - Findet existierende oder erstellt neue Kunden
- `getInvoiceDetails()` - Ruft Rechnungsdetails ab

**Beispiel:**
```typescript
import { wingclaimSevdeskIntegration } from './services/wingclaimSevdeskIntegration';

const invoiceData = {
  customerData: {
    firstName: 'Max',
    lastName: 'Mustermann',
    email: 'max@example.com',
    address: {
      street: 'Musterstraße 123',
      zip: '10115',
      city: 'Berlin',
      country: 'Germany'
    }
  },
  flightData: flightData,
  compensationAmount: 600,
  serviceFee: 150,
  totalAmount: 750,
  claimReference: 'WC-2024-001'
};

const result = await wingclaimSevdeskIntegration.createCompensationInvoice(invoiceData);
```

### 3. Utility-Funktionen (`src/utils/sevdeskIntegration.ts`)

Hilfsfunktionen für die Integration von SevDesk in den WingClaim-Workflow.

**Hauptfunktionen:**
- `createInvoiceDataFromFlight()` - Konvertiert Flugdaten zu Rechnungsdaten
- `generateClaimReference()` - Generiert eindeutige Claim-Referenzen
- `validateFlightDataForInvoice()` - Validiert Vollständigkeit der Daten
- `calculateServiceFee()` - Berechnet Servicegebühren

## API-Endpunkte

### 1. Verbindungstest
```
GET /api/sevdesk/test-connection
```

Testet die Verbindung zur SevDesk API.

**Response:**
```json
{
  "success": true,
  "message": "SevDesk connection successful",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### 2. Rechnung erstellen
```
POST /api/sevdesk/create-invoice
```

Erstellt eine neue Rechnung in SevDesk.

**Request Body:**
```json
{
  "customerData": {
    "firstName": "Max",
    "lastName": "Mustermann",
    "email": "max@example.com",
    "phone": "+49123456789",
    "address": {
      "street": "Musterstraße 123",
      "zip": "10115",
      "city": "Berlin",
      "country": "Germany"
    }
  },
  "flightData": {
    "flightNumber": "LH123",
    "airline": "Lufthansa",
    "departureDate": "2024-01-15",
    "departureAirport": "FRA",
    "arrivalAirport": "JFK",
    "compensationAmount": 600
  },
  "compensationAmount": 600,
  "serviceFee": 150,
  "totalAmount": 750,
  "claimReference": "WC-2024-001"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Invoice created successfully in SevDesk",
  "data": {
    "invoiceId": 123,
    "invoiceNumber": "RE-2024-001",
    "contactId": 456,
    "claimReference": "WC-2024-001"
  }
}
```

### 3. Rechnung abrufen
```
GET /api/sevdesk/create-invoice?invoiceId=123
GET /api/sevdesk/create-invoice?contactId=456
```

Ruft Rechnungsdetails oder alle Rechnungen eines Kunden ab.

## Konfiguration

### API-Schlüssel

Der SevDesk API-Schlüssel ist in `src/services/sevdeskService.ts` konfiguriert:

```typescript
export const sevdeskService = new SevDeskService('5fbace545ab741e8a1f5e321cc5bad57');
```

### SevDesk-Konstanten

Wichtige IDs und Konstanten sind in `src/types/sevdesk.ts` definiert:

```typescript
export const SEVDESK_CONSTANTS = {
  CONTACT_CATEGORIES: {
    CUSTOMER: 3,
    SUPPLIER: 1,
    EMPLOYEE: 2
  },
  COUNTRIES: {
    GERMANY: 1,
    AUSTRIA: 2,
    // ...
  },
  TAX_RATES: {
    STANDARD: 19, // 19% MwSt
    REDUCED: 7,   // 7% MwSt
    EXEMPT: 0     // 0% MwSt
  }
};
```

## Workflow

### 1. Typischer Ablauf

1. **Flugentschädigung erfolgreich durchgesetzt**
2. **Datenvalidierung** - Prüfung der Vollständigkeit mit `validateFlightDataForInvoice()`
3. **Rechnungsdaten erstellen** - Konvertierung mit `createInvoiceDataFromFlight()`
4. **Kunde in SevDesk** - Suche/Erstellung mit `createOrFindCustomer()`
5. **Rechnung erstellen** - Vollständige Rechnung mit `createCompensationInvoice()`
6. **Bestätigung** - Rückgabe der Rechnungs-ID und -nummer

### 2. Fehlerbehandlung

Die Integration behandelt verschiedene Fehlerszenarien:

- **API-Verbindungsfehler** - Netzwerkprobleme oder ungültige API-Schlüssel
- **Datenvalidierungsfehler** - Unvollständige oder ungültige Eingabedaten
- **SevDesk-spezifische Fehler** - Probleme bei der Erstellung von Kontakten oder Rechnungen

Alle Fehler werden geloggt und strukturiert zurückgegeben:

```typescript
{
  success: false,
  error: "Detailed error message",
  timestamp: "2024-01-15T10:30:00.000Z"
}
```

## Testing

### Unit Tests

Umfassende Tests für alle Komponenten:

```bash
# SevDesk Service Tests
npm test src/test/sevdeskService.test.ts

# WingClaim Integration Tests  
npm test src/test/wingclaimSevdeskIntegration.test.ts

# Utility Tests
npm test src/test/sevdeskIntegration.test.ts
```

### Mocking

Tests verwenden Mocks für die SevDesk API, um unabhängig von der externen API zu funktionieren.

## Sicherheit

### API-Schlüssel

- API-Schlüssel sollten als Umgebungsvariablen gespeichert werden
- Niemals API-Schlüssel in öffentlichen Repositories committen
- Regelmäßige Rotation der API-Schlüssel

### Datenvalidierung

- Alle Eingabedaten werden vor der Übertragung validiert
- Sensible Daten werden nur verschlüsselt übertragen
- Logging enthält keine sensiblen Kundendaten

## Monitoring

### Logging

Alle wichtigen Operationen werden geloggt:

```typescript
console.log('Creating SevDesk invoice for claim:', claimReference);
console.log('Found existing customer:', contactId);
console.error('SevDesk API Error:', error.message);
```

### Metriken

Empfohlene Metriken für das Monitoring:

- Anzahl erstellter Rechnungen pro Tag
- Erfolgsrate der API-Aufrufe
- Durchschnittliche Antwortzeiten
- Fehlerrate nach Fehlertyp

## Erweiterungen

### Zukünftige Features

- **Automatische Zahlungserinnerungen** - Integration mit SevDesk-Mahnwesen
- **Reporting** - Automatische Berichte über Entschädigungsfälle
- **Multi-Währung** - Unterstützung für verschiedene Währungen
- **Batch-Verarbeitung** - Massenverarbeitung von Rechnungen

### Anpassungen

Die Integration kann einfach erweitert werden:

- Neue Rechnungstypen hinzufügen
- Zusätzliche Kundendatenfelder
- Benutzerdefinierte Servicegebühren-Strukturen
- Integration mit anderen Buchhaltungssystemen

## Support

Bei Problemen mit der SevDesk Integration:

1. **Logs prüfen** - Console-Ausgaben für Fehlermeldungen
2. **API-Verbindung testen** - `/api/sevdesk/test-connection` aufrufen
3. **Datenvalidierung** - `validateFlightDataForInvoice()` verwenden
4. **SevDesk-Dokumentation** - Offizielle API-Dokumentation konsultieren

## Changelog

### Version 1.0.0 (2024-01-15)
- Initiale Implementation der SevDesk Integration
- Vollständige API-Abdeckung für Kunden und Rechnungen
- Umfassende Tests und Dokumentation
- API-Endpunkte für Frontend-Integration