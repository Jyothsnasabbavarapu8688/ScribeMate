/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0F766E',
          hover: '#115E59',
          light: '#CCFBF1',
          50: '#F0FDFA',
        },
        secondary: {
          DEFAULT: '#1D4ED8',
          hover: '#1E40AF',
          light: '#DBEAFE',
          50: '#EFF6FF',
        },
        surface: {
          bg: '#FAF9F6',
          cream: '#F5F3EE',
          card: '#FFFFFF',
          border: '#E5E7EB',
        },
        ink: {
          main: '#0F172A',
          secondary: '#475569',
          muted: '#64748B',
        },
        semantic: {
          success: '#15803D',
          successBg: '#DCFCE7',
          warning: '#B45309',
          warningBg: '#FEF3C7',
          error: '#B91C1C',
          errorBg: '#FEE2E2',
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Inter"',
          '"Noto Sans Telugu"',
          '"Noto Sans Devanagari"',
          'system-ui',
          'sans-serif',
        ],
        telugu: ['"Noto Sans Telugu"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(15, 23, 42, 0.05), 0 1px 4px -1px rgba(15, 23, 42, 0.03)',
        card: '0 8px 28px -6px rgba(15, 118, 110, 0.08), 0 2px 8px -2px rgba(15, 23, 42, 0.04)',
      },
    },
  },
  plugins: [],
};
