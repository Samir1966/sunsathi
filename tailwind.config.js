/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'solar-orange': '#F97316',
        'eco-green': '#22C55E',
      }
    },
  },
  plugins: [],
}
