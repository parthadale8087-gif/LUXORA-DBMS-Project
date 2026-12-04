/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        luxora: {
          black: '#0B0B0B',
          charcoal: '#171717',
          surface: '#1E1E1E',
          card: '#141414',
          gold: '#C8A96B',
          goldLight: '#DFC286',
          goldDark: '#A68748',
          white: '#F7F5F0',
          darkGray: '#292929',
          lightGray: '#E5E5E5',
          muted: '#8E8E93',
          border: '#2A2A2A',
          borderGold: 'rgba(200, 169, 107, 0.3)'
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'gold-subtle': '0 4px 20px -2px rgba(200, 169, 107, 0.15)',
        'gold-glow': '0 0 25px rgba(200, 169, 107, 0.25)',
      }
    },
  },
  plugins: [],
}
