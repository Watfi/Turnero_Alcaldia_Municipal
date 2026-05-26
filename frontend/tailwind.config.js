/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        // Verde institucional principal (kiosco La Virginia)
        primary: {
          50:  '#f0f7f3',
          100: '#dcede4',
          200: '#bbd9c8',
          300: '#8fbea4',
          400: '#5f9e7d',
          500: '#4a7c59',   // ← color principal
          600: '#3a6448',
          700: '#2e5039',
          800: '#27422f',
          900: '#203728',
        },
        // Secretarías
        hacienda:    { DEFAULT: '#1a6b3a', light: '#2d8a52', dark: '#145430' },
        salud:       { DEFAULT: '#0077b6', light: '#0096d6', dark: '#005a8e' },
        deporte:     { DEFAULT: '#e07b24', light: '#f09030', dark: '#c96510' },
        gobierno:    { DEFAULT: '#1a237e', light: '#3949ab', dark: '#0d1257' },
        turismo:     { DEFAULT: '#00796b', light: '#00897b', dark: '#00695c' },
        institucional: { DEFAULT: '#5c6bc0', light: '#7986cb', dark: '#3949ab' },
        pqrs:        { DEFAULT: '#c62828', light: '#ef5350', dark: '#b71c1c' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in':   'fadeIn 0.4s ease-out',
        'slide-up':  'slideUp 0.35s ease-out',
        'bounce-gentle': 'bounceGentle 1.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:  { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(24px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        bounceGentle: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
      },
    },
  },
  plugins: [],
};
