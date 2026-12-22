import type { ContentRepository, Project, ProjectKind, ProjectSummary } from "@/lib/content/types";
import { fixtureSettings } from "@/lib/content/fixtures";
import { getSanityClient } from "./client";
import { toProject, toSettings, toSummary } from "./mappers";
import { allProjectsQuery, projectsByKindQuery, settingsQuery } from "./queries";
import type { RawProject, RawProjectSummary, RawSettings } from "./types";

/** Reads published content from Sanity. Used whenever SANITY_PROJECT_ID is set. */
export const sanityRepository: ContentRepository = {
  async getSettings() {
    const raw = await getSanityClient().fetch<RawSettings | null>(settingsQuery);
    return toSettings(raw, fixtureSettings);
  },

  async getProjects(kind: ProjectKind) {
    const raw = await getSanityClient().fetch<RawProjectSummary[]>(projectsByKindQuery, { kind });
    return raw.map(toSummary).filter((p): p is ProjectSummary => p !== null);
  },

  async getAllProjects() {
    const raw = await getSanityClient().fetch<RawProject[]>(allProjectsQuery);
    return raw.map(toProject).filter((p): p is Project => p !== null);
  },
};
