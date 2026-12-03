/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/app/**/*.{js,jsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f7ff",
          100: "#e0effe",
          200: "#bae0fd",
          300: "#7cc5fb",
          400: "#36a6f6",
          500: "#0c8ce9",
          600: "#2563eb", // Identity Blue
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
          950: "#172554",
        },
        kasku: {
          blue: "#2563eb",
          "blue-dark": "#1d4ed8",
          green: "#10b981",
          red: "#ef4444",
          amber: "#f59e0b",
          bg: "#f8fafc",
          darkBg: "#0b0f19",
          cardDark: "#111827",
        },
      },
      fontFamily: {
        sans: ["var(--font-poppins)", "Poppins", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 10px rgba(0, 0, 0, 0.04)",
        card: "0 8px 30px rgba(0, 0, 0, 0.06)",
        hover: "0 14px 40px rgba(37, 99, 235, 0.12)",
        kiosk: "0 20px 50px -10px rgba(37, 99, 235, 0.25)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
    },
  },
  plugins: [],
};
