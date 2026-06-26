/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],

  theme: {
    extend: {
      // ── Brand Colors ──────────────────────────────────────────
      colors: {
        brand: {
          50 : '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a', // primary
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        // Status colors (consistent across app)
        status: {
          submitted   : '#6366f1', // indigo
          under_review: '#f59e0b', // amber
          in_progress : '#3b82f6', // blue
          resolved    : '#22c55e', // green
          closed      : '#6b7280', // gray
          rejected    : '#ef4444', // red
        },
        // Priority colors
        priority: {
          low     : '#6b7280',
          medium  : '#3b82f6',
          high    : '#f59e0b',
          critical: '#ef4444',
        },
      },

      // ── Typography ────────────────────────────────────────────
      fontFamily: {
        sans : ['Inter', 'system-ui', 'sans-serif'],
        mono : ['JetBrains Mono', 'Fira Code', 'monospace'],
        hindi: ['Noto Sans Devanagari', 'sans-serif'], // Hindi support
      },

      // ── Spacing / Sizing ──────────────────────────────────────
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },

      // ── Border Radius ─────────────────────────────────────────
      borderRadius: {
        'xl2': '1rem',
        'xl3': '1.5rem',
      },

      // ── Shadows ───────────────────────────────────────────────
      boxShadow: {
        'card'  : '0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px -1px rgba(0,0,0,0.1)',
        'card-hover': '0 4px 6px -1px rgba(0,0,0,0.15), 0 2px 4px -2px rgba(0,0,0,0.1)',
        'modal' : '0 20px 60px -10px rgba(0,0,0,0.4)',
      },

      // ── Animation ─────────────────────────────────────────────
      animation: {
        'fade-in'     : 'fadeIn 0.2s ease-out',
        'slide-up'    : 'slideUp 0.3s ease-out',
        'slide-down'  : 'slideDown 0.2s ease-out',
        'pulse-dot'   : 'pulseDot 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow'   : 'spin 2s linear infinite',
      },
      keyframes: {
        fadeIn  : { '0%': { opacity: '0' },           '100%': { opacity: '1' } },
        slideUp : { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        slideDown: { '0%': { opacity: '0', transform: 'translateY(-8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        pulseDot: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.4' } },
      },

      // ── Screen breakpoints ────────────────────────────────────
      screens: {
        'xs': '375px',   // small mobile
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      },
    },
  },

  plugins: [],
};
