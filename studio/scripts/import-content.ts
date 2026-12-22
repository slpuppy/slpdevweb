/**
 * One-time import of the old Adobe Portfolio content into Sanity.
 *
 * Reads seed/content.json and uploads every image and video it references,
 * then creates (or replaces) the documents. Safe to run again: documents use
 * fixed IDs, and Sanity skips assets it already has.
 *
 * Run from the studio folder, after `npx sanity login`:
 *   npm run import
 *
 * File paths in the seed are relative to the repository root, where the
 * `images/` and `videos/` folders live (they are not committed to git).
 */
import { createReadStream, existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { getCliClient } from "sanity/cli";
import { SETTINGS_ID } from "../structure";

interface SeedProject {
  slug: string;
  title: string;
  kind: "app" | "design";
  order: number;
  cover: string;
  description: string;
  links: { label: string; url: string }[];
  tags: string[];
  galleryLayout: "phones" | "full";
  media: string[];
}

interface Seed {
  settings: { name: string; role: string; bio: string; email: string; description: string };
  projects: SeedProject[];
}

const client = getCliClient({ apiVersion: "2026-12-01" });
const repoRoot = resolve(process.cwd(), "..");
const isVideo = (path: string) => /\.(mp4|webm|mov)$/i.test(path);

/** Short random key, required by Sanity on array items. */
const key = () => Math.random().toString(36).slice(2, 12);

async function upload(relativePath: string) {
  const path = resolve(repoRoot, relativePath);
  if (!existsSync(path)) throw new Error(`Missing file: ${path}`);
  const type = isVideo(path) ? "file" : "image";
  const asset = await client.assets.upload(type, createReadStream(path), { filename: basename(path) });
  return { type, ref: { _type: "reference" as const, _ref: asset._id } };
}

async function importProject(project: SeedProject) {
  const cover = await upload(project.cover);

  const media = [];
  for (const file of project.media) {
    const { type, ref } = await upload(file);
    media.push({ _key: key(), _type: type, asset: ref, alt: `${project.title}` });
  }

  await client.createOrReplace({
    _id: `project-${project.slug}`,
    _type: "project",
    title: project.title,
    slug: { _type: "slug", current: project.slug },
    kind: project.kind,
    order: project.order,
    cover: { _type: "image", asset: cover.ref, alt: `${project.title} icon` },
    description: project.description,
    links: project.links.map((link) => ({ _key: key(), _type: "link", ...link })),
    tags: project.tags,
    galleryLayout: project.galleryLayout,
    media,
  });
}

async function main() {
  const seed: Seed = JSON.parse(await readFile(resolve(process.cwd(), "seed/content.json"), "utf8"));

  await client.createOrReplace({ _id: SETTINGS_ID, _type: "siteSettings", ...seed.settings });
  console.log("✓ Site settings");

  for (const project of seed.projects) {
    await importProject(project);
    console.log(`✓ ${project.kind.padEnd(6)} ${project.title} (${project.media.length} media)`);
  }

  console.log(`\nImported ${seed.projects.length} projects into "${client.config().dataset}".`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
