// @ts-check
import { defineConfig, envField } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import sitemap from "@astrojs/sitemap";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: "https://slpdev.com",

  // Every page is pre-rendered to static HTML at build time.
  // Only routes that opt out with `export const prerender = false`
  // (the contact form endpoint) run on Cloudflare Workers.
  output: "static",

  adapter: cloudflare({
    // Images are resized by Sanity's image CDN, so Astro doesn't need to process them.
    imageService: "passthrough",
  }),

  // No sessions needed (and no KV namespace to provision).
  session: false,

  trailingSlash: "never",

  // Keep the old Adobe Portfolio URLs working.
  redirects: {
    "/dev": "/",
    "/work": "/design",
  },

  // Typed, validated environment variables. Read them with
  // `import { NAME } from "astro:env/server"`.
  env: {
    schema: {
      // Sanity (read at build time). Without a project ID the site
      // falls back to the local fixtures in src/lib/content/fixtures.ts.
      SANITY_PROJECT_ID: envField.string({ context: "server", access: "public", optional: true }),
      SANITY_DATASET: envField.string({ context: "server", access: "public", default: "production" }),

      // Contact form (read at request time on Cloudflare).
      RESEND_API_KEY: envField.string({ context: "server", access: "secret", optional: true }),
      CONTACT_TO_EMAIL: envField.string({ context: "server", access: "secret", optional: true }),
      CONTACT_FROM_EMAIL: envField.string({
        context: "server",
        access: "public",
        default: "slpdev.com <contact@slpdev.com>",
      }),
    },
  },

  integrations: [sitemap()],
});