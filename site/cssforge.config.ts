import { defineConfig } from "@hebilicious/cssforge";

export default defineConfig({
  colors: {
    palette: {
      value: {
        ink: {
          value: {
            900: { hex: "#090909" },
            800: { hex: "#131313" },
            700: { hex: "#32302f" },
            400: { hex: "#a59f99" },
            200: { hex: "#d0cbc4" },
            100: { hex: "#f5f0e8" },
          },
        },
        blood: {
          value: {
            500: { hex: "#dc1f3a" },
            400: { hex: "#e8324c" },
            300: { hex: "#ff566b" },
            200: { hex: "#ff9992" },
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
