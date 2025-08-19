'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-brand-navy">
      {/* Hero Section */}
      <main className="relative">
        <div className="container mx-auto px-4 py-16 lg:py-24">
          <div className="text-center max-w-4xl mx-auto">
            {/* Main Heading */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Get Your Flight Compensation
              <span className="block text-brand-yellow mt-2">You Deserve</span>
            </h1>
            
            {/* Value Proposition */}
            <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              Check your eligibility for flight compensation under EU261, UK261, Montreal Convention, 
              and US-DOT regulations. Professional claim letters generated instantly.
            </p>
            
            {/* Key Benefits */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-3xl mx-auto">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-center">
                <div className="text-brand-yellow text-2xl mb-3">⚡</div>
                <h3 className="text-white font-semibold mb-2">Instant Results</h3>
                <p className="text-gray-300 text-sm">Get your compensation eligibility in minutes</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-center">
                <div className="text-brand-yellow text-2xl mb-3">🌍</div>
                <h3 className="text-white font-semibold mb-2">Global Coverage</h3>
                <p className="text-gray-300 text-sm">EU261, UK261, Montreal Convention & US-DOT</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-center">
                <div className="text-brand-yellow text-2xl mb-3">📄</div>
                <h3 className="text-white font-semibold mb-2">Professional Letters</h3>
                <p className="text-gray-300 text-sm">Legal claim documents ready to send</p>
              </div>
            </div>
            
            {/* Call to Action */}
            <div className="space-y-4">
              <Link 
                href="/claim"
                className="inline-block bg-brand-yellow text-brand-navy px-8 py-4 rounded-lg font-semibold text-lg hover:bg-yellow-400 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Check Your Compensation Now
              </Link>
              <p className="text-gray-400 text-sm">
                Free eligibility check • €3.99 for professional claim letter
              </p>
            </div>
          </div>
        </div>
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FFC107' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>
      </main>
      
      {/* How It Works Section */}
      <section className="bg-white py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-navy mb-4">
              How It Works
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Simple 6-step process to check your flight compensation eligibility
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="text-center">
              <div className="bg-brand-navy text-brand-yellow w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">1</div>
              <h3 className="text-xl font-semibold text-brand-navy mb-2">Enter Flight Details</h3>
              <p className="text-gray-600">Provide your flight information with our smart autocomplete</p>
            </div>
            <div className="text-center">
              <div className="bg-brand-navy text-brand-yellow w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">2</div>
              <h3 className="text-xl font-semibold text-brand-navy mb-2">Describe the Problem</h3>
              <p className="text-gray-600">Tell us what went wrong: delay, cancellation, or other issues</p>
            </div>
            <div className="text-center">
              <div className="bg-brand-navy text-brand-yellow w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">3</div>
              <h3 className="text-xl font-semibold text-brand-navy mb-2">Get Instant Results</h3>
              <p className="text-gray-600">Our system calculates your compensation automatically</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Trust Indicators */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-brand-navy mb-8">
              Trusted by Passengers Worldwide
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-brand-navy">€600</div>
                <p className="text-gray-600 text-sm">Max EU261 Compensation</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-brand-navy">3hrs</div>
                <p className="text-gray-600 text-sm">Delay Threshold</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-brand-navy">6yrs</div>
                <p className="text-gray-600 text-sm">Claim Time Limit</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-brand-navy">24/7</div>
                <p className="text-gray-600 text-sm">Available Anytime</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Final CTA */}
      <section className="bg-brand-navy py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Claim Your Compensation?
          </h2>
          <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of passengers who have successfully claimed their flight compensation
          </p>
          <Link 
            href="/claim"
            className="inline-block bg-brand-yellow text-brand-navy px-8 py-4 rounded-lg font-semibold text-lg hover:bg-yellow-400 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            Start Your Free Check Now
          </Link>
        </div>
      </section>
    </div>
  );
}