import type { ContentRepository, Project, ProjectKind, SiteSettings } from "./types";

/**
 * Placeholder content, used when no Sanity project is configured.
 * Lets the site run and build before the CMS exists.
 * The real content lives in Sanity (seeded from studio/seed/content.json).
 */

export const fixtureSettings: SiteSettings = {
  name: "Gabriel Puppi",
  role: "iOS Engineer & UX/UI Designer",
  bio: [
    "I build native iOS apps with Swift, SwiftUI and UIKit — currently at Havas Canada, before that at Jamble, InEvent and the Apple Developer Academy. I came to code from design, so I care about how an app works and how it feels.",
  ],
  email: "gapuppi@gmail.com",
  description: "Gabriel Puppi — iOS engineer and UX/UI designer. Native apps, built with Swift.",
};

const fixtureProjects: Project[] = [
  {
    slug: "antigram",
    title: "antigram",
    kind: "app",
    cover: null,
    description: [
      "Antigram is an indie short-story puzzle game about how the heavy use of social media apps affects you.",
    ],
    links: [
      { label: "App Store", url: "https://apps.apple.com/br/app/antigram/id1578315140" },
      { label: "GitHub", url: "https://github.com/slpuppy/antigram" },
    ],
    tags: ["ux", "uidesign", "storytelling", "swift", "uiKit", "viewcode"],
    galleryLayout: "phones",
    media: [],
  },
  {
    slug: "the-green-giant",
    title: "GGiant",
    kind: "app",
    cover: null,
    description: [
      "The Green Giant, aka GGiant, is a relaxing and engaging iOS hyper-casual game where you have to grow and balance the tallest tree possible.",
    ],
    links: [{ label: "App Store", url: "https://apps.apple.com/br/app/ggiant/id1607833679" }],
    tags: ["ux", "spriteKit", "gameDesign"],
    galleryLayout: "phones",
    media: [],
  },
  {
    slug: "rotatoys",
    title: "Rotatoys",
    kind: "design",
    cover: null,
    description: [],
    links: [],
    tags: [],
    galleryLayout: "full",
    media: [],
  },
];

export const fixtureRepository: ContentRepository = {
  async getSettings() {
    return fixtureSettings;
  },
  async getProjects(kind: ProjectKind) {
    return fixtureProjects.filter((p) => p.kind === kind);
  },
  async getAllProjects() {
    return fixtureProjects;
  },
};
