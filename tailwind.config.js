/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["DM Sans", "Inter", "system-ui", "sans-serif"],
        heading: ["Syne", "sans-serif"],
      },
      colors: {
        brand: {
          primary:        "#8B5CF6",
          secondary:      "#A78BFA",
          bg:             "#F5F3FF",
          "text-primary": "#1E0533",
          "text-secondary":"#5B21B6",
          success:        "#10B981",
          error:          "#EF4444",
        },
        violet: {
          100: "#EDE9FE",
          200: "#DDD6FE",
          300: "#C4B5FD",
          400: "#A78BFA",
          500: "#8B5CF6",
          700: "#5B21B6",
          900: "#1E0533",
        },
      },
      boxShadow: {
        violet: "0 10px 25px -8px rgba(139, 92, 246, 0.35)",
        glow:   "0 0 24px rgba(139, 92, 246, 0.25)",
      },
    },
  },
  plugins: [],
};
