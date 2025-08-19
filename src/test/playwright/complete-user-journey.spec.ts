/**
 * Playwright E2E Test für die komplette Benutzerreise
 */
import { test, expect } from '@playwright/test';

test.describe('Komplette Benutzerreise', () => {
  test.beforeEach(async ({ page }) => {
    // Mock Service Worker für Offline-Funktionalität
    await page.route('**/sw.js', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: 'self.addEventListener("install", () => self.skipWaiting());'
      });
    });
  });

  test('sollte komplette Reise von Landingpage bis PDF-Download durchführen', async ({ page }) => {
    // 1. Landingpage besuchen
    await page.goto('/');
    
    // Landingpage-Elemente prüfen
    await expect(page.getByText('WingClaim')).toBeVisible();
    await expect(page.getByText(/Entschädigung prüfen/i)).toBeVisible();
    
    // 2. Zum Wizard navigieren
    await page.getByRole('button', { name: /jetzt prüfen/i }).click();
    await expect(page).toHaveURL('/claim');
    
    // 3. Schritt 1: Flugdetails eingeben
    await expect(page.getByText(/Schritt 1 von 6/i)).toBeVisible();
    
    // Abflughafen eingeben
    const departureInput = page.getByLabel(/abflughafen/i);
    await departureInput.fill('FRA');
    await page.getByText('Frankfurt Airport').click();
    
    // Ankunftshafen eingeben
    const arrivalInput = page.getByLabel(/ankunftshafen/i);
    await arrivalInput.fill('JFK');
    await page.getByText('John F. Kennedy International Airport').click();
    
    // Flugdatum eingeben
    await page.getByLabel(/flugdatum/i).fill('2024-01-15');
    
    // Fluggesellschaft eingeben
    const airlineInput = page.getByLabel(/fluggesellschaft/i);
    await airlineInput.fill('LH');
    await page.getByText('Lufthansa').click();
    
    // Weiter zu Schritt 2
    await page.getByRole('button', { name: /weiter/i }).click();
    
    // 4. Schritt 2: Problemtyp auswählen
    await expect(page.getByText(/Schritt 2 von 6/i)).toBeVisible();
    await page.getByLabel(/verspätung/i).check();
    await page.getByRole('button', { name: /weiter/i }).click();
    
    // 5. Schritt 3: Zusätzliche Details
    await expect(page.getByText(/Schritt 3 von 6/i)).toBeVisible();
    await page.getByLabel(/verspätungsdauer/i).fill('4');
    await page.getByLabel(/nein.*verpflegung/i).check();
    await page.getByRole('button', { name: /weiter/i }).click();
    
    // 6. Schritt 4: Entfernungsberechnung
    await expect(page.getByText(/Schritt 4 von 6/i)).toBeVisible();
    await expect(page.getByText(/6200.*km/i)).toBeVisible();
    await page.getByRole('button', { name: /weiter/i }).click();
    
    // 7. Schritt 5: Regelanwendung
    await expect(page.getByText(/Schritt 5 von 6/i)).toBeVisible();
    await expect(page.getByText(/EU261/i)).toBeVisible();
    await page.getByRole('button', { name: /weiter/i }).click();
    
    // 8. Schritt 6: Ergebnisse
    await expect(page.getByText(/Schritt 6 von 6/i)).toBeVisible();
    await expect(page.getByText(/600.*EUR/i)).toBeVisible();
    await expect(page.getByText(/berechtigt/i)).toBeVisible();
    
    // 9. PDF kaufen
    await page.getByRole('button', { name: /pdf.*kaufen/i }).click();
    
    // 10. Zahlungsmodal
    await expect(page.getByText(/zahlung/i)).toBeVisible();
    await expect(page.getByText(/3,99.*EUR/i)).toBeVisible();
  });

  test('sollte Zurück-Navigation im Wizard funktionieren', async ({ page }) => {
    await page.goto('/claim');
    
    // Zu Schritt 2 navigieren
    await page.getByLabel(/abflughafen/i).fill('FRA');
    await page.getByText('Frankfurt Airport').click();
    await page.getByLabel(/ankunftshafen/i).fill('JFK');
    await page.getByText('John F. Kennedy International Airport').click();
    await page.getByLabel(/flugdatum/i).fill('2024-01-15');
    await page.getByLabel(/fluggesellschaft/i).fill('LH');
    await page.getByText('Lufthansa').click();
    await page.getByRole('button', { name: /weiter/i }).click();
    
    // Zurück zu Schritt 1
    await page.getByRole('button', { name: /zurück/i }).click();
    await expect(page.getByText(/Schritt 1 von 6/i)).toBeVisible();
    
    // Daten sollten erhalten bleiben
    await expect(page.getByLabel(/abflughafen/i)).toHaveValue('FRA');
  });

  test('sollte Formvalidierung korrekt durchführen', async ({ page }) => {
    await page.goto('/claim');
    
    // Versuchen ohne Eingaben weiterzugehen
    await page.getByRole('button', { name: /weiter/i }).click();
    
    // Fehlermeldungen sollten angezeigt werden
    await expect(page.getByText(/abflughafen.*erforderlich/i)).toBeVisible();
    await expect(page.getByText(/ankunftshafen.*erforderlich/i)).toBeVisible();
    await expect(page.getByText(/flugdatum.*erforderlich/i)).toBeVisible();
    await expect(page.getByText(/fluggesellschaft.*erforderlich/i)).toBeVisible();
  });

  test('sollte Autocomplete-Funktionalität testen', async ({ page }) => {
    await page.goto('/claim');
    
    // Flughafen-Autocomplete
    const departureInput = page.getByLabel(/abflughafen/i);
    await departureInput.fill('FR');
    
    // Autocomplete-Vorschläge sollten erscheinen
    await expect(page.getByText('Frankfurt Airport')).toBeVisible();
    await expect(page.getByText('Friedrichshafen Airport')).toBeVisible();
    
    // Auswahl treffen
    await page.getByText('Frankfurt Airport').click();
    await expect(departureInput).toHaveValue('FRA');
  });

  test('sollte Offline-Funktionalität testen', async ({ page, context }) => {
    // Offline-Modus aktivieren
    await context.setOffline(true);
    
    await page.goto('/claim');
    
    // Offline-Benachrichtigung sollte angezeigt werden
    await expect(page.getByText(/offline/i)).toBeVisible();
    
    // Lokale Funktionalität sollte weiterhin funktionieren
    await page.getByLabel(/abflughafen/i).fill('FRA');
    await expect(page.getByText('Frankfurt Airport')).toBeVisible();
    
    // Online-Modus wiederherstellen
    await context.setOffline(false);
    await expect(page.getByText(/online/i)).toBeVisible();
  });

  test('sollte Keyboard-Navigation unterstützen', async ({ page }) => {
    await page.goto('/claim');
    
    // Tab-Navigation durch Formular
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/abflughafen/i)).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/ankunftshafen/i)).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/flugdatum/i)).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(/fluggesellschaft/i)).toBeFocused();
    
    // Enter-Taste für Autocomplete
    await page.getByLabel(/abflughafen/i).fill('FRA');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page.getByLabel(/abflughafen/i)).toHaveValue('FRA');
  });

  test('sollte Fehlerbehandlung testen', async ({ page }) => {
    // Mock für Fehler in der Entfernungsberechnung
    await page.route('**/api/distance', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Entfernungsberechnung fehlgeschlagen' })
      });
    });
    
    await page.goto('/claim');
    
    // Formular ausfüllen bis Schritt 4
    await page.getByLabel(/abflughafen/i).fill('FRA');
    await page.getByText('Frankfurt Airport').click();
    await page.getByLabel(/ankunftshafen/i).fill('JFK');
    await page.getByText('John F. Kennedy International Airport').click();
    await page.getByLabel(/flugdatum/i).fill('2024-01-15');
    await page.getByLabel(/fluggesellschaft/i).fill('LH');
    await page.getByText('Lufthansa').click();
    await page.getByRole('button', { name: /weiter/i }).click();
    
    await page.getByLabel(/verspätung/i).check();
    await page.getByRole('button', { name: /weiter/i }).click();
    
    await page.getByLabel(/verspätungsdauer/i).fill('4');
    await page.getByLabel(/nein.*verpflegung/i).check();
    await page.getByRole('button', { name: /weiter/i }).click();
    
    // Fehlermeldung sollte angezeigt werden
    await expect(page.getByText(/fehler.*entfernung/i)).toBeVisible();
    
    // Retry-Button sollte verfügbar sein
    await expect(page.getByRole('button', { name: /erneut versuchen/i })).toBeVisible();
  });
});

