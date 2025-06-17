/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        pthin: ["Poppins-Thin", "sans-serif"],
        pextralight: ["Poppins-ExtraLight", "sans-serif"],
        plight: ["Poppins-Light", "sans-serif"],
        pregular: ["Poppins-Regular", "sans-serif"],
        pmedium: ["Poppins-Medium", "sans-serif"],
        psemibold: ["Poppins-SemiBold", "sans-serif"],
        pbold: ["Poppins-Bold", "sans-serif"],
        pextrabold: ["Poppins-ExtraBold", "sans-serif"],
        pblack: ["Poppins-Black", "sans-serif"],
      },
      colors: {
        background: "#f9fafb",
        primary: "#111827",
        secondary: "#4b5563",
        tertiary: "#e5e7eb",
        accent: "#fbc30c",
        textPrimary: "#1f2937",
        textSecondary: "#4b5563",
        textLight: "#9ca3af",
        cardBg: "#ffffff",
        cardBorder: "#e5e7eb",
        buttonPrimary: "#111827",
        buttonText: "#ffffff",
        inputBg: "#f3f4f6",
        searchBar: "#E5E7EB",
      },
    },
  },
  plugins: [],
}
