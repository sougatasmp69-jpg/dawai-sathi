/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontSize: {
        'elder-base': ['1.25rem', { lineHeight: '1.75rem' }],     // 20px
        'elder-lg': ['1.5rem', { lineHeight: '2rem' }],          // 24px
        'elder-xl': ['1.75rem', { lineHeight: '2.25rem' }],      // 28px
        'elder-2xl': ['2rem', { lineHeight: '2.5rem' }],         // 32px
        'elder-3xl': ['2.5rem', { lineHeight: '3rem' }]          // 40px
      },
      minHeight: {
        'touch': '56px'
      },
      minWidth: {
        'touch': '56px'
      },
      colors: {
        brand: {
          50: '#E8FAF3',
          100: '#C5F2E0',
          200: '#8DE5C1',
          300: '#55D8A3',
          400: '#2DC98A',
          500: '#1D9E75',
          600: '#178A63',
          700: '#126E50',
          800: '#0D523C',
          900: '#083628'
        },
        coral: {
          50: '#FFF1F0',
          100: '#FFE0DE',
          300: '#F0A09A',
          500: '#E86A6A',
          600: '#D44545',
          700: '#B83030'
        },
        highlight: {
          50: '#FFF8EB',
          100: '#FFEFC7',
          300: '#F5CC6A',
          500: '#F0A44B',
          600: '#D8872E',
          700: '#B06B1A'
        },
        emergency: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
          800: '#991B1B',
          900: '#7F1D1D'
        }
      },
      keyframes: {
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' }
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' }
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        'scale-up': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' }
        },
        'wave': {
          '0%': { transform: 'rotate(0deg)' },
          '10%': { transform: 'rotate(14deg)' },
          '20%': { transform: 'rotate(-8deg)' },
          '30%': { transform: 'rotate(14deg)' },
          '40%': { transform: 'rotate(-4deg)' },
          '50%': { transform: 'rotate(10deg)' },
          '60%, 100%': { transform: 'rotate(0deg)' }
        },
        'progress-ring': {
          '0%': { 'stroke-dashoffset': '283' },
          '100%': { 'stroke-dashoffset': '0' }
        }
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'spin-slow': 'spin-slow 3s linear infinite',
        'fade-in': 'fade-in 300ms ease-out forwards',
        'scale-up': 'scale-up 350ms ease-out forwards',
        'wave': 'wave 2.5s ease-in-out 1',
        'progress-ring': 'progress-ring 1s ease-out forwards'
      }
    },
  },
  plugins: [],
}
