import { isSanityConfigured } from "@/lib/sanity/client";
import { sanityRepository } from "@/lib/sanity/repository";
import { fixtureRepository } from "./fixtures";
import type { ContentRepository, Project, ProjectSummary } from "./types";

export type * from "./types";

/** Where pages read content from: Sanity when configured, local fixtures otherwise. */
export const content: ContentRepository = isSanityConfigured ? sanityRepository : fixtureRepository;

if (!isSanityConfigured) {
  console.warn("[content] SANITY_PROJECT_ID is not set — using local fixtures.");
}

/**
 * Other projects of the same kind, starting right after the current one
 * and wrapping around, so every page suggests a different set.
 */
export function otherProjects(projects: Project[], current: Project, count = 4): ProjectSummary[] {
  const siblings = projects.filter((p) => p.kind === current.kind);
  const index = siblings.findIndex((p) => p.slug === current.slug);
  const after = [...siblings.slice(index + 1), ...siblings.slice(0, index)];
  return after.slice(0, count);
}
