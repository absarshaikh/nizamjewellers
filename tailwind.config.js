/** @type {import('tailwindcss').Config} */

module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        navy: '#F6F0E6',
        navyLight: '#FFFFFF',
        gold: '#B8902C',
        textPrimary: '#2B1F1A',
        textSecondary: '#6B5D52',
        accentBlue: '#1F6FEB'
      }
    },
  },
  plugins: [],
}