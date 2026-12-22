import { createClient, type SanityClient } from "@sanity/client";
import { SANITY_DATASET, SANITY_PROJECT_ID } from "astro:env/server";

/** Pinned API version, so queries keep returning the same shape. */
const API_VERSION = "2026-12-01";

/** Whether a Sanity project is configured for this build. */
export const isSanityConfigured = Boolean(SANITY_PROJECT_ID);

let client: SanityClient | undefined;

/**
 * Read-only client for the public dataset.
 * Pages are pre-rendered, so content is fetched once per build:
 * `useCdn: false` makes sure every build sees the latest published content.
 */
export function getSanityClient(): SanityClient {
  if (!SANITY_PROJECT_ID) {
    throw new Error("SANITY_PROJECT_ID is not set. See web/.env.example.");
  }
  client ??= createClient({
    projectId: SANITY_PROJECT_ID,
    dataset: SANITY_DATASET,
    apiVersion: API_VERSION,
    useCdn: false,
    perspective: "published",
  });
  return client;
}
