/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6eef5',
          100: '#ccdceb',
          200: '#99b9d7',
          300: '#6697c3',
          400: '#3375af',
          500: '#1a3c5e',
          600: '#15304b',
          700: '#112438',
          800: '#0c1826',
          900: '#070c13',
        },
        accent: {
          50: '#faf6ed',
          100: '#f5eddb',
          200: '#ebdbc7',
          300: '#e0c9a3',
          400: '#d6b77f',
          500: '#c8a96e',
          600: '#b8995e',
          700: '#a3854d',
          800: '#8a7142',
          900: '#6b5732',
        },
        panel: {
          50: '#f5f7fa',
          100: '#e8ecf1',
          200: '#d1d9e3',
          300: '#aab5c6',
        },
        status: {
          waiting: '#f59e0b',
          inProgress: '#3b82f6',
          done: '#10b981',
          noShow: '#ef4444',
          followUp: '#8b5cf6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
