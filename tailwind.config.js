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
          50: '#fdfcf8',
          100: '#faf8f3',
          200: '#f5f1e8',
          300: '#ede7d6',
        },
        charcoal: {
          800: '#1a1a1a',
          900: '#111111',
        }
      },
    },
  },
  plugins: [],
}
