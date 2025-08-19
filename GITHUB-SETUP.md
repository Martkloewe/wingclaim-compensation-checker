# 🚀 GitHub Setup & AWS Deployment Guide

## Schritt 1: GitHub Repository erstellen

### Option A: Über GitHub Website (Empfohlen)
1. Gehe zu [github.com](https://github.com)
2. Klicke auf "New repository" (grüner Button)
3. Repository Name: `wingclaim-compensation-checker`
4. Beschreibung: `Professional flight compensation checker with EU261 compliance`
5. **Wichtig**: Wähle "Public" oder "Private" (je nach Wunsch)
6. **NICHT** "Initialize with README" ankreuzen (wir haben bereits Code)
7. Klicke "Create repository"

### Option B: Über GitHub CLI (falls installiert)
```bash
gh repo create wingclaim-compensation-checker --public --description "Professional flight compensation checker with EU261 compliance"
```

## Schritt 2: Repository mit lokalem Code verbinden

Nach der Repository-Erstellung auf GitHub, kopiere die Repository URL und führe aus:

```bash
git remote add origin https://github.com/DEIN-USERNAME/wingclaim-compensation-checker.git
git branch -M main
git push -u origin main
```

**Ersetze `DEIN-USERNAME` mit deinem GitHub Username!**

## Schritt 3: AWS Amplify Deployment

### 3.1 AWS Amplify Console öffnen
1. Gehe zu [AWS Amplify Console](https://console.aws.amazon.com/amplify/)
2. Klicke "New app" → "Host web app"

### 3.2 Repository verbinden
1. Wähle "GitHub" als Git provider
2. Autorisiere AWS Amplify für GitHub Zugriff
3. Wähle dein Repository: `wingclaim-compensation-checker`
4. Wähle Branch: `main`

### 3.3 Build Settings (automatisch erkannt)
```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm ci
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: .next
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
      - .next/cache/**/*
```

### 3.4 Environment Variables (Optional)
Falls du Produktions-Keys hast, füge hinzu:
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_PAYPAL_CLIENT_ID`
- `NEXT_PUBLIC_EMAILJS_SERVICE_ID`
- `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`
- `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`

### 3.5 Deploy starten
1. Review alle Settings
2. Klicke "Save and deploy"
3. Warte 5-10 Minuten

## 🎉 Fertig!

Nach erfolgreichem Deployment erhältst du:
- **Live URL**: `https://main.d1234567890.amplifyapp.com`
- **Automatische Deployments** bei jedem Git Push
- **HTTPS** & **CDN** automatisch konfiguriert
- **Skalierung** automatisch

## 🔄 Updates deployen

Einfach Code ändern und pushen:
```bash
git add .
git commit -m "Feature update"
git push
```

Amplify deployed automatisch in ~3-5 Minuten!

## 💰 Geschätzte Kosten

- **Build**: ~$0.01 pro Minute (1000 Minuten/Monat kostenlos)
- **Hosting**: ~$0.15 pro GB/Monat
- **Requests**: ~$0.15 pro 10.000 Requests

**Für kleine bis mittlere Website: ~$5-15/Monat**

## 🆘 Troubleshooting

**Build Fehler?**
- Prüfe Build Logs in Amplify Console
- Alle Dependencies sind in package.json

**404 Fehler?**
- Next.js Routing wird automatisch unterstützt

**Performance?**
- CloudFront CDN ist automatisch aktiv