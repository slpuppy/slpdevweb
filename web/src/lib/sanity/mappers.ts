import type {
  ImageMedia,
  Link,
  Media,
  Project,
  ProjectSummary,
  SiteSettings,
} from "@/lib/content/types";
import type { RawImage, RawMediaItem, RawProject, RawProjectSummary, RawSettings } from "./types";

/** Widths offered to the browser in `srcset`. Sanity's image CDN resizes on request. */
const IMAGE_WIDTHS = [400, 800, 1200, 1600, 2400];

/** Builds a Sanity image CDN URL. Docs: https://www.sanity.io/docs/image-urls */
function imageUrl(base: string, width?: number): string {
  const params = new URLSearchParams({ auto: "format", q: "85" });
  if (width) params.set("w", String(width));
  return `${base}?${params}`;
}

/** Splits multi-line text from the Studio into paragraphs. */
export function toParagraphs(text: string | undefined): string[] {
  return (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function toImage(raw: RawImage | undefined, fallbackAlt = ""): ImageMedia | null {
  const asset = raw?.asset;
  if (!asset?.url) return null;

  const { width = 1, height = 1 } = asset.metadata?.dimensions ?? {};
  const widths = IMAGE_WIDTHS.filter((w) => w < width).concat(width);

  return {
    type: "image",
    src: imageUrl(asset.url, Math.min(width, 1600)),
    srcset: widths.map((w) => `${imageUrl(asset.url, w)} ${w}w`).join(", "),
    alt: raw?.alt ?? fallbackAlt,
    width,
    height,
  };
}

function toMedia(raw: RawMediaItem, projectTitle: string): Media | null {
  if (raw._type === "file") {
    if (!raw.asset?.url) return null;
    return {
      type: "video",
      src: raw.asset.url,
      poster: toImage(raw.poster)?.src,
      alt: raw.alt ?? `${projectTitle} video`,
    };
  }
  return toImage(raw, projectTitle);
}

function toLinks(raw: RawProject["links"]): Link[] {
  return (raw ?? []).flatMap((link) =>
    link.label && link.url ? [{ label: link.label, url: link.url }] : [],
  );
}

export function toSummary(raw: RawProjectSummary): ProjectSummary | null {
  if (!raw.slug || !raw.title || !raw.kind) return null;
  return {
    slug: raw.slug,
    title: raw.title,
    kind: raw.kind,
    cover: toImage(raw.cover, raw.title),
  };
}

export function toProject(raw: RawProject): Project | null {
  const summary = toSummary(raw);
  if (!summary) return null;
  return {
    ...summary,
    description: toParagraphs(raw.description),
    links: toLinks(raw.links),
    tags: raw.tags ?? [],
    galleryLayout: raw.galleryLayout ?? (summary.kind === "app" ? "phones" : "full"),
    media: (raw.media ?? []).flatMap((m) => toMedia(m, summary.title) ?? []),
  };
}

export function toSettings(raw: RawSettings | null, fallback: SiteSettings): SiteSettings {
  return {
    name: raw?.name ?? fallback.name,
    role: raw?.role ?? fallback.role,
    bio: raw?.bio ? toParagraphs(raw.bio) : fallback.bio,
    email: raw?.email ?? fallback.email,
    description: raw?.description ?? fallback.description,
  };
}
