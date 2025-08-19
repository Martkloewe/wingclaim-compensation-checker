# WingClaim AWS Deployment Guide

## 🚀 AWS Amplify Deployment

### Voraussetzungen
- AWS Account
- Git Repository (GitHub, GitLab, oder Bitbucket)

### Schritt-für-Schritt Anleitung

#### 1. Git Repository erstellen
```bash
git init
git add .
git commit -m "Initial commit - WingClaim ready for deployment"
git branch -M main
git remote add origin <your-repository-url>
git push -u origin main
```

#### 2. AWS Amplify Console öffnen
1. Gehe zu [AWS Amplify Console](https://console.aws.amazon.com/amplify/)
2. Klicke auf "New app" → "Host web app"

#### 3. Repository verbinden
1. Wähle deinen Git Provider (GitHub/GitLab/Bitbucket)
2. Autorisiere AWS Amplify
3. Wähle dein Repository und Branch (main)

#### 4. Build Settings konfigurieren
- Amplify erkennt automatisch die `amplify.yml` Datei
- Build Settings werden automatisch konfiguriert

#### 5. Review und Deploy
1. Überprüfe alle Einstellungen
2. Klicke auf "Save and deploy"
3. Warte auf das Deployment (ca. 5-10 Minuten)

### 🌐 Nach dem Deployment

Du erhältst eine URL wie: `https://main.d1234567890.amplifyapp.com`

### 🔧 Umgebungsvariablen (falls benötigt)

Für Produktionsumgebung in Amplify Console unter "Environment variables" hinzufügen:
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_PAYPAL_CLIENT_ID`
- `NEXT_PUBLIC_EMAILJS_SERVICE_ID`
- `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`
- `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`

### 📊 Features nach Deployment

✅ **Automatische Deployments** bei Git Push
✅ **HTTPS** automatisch konfiguriert
✅ **CDN** für weltweite Performance
✅ **Skalierung** automatisch
✅ **Monitoring** in AWS Console

### 🔄 Updates deployen

Einfach Code ändern und pushen:
```bash
git add .
git commit -m "Update feature"
git push
```

Amplify deployed automatisch!

### 💰 Kosten

- **Kostenlose Tier**: 1000 Build-Minuten/Monat
- **Hosting**: $0.15 pro GB/Monat
- **Requests**: $0.15 pro 10.000 Requests

Für eine kleine bis mittlere Website: **~$5-15/Monat**

### 🆘 Troubleshooting

**Build Fehler?**
- Prüfe Build Logs in Amplify Console
- Stelle sicher, dass alle Dependencies in package.json sind

**404 Fehler?**
- Next.js Routing wird automatisch von Amplify unterstützt

**Performance Probleme?**
- Amplify nutzt CloudFront CDN automatisch