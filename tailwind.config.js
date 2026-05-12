/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        noir: '#000000',
        paper: '#FFFFFF',
        onyx: '#121212',
        'deep-space-navy': '#05070A',
        'electric-violet': '#8B5CF6',
        'equity-orange': '#F97316',
        'gold-ownership': '#D4AF37',
        bone: '#F9F9F9',
        'steel-grey': '#71717A',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'sans-serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
      },
      spacing: {
        micro: '4px',
        base: '8px',
        section: '64px',
        gutter: '16px',
        edge: '32px',
      },
      transitionTimingFunction: {
        luxury: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
}
