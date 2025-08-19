import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0B1220',
          yellow: '#FFC107',
          white: '#FFFFFF',
        },
        // Accessibility-compliant colors
        accessible: {
          green: '#047857', // green-700 - better contrast than green-600
          amber: '#B45309', // amber-700 - better contrast than amber-600
          emerald: '#065F46', // emerald-800 - better contrast than emerald-500
          gray: {
            300: '#6B7280', // gray-500 for better border contrast
            400: '#6B7280', // Better contrast for disabled states
            500: '#4B5563', // Already good
            600: '#374151', // Already good
          },
          red: {
            300: '#DC2626', // red-600 for better contrast
            600: '#DC2626', // Already good
          }
        }
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config