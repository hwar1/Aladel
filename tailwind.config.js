/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/index.html', './src/renderer/src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'Tajawal', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          50: '#f3f7f4',
          100: '#e0ece3',
          200: '#c2d9c8',
          300: '#97bda2',
          400: '#679b78',
          500: '#447d59',
          600: '#316345',
          700: '#274f38',
          800: '#21402f',
          900: '#1c3528',
          950: '#0e1d16'
        },
        gold: {
          50: '#fbf8ef',
          100: '#f4ebd0',
          200: '#e9d49e',
          300: '#ddb966',
          400: '#d4a247',
          500: '#c5872f',
          600: '#a96926',
          700: '#8c4e22',
          800: '#733f22',
          900: '#61351f',
          950: '#371a0e'
        }
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.08)',
        soft: '0 4px 24px -6px rgb(16 29 22 / 0.12)'
      }
    }
  },
  plugins: []
}
