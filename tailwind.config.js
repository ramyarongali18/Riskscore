/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f2f6fb',
          100: '#e2ecf7',
          200: '#c1d8ef',
          300: '#8fb8de',
          400: '#5b93c9',
          500: '#3773b3',
          600: '#2b5c99',
          700: '#244a7c',
          800: '#1f3e66',
          900: '#16283f',
          950: '#0d1a2b',
        },
        teal: {
          50: '#effaf9',
          100: '#d7f2f0',
          200: '#b0e5e2',
          300: '#7ad1cd',
          400: '#47b5b1',
          500: '#2c9a97',
          600: '#227c7b',
          700: '#1e6464',
          800: '#1c5151',
          900: '#1a4444',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(13, 26, 43, 0.04), 0 4px 16px rgba(13, 26, 43, 0.06)',
        'card-hover': '0 2px 4px rgba(13, 26, 43, 0.06), 0 10px 28px rgba(13, 26, 43, 0.1)',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'typing-dot': {
          '0%, 60%, 100%': { transform: 'translateY(0)', opacity: '0.4' },
          '30%': { transform: 'translateY(-4px)', opacity: '1' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.4s ease-out both',
        'fade-in': 'fade-in 0.3s ease-out both',
        'scale-in': 'scale-in 0.2s ease-out both',
        'typing-dot': 'typing-dot 1.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
