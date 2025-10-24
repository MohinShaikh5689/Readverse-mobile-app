/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}", // Adjust this path if your components are in a different directory
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
};