# WingClaim - Umfassende Testsuite

Diese Dokumentation beschreibt die umfassende Testsuite für die WingClaim-Anwendung, die alle Aspekte der Anwendung von Unit-Tests bis hin zu Performance-Benchmarks abdeckt.

## 📋 Übersicht der Testsuiten

### 1. Unit Tests
- **Dateien**: `src/test/*.test.ts(x)`
- **Zweck**: Testen einzelner Komponenten und Services
- **Ausführung**: `npm run test`
- **Dauer**: ~30s

### 2. E2E Tests (Vitest)
- **Dateien**: `src/test/e2e-complete-journey.test.tsx`
- **Zweck**: Komplette Benutzerreise von Landingpage bis PDF-Download
- **Ausführung**: `npm run test:e2e`
- **Dauer**: ~60s

### 3. Cross-Browser Kompatibilität
- **Dateien**: `src/test/cross-browser-compatibility.test.tsx`
- **Zweck**: Browser-spezifische Features und Workarounds
- **Ausführung**: `npm run test:cross-browser`
- **Dauer**: ~30s

### 4. Mobile Responsiveness
- **Dateien**: `src/test/mobile-responsiveness.test.tsx`
- **Zweck**: Touch-Interaktionen, Viewport-Anpassungen, Mobile UX
- **Ausführung**: `npm run test:mobile`
- **Dauer**: ~45s

### 5. Entschädigungsszenarien
- **Dateien**: `src/test/comprehensive-compensation-scenarios.test.ts`
- **Zweck**: Alle EU261, UK261, Montreal, US-DOT Szenarien
- **Ausführung**: `npm run test:compensation`
- **Dauer**: ~30s

### 6. Performance Benchmarks
- **Dateien**: `src/test/performance-benchmarks.test.ts`
- **Zweck**: Leistungsmessungen für kritische Operationen
- **Ausführung**: `npm run test:performance`
- **Dauer**: ~90s

### 7. Playwright E2E Tests
- **Dateien**: `src/test/playwright/*.spec.ts`
- **Zweck**: Cross-Browser E2E Tests mit echten Browsern
- **Ausführung**: `npm run playwright`
- **Dauer**: ~180s

### 8. Lighthouse Performance Audit
- **Konfiguration**: `lighthouserc.js`
- **Zweck**: Performance, Accessibility, SEO, PWA Metriken
- **Ausführung**: `npm run perf:lighthouse`
- **Dauer**: ~120s

## 🚀 Schnellstart

### Alle Tests ausführen
```bash
# Vollständige Testsuite (sequenziell)
npm run test:all

# Schnelle Ausführung (ohne Performance-Tests)
npm run test:all:fast

# Parallele Ausführung (schneller, aber weniger lesbare Ausgabe)
npm run test:all:parallel
```

### Einzelne Testsuiten
```bash
# Unit Tests
npm run test

# E2E Tests
npm run test:e2e

# Cross-Browser Tests
npm run test:cross-browser

# Mobile Tests
npm run test:mobile

# Entschädigungsszenarien
npm run test:compensation

# Performance Benchmarks
npm run test:performance

# Playwright E2E
npm run playwright

# Lighthouse Audit
npm run perf:lighthouse
```

### Spezifische Tests
```bash
# Nur bestimmte Testtypen ausführen
npm run test:all -- unit e2e

# Mit Optionen
npm run test:all -- --skip-non-critical --parallel
```

## 📊 Testdaten

### Umfassende Testdatensätze
Die Datei `src/test/test-data-sets.ts` enthält:

- **EU261 Testfälle**: 5+ Szenarien für verschiedene Entfernungen und Verspätungen
- **UK261 Testfälle**: Post-Brexit UK-spezifische Szenarien
- **Montreal Convention**: Internationale Gepäck- und Schadensfälle
- **US-DOT Regeln**: US-Inlandsflüge und Tarmac Delays
- **Negative Testfälle**: Nicht berechtigte Szenarien
- **Edge Cases**: Grenzwerte und Sonderfälle

### Mock-Daten
- **Flughäfen**: 50+ internationale Flughäfen mit IATA-Codes und Koordinaten
- **Fluggesellschaften**: 20+ Airlines mit Länder-Zuordnung
- **Testkoordinaten**: Bekannte Entfernungen für Validierung

## 🔧 Konfiguration

### Vitest Konfiguration
```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  }
});
```

### Playwright Konfiguration
```typescript
// playwright.config.ts
export default defineConfig({
  testDir: './src/test/playwright',
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
    { name: 'Mobile Safari', use: { ...devices['iPhone 12'] } },
  ]
});
```

### Lighthouse Konfiguration
```javascript
// lighthouserc.js
module.exports = {
  ci: {
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: 0.8 }],
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'first-contentful-paint': ['warn', { maxNumericValue: 2000 }],
        'largest-contentful-paint': ['warn', { maxNumericValue: 4000 }],
      }
    }
  }
};
```

