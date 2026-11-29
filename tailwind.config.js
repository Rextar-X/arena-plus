/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
      },
      colors: {
        cream: {
          50: '#0d0f12',
          100: '#08090a',
          200: '#14171d',
          300: '#1c212a',
        },
        charcoal: {
          800: '#bef264',
          900: '#a3e635',
        },
        lime: {
          accent: '#a3e635',
          bright: '#ccff00',
          soft: '#bef264',
          dark: '#65a30d',
        }
      },
    },
  },
  plugins: [],
}
