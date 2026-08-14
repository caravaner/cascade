import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#16181d',
          muted: '#5b6270',
          faint: '#8b93a1',
        },
        surface: {
          DEFAULT: '#ffffff',
          sunken: '#f6f7f9',
          border: '#e2e5ea',
        },
        risk: {
          low: '#2f7d55',
          medium: '#a86a12',
          high: '#c1502e',
          critical: '#a11f3a',
        },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Helvetica', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
