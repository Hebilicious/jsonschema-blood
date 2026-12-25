import { defineConfig } from "@hebilicious/cssforge";

export default defineConfig({
  colors: {
    palette: {
      value: {
        ink: {
          value: {
            900: { hex: "#0a0a0a" },
            800: { hex: "#111111" },
            700: { hex: "#2a2826" },
            400: { hex: "#8a8a8a" },
            200: { hex: "#e4e4e4" },
            100: { hex: "#f2f2f2" },
          },
        },
        blood: {
          value: {
            500: { hex: "#dc1f3a" },
            400: { hex: "#f23652" },
            300: { hex: "#ff4258" },
            200: { hex: "#c0182f" },
          },
        },
      },
    },
  },
  spacing: {
    custom: {
      gap: { value: { xs: "0.5rem", s: "1rem", m: "1.5rem", l: "2rem", xl: "3rem" } },
    },
  },
  typography: {
    fluid: {
      text: {
        value: {
          minWidth: 390, maxWidth: 1440,
          minFontSize: 15, maxFontSize: 16,
          minTypeScale: 1.2, maxTypeScale: 1.25,
          positiveSteps: 2, negativeSteps: 1,
        },
        settings: { minLegibleSize: 12 },
      },
    },
  },
});
