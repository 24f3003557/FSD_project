/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1d2925",
        muted: "#6d7974",
        paper: "#f7f8f6",
        forest: "#1e6248",
        lime: "#d8f36a",
        line: "#e5e9e5"
      },
      boxShadow: {
        soft: "0 16px 48px rgba(29, 41, 37, .08)"
      }
    }
  },
  plugins: []
};
