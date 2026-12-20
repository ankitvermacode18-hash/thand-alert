/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans Devanagari', 'Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Manrope', 'Noto Sans Devanagari', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f4f7fb',
          100: '#e8eef6',
          200: '#ccd9ea',
          300: '#9fb5d3',
          400: '#6b8bb5',
          500: '#486b98',
          600: '#365379',
          700: '#2c4363',
          800: '#1d2f47',
          900: '#0f2036',
          950: '#091626',
        },
        ice: {
          50: '#effafd',
          100: '#d8f3fa',
          200: '#b6e8f5',
          300: '#82d8ee',
          400: '#47bfe0',
          500: '#22a3c8',
          600: '#1983a7',
          700: '#196a88',
          800: '#1b586f',
          900: '#1b4a5e',
        },
        ember: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(9,22,38,0.04), 0 10px 28px -16px rgba(9,22,38,0.16)',
        card: '0 1px 3px rgba(9,22,38,0.06), 0 18px 44px -22px rgba(9,22,38,0.28)',
        lift: '0 2px 6px rgba(9,22,38,0.08), 0 28px 64px -26px rgba(9,22,38,0.38)',
      },
      keyframes: {
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.65' },
          '100%': { transform: 'scale(2.4)', opacity: '0' },
        },
      },
      animation: {
        'float-slow': 'float-slow 6s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.2s cubic-bezier(0.2, 0.6, 0.4, 1) infinite',
      },
    },
  },
  plugins: [],
};
