import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: { assetsInlineLimit: 0 },
  server: {
    fs: {
      strict: true,
      deny: ["**/*.mp3", "**/*.zip", "**/.env*", "**/.git/**", "**/.local/**"],
    },
  },
});
