import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "@astrojs/cloudflare/entrypoints/server" with { type: "cf-worker" };

// Cloudflare Worker that serves the site.
// Static pages are served as assets; only on-demand routes run the Worker.
export default defineConfig({
  worker: {
    name: "slpdev",
    // Update to the day you first deploy.
    compatibilityDate: "2026-12-17",
    compatibilityFlags: ["global_fetch_strictly_public"],
    entrypoint,
    env: {
      ASSETS: bindings.assets(),
    },
    assets: {
      notFoundHandling: "404-page",
    },
    // Uncomment once the domain is on your Cloudflare account (see docs/LAUNCH.md, step 6).
    // domains: ["slpdev.com", "www.slpdev.com"],
    observability: {
      enabled: true,
    },
  },
});
