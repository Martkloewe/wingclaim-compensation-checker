import type { Metadata } from 'next'
import './globals.css'
import { EmailJSProvider } from '../components/EmailJSProvider'
import { OfflineNotification } from '../components/OfflineNotification'
import { ServiceWorkerProvider } from '../components/ServiceWorkerProvider'
import { ErrorBoundary } from '../components/ErrorBoundary'

export const metadata: Metadata = {
  title: 'WingClaim - Flight Compensation Checker',
  description: 'Check your flight compensation eligibility under EU261, UK261, Montreal Convention, and US-DOT rules',
  manifest: '/manifest.json',
  themeColor: '#0B1220',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0B1220" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="WingClaim" />
      </head>
      <body className="font-sans antialiased bg-white text-brand-navy">
        <ErrorBoundary>
          <ServiceWorkerProvider>
            <OfflineNotification />
            <EmailJSProvider>
              {children}
            </EmailJSProvider>
          </ServiceWorkerProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}