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

/** The next project of the same kind, wrapping around to the first. */
export function nextProject(projects: Project[], current: Project): ProjectSummary | undefined {
  const siblings = projects.filter((p) => p.kind === current.kind);
  if (siblings.length < 2) return undefined;
  const index = siblings.findIndex((p) => p.slug === current.slug);
  return siblings[(index + 1) % siblings.length];
}
