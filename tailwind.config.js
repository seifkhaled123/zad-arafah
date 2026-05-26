/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0E3D2E',
        secondary: '#1C5C44',
        gold: '#C9A24B',
        cream: '#F6F1E4',
        surface: '#FCF9F0',
        ink: '#1B1B1B',
      },
      fontFamily: {
        ui: ['Tajawal', 'system-ui', 'sans-serif'],
        amiri: ['Amiri', 'serif'],
      },
      boxShadow: {
        soft: '0 2px 12px rgba(14, 61, 46, 0.08)',
        card: '0 4px 18px rgba(14, 61, 46, 0.10)',
      },
      animation: {
        'pulse-once': 'pulse-once 200ms ease-out',
        'fade-up': 'fade-up 500ms ease-out both',
        'float': 'float 6s ease-in-out infinite',
        'twinkle': 'twinkle 3s ease-in-out infinite',
      },
      keyframes: {
        'pulse-once': {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0) rotate(-6deg)' },
          '50%': { transform: 'translateY(-12px) rotate(-2deg)' },
        },
        'twinkle': {
          '0%, 100%': { opacity: '0.3' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
