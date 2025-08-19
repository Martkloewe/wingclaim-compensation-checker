# 🚀 WingClaim AWS Deployment Guide

## AWS Amplify Deployment

### Voraussetzungen
- AWS Account
- Git Repository (GitHub, GitLab, oder Bitbucket)
- Node.js 18+ lokal installiert

### Schritt-für-Schritt Anleitung

#### 1. Repository vorbereiten
```bash
# Falls noch nicht initialisiert
git init
git add .
git commit -m "Initial commit for AWS deployment"

# Repository zu GitHub/GitLab pushen
git remote add origin <your-repository-url>
git push -u origin main
```

#### 2. AWS Amplify Console öffnen
1. Gehe zu [AWS Amplify Console](https://console.aws.amazon.com/amplify/)
2. Klicke auf "New app" → "Host web app"
3. Wähle deinen Git Provider (GitHub/GitLab/Bitbucket)

#### 3. Repository verbinden
1. Autorisiere AWS Amplify für dein Git Repository
2. Wähle das WingClaim Repository aus
3. Wähle den `main` Branch

#### 4. Build-Einstellungen konfigurieren
- AWS Amplify erkennt automatisch die `amplify.yml` Datei
- Build-Kommandos sind bereits konfiguriert:
  - `npm ci` (Dependencies installieren)
  - `npm run build` (Projekt bauen)

#### 5. Deployment starten
1. Klicke auf "Save and deploy"
2. AWS Amplify startet automatisch den Build-Prozess
3. Nach 5-10 Minuten ist deine App live!

#### 6. Domain konfigurieren (Optional)
- AWS Amplify stellt automatisch eine Domain bereit (z.B. `https://main.d1234567890.amplifyapp.com`)
- Du kannst eine eigene Domain hinzufügen unter "Domain management"

### Umgebungsvariablen (falls benötigt)
Falls du API-Keys oder andere sensible Daten hast:
1. Gehe zu "Environment variables" in der Amplify Console
2. Füge deine Variablen hinzu:
   - `STRIPE_PUBLIC_KEY`
   - `PAYPAL_CLIENT_ID`
   - etc.

### Automatische Deployments
- Jeder Push zum `main` Branch löst automatisch ein neues Deployment aus
- Pull Requests erstellen automatisch Preview-Deployments

### Performance Optimierungen
✅ Static Export aktiviert
✅ Image Optimization konfiguriert
✅ Bundle Splitting aktiviert
✅ Caching Headers gesetzt
✅ Service Worker für Offline-Funktionalität

### Kosten
- AWS Amplify Free Tier: 1000 Build-Minuten/Monat + 15GB Hosting
- Danach: ~$0.01 pro Build-Minute + $0.15 pro GB Hosting

### Troubleshooting

#### Build-Fehler
```bash
# Lokal testen
npm run build
```

#### Memory-Probleme
Falls der Build wegen Memory-Problemen fehlschlägt, füge in `amplify.yml` hinzu:
```yaml
frontend:
  phases:
    preBuild:
      commands:
        - npm ci
        - export NODE_OPTIONS="--max-old-space-size=4096"
```

### Alternative: Vercel Deployment
Falls AWS Amplify Probleme macht, ist Vercel eine gute Alternative:
```bash
npm install -g vercel
vercel --prod
```

## 🎉 Nach dem Deployment
Deine WingClaim App ist jetzt live und bereit für Benutzer!

### Nächste Schritte:
1. ✅ SSL-Zertifikat (automatisch von AWS)
2. ✅ CDN (automatisch von AWS CloudFront)
3. 🔄 Custom Domain hinzufügen
4. 📊 Analytics einrichten
5. 🔍 SEO optimieren