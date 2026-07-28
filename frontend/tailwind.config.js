/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0A1628',
          900: '#0F2138',
          800: '#16304F',
        },
        cream: '#F6F5F1',
        teal: {
          500: '#0E8F7A',
          600: '#0B7364',
        },
        amber: '#C98A3E',
        rose: '#C1553F',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