test.describe('Mobile Responsiveness', () => {
  test('sollte auf Mobile-Geräten korrekt funktionieren', async ({ page }) => {
    // Mobile Viewport setzen
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto('/');
    
    // Mobile Layout prüfen
    await expect(page.getByText('WingClaim')).toBeVisible();
    await expect(page.getByRole('button', { name: /jetzt prüfen/i })).toBeVisible();
    
    // Touch-freundliche Button-Größen
    const ctaButton = page.getByRole('button', { name: /jetzt prüfen/i });
    const buttonBox = await ctaButton.boundingBox();
    expect(buttonBox?.height).toBeGreaterThanOrEqual(44); // iOS Touch-Target Minimum
  });

  test('sollte Touch-Gesten unterstützen', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/claim');
    
    // Swipe-Geste simulieren (falls implementiert)
    const wizardContainer = page.locator('.wizard-container');
    await wizardContainer.hover();
    
    // Touch-Events für Autocomplete
    const airportInput = page.getByLabel(/abflughafen/i);
    await airportInput.tap();
    await expect(airportInput).toBeFocused();
  });
});

test.describe('Performance Tests', () => {
  test('sollte schnelle Ladezeiten haben', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('/');
    
    // First Contentful Paint sollte unter 2s sein
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    expect(loadTime).toBeLessThan(2000);
  });

  test('sollte Bundle-Größe optimiert haben', async ({ page }) => {
    await page.goto('/');
    
    // JavaScript-Bundle-Größe prüfen
    const jsRequests = [];
    page.on('response', response => {
      if (response.url().includes('.js') && response.status() === 200) {
        jsRequests.push(response);
      }
    });
    
    await page.waitForLoadState('networkidle');
    
    // Gesamte JS-Bundle-Größe sollte unter 1MB sein
    let totalSize = 0;
    for (const request of jsRequests) {
      const headers = await request.allHeaders();
      const contentLength = headers['content-length'];
      if (contentLength) {
        totalSize += parseInt(contentLength);
      }
    }
    
    expect(totalSize).toBeLessThan(1024 * 1024); // 1MB
  });
});