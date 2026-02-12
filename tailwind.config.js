/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Couleurs principales de l'application
        primary: "#1B4332",
        "primary-light": "#2D6A4F",
        "primary-dark": "#081C15",
        gold: "#D4A843",
        "gold-light": "#E5C97B",
        "gold-dark": "#B8922E",
      },
    },
  },
  plugins: [],
};