## 🏗️ CI/CD Integration

### GitHub Actions Workflow
Die Datei `.github/workflows/ci.yml` definiert:

- **Parallele Jobs** für verschiedene Node.js-Versionen
- **Cross-Browser Testing** mit Playwright
- **Mobile Responsiveness** Tests
- **Accessibility Testing** mit axe-core
- **Performance Audits** mit Lighthouse
- **Security Scans** mit npm audit
- **Bundle Size Analysis**

### Workflow-Jobs
1. **test**: Unit Tests, Type Check, Lint
2. **cross-browser-test**: Playwright auf allen Browsern
3. **mobile-responsiveness**: Mobile-spezifische Tests
4. **accessibility-test**: WCAG 2.1 AA Compliance
5. **performance-audit**: Lighthouse + Performance Benchmarks
6. **security-scan**: Vulnerability Scanning
7. **code-quality**: ESLint, Prettier, Type Coverage
8. **bundle-analysis**: Bundle Size Monitoring

## 📈 Performance Benchmarks

### Zielwerte
- **Entfernungsberechnung**: < 1ms
- **Entschädigungsberechnung**: < 5ms
- **Flughafen-Suche**: < 10ms
- **PDF-Generierung**: < 2000ms
- **Lighthouse Performance**: > 80
- **Bundle-Größe**: < 1MB

### Metriken
```typescript
interface PerformanceMetrics {
  operation: string;
  duration: number;
  iterations: number;
  averageTime: number;
  minTime: number;
  maxTime: number;
  memoryUsage?: number;
}
```

## 🧪 Test-Kategorien

### Funktionale Tests
- ✅ Wizard-Navigation
- ✅ Formvalidierung
- ✅ Autocomplete-Funktionalität
- ✅ Entfernungsberechnung
- ✅ Regelanwendung
- ✅ PDF-Generierung
- ✅ Zahlungsabwicklung

### Non-Funktionale Tests
- ✅ Performance
- ✅ Accessibility
- ✅ Mobile Responsiveness
- ✅ Cross-Browser Kompatibilität
- ✅ Offline-Funktionalität
- ✅ Security
- ✅ SEO

### Regressionstests
- ✅ Alle Entschädigungsszenarien
- ✅ Edge Cases
- ✅ Fehlerbehandlung
- ✅ Memory Leaks
- ✅ Bundle Size

## 🔍 Debugging

### Test-Debugging
```bash
# Tests mit UI ausführen
npm run test:ui

# Playwright mit UI
npm run playwright:ui

# Einzelne Tests debuggen
npx vitest run src/test/specific-test.test.ts --reporter=verbose
```

### Performance-Debugging
```bash
# Performance-Tests mit detaillierter Ausgabe
npm run test:performance -- --reporter=verbose

# Lighthouse mit detailliertem Report
npx lighthouse http://localhost:3000 --view
```

## 📝 Test-Berichte

### Ausgabeformate
- **Console**: Farbige Ausgabe mit Zusammenfassung
- **JSON**: Maschinenlesbare Ergebnisse
- **HTML**: Interaktive Berichte (Playwright, Lighthouse)
- **JUnit XML**: CI/CD Integration

### Artefakte
- `playwright-report/`: Playwright HTML-Berichte
- `lighthouse-report.json`: Lighthouse-Ergebnisse
- `coverage/`: Code-Coverage-Berichte
- `performance-benchmarks.json`: Performance-Metriken

## 🚨 Fehlerbehebung

### Häufige Probleme

1. **Timeout-Fehler**
   ```bash
   # Timeout erhöhen
   npm run test -- --testTimeout=60000
   ```

2. **Memory-Probleme**
   ```bash
   # Node.js Memory erhöhen
   NODE_OPTIONS="--max-old-space-size=4096" npm run test:all
   ```

3. **Browser-Probleme (Playwright)**
   ```bash
   # Browser neu installieren
   npx playwright install --with-deps
   ```

4. **Port-Konflikte**
   ```bash
   # Anderen Port verwenden
   PORT=3001 npm run dev
   ```

## 📚 Weitere Ressourcen

- [Vitest Dokumentation](https://vitest.dev/)
- [Playwright Dokumentation](https://playwright.dev/)
- [Lighthouse CI Dokumentation](https://github.com/GoogleChrome/lighthouse-ci)
- [Testing Library Dokumentation](https://testing-library.com/)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

## 🤝 Beitragen

### Neue Tests hinzufügen
1. Test-Datei in entsprechendem Verzeichnis erstellen
2. Testdaten in `test-data-sets.ts` ergänzen
3. Test-Runner in `test-runner.ts` aktualisieren
4. CI-Workflow bei Bedarf anpassen

### Test-Standards
- Beschreibende Testnamen verwenden
- Arrange-Act-Assert Pattern befolgen
- Mock-Daten für Konsistenz verwenden
- Performance-Benchmarks für kritische Pfade
- Accessibility-Tests für alle UI-Komponenten