/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'crt-bg': '#0a0a1a',
        'crt-green': '#00ff41',
        'crt-yellow': '#ffff00',
        'crt-dim': '#444444',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        mono: ['"Courier New"', 'monospace'],
      },
    },
  },
  plugins: [],
}
