/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#0F172A",
          accent: "#F59E0B",
          success: "#10B981",
          danger: "#EF4444",
        },
      },
    },
  },
  plugins: [],
}
