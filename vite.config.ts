// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { loadEnv, type Plugin } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

function loadServerSecretsInDev(): Plugin {
  return {
    name: "zakatalk:server-dev-env",
    apply: "serve",
    configResolved(config) {
      const loaded = loadEnv(config.mode, process.cwd(), "");
      for (const key of ["OPENROUTER_API_KEY", "OPENROUTER_MODEL", "LOVABLE_API_KEY"]) {
        if (!process.env[key] && loaded[key]) {
          process.env[key] = loaded[key];
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [loadServerSecretsInDev()],
  nitro: {
    preset: "vercel",
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
