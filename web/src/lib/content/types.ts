/**
 * Domain models used by pages and components.
 *
 * These are deliberately independent of Sanity: the Sanity layer
 * (src/lib/sanity) maps its raw query results into these shapes, the same
 * way you would map DTOs into models in an iOS app.
 */

/** Which grid a project belongs to: code/apps or design/visuals. */
export type ProjectKind = "app" | "design";

/** How a project's media is laid out on its page. */
export type GalleryLayout =
  /** Equal columns of tall portrait media, e.g. iPhone screenshots. */
  | "phones"
  /** One item per row at full width, e.g. landscape images and long design boards. */
  | "full";

export interface ImageMedia {
  type: "image";
  src: string;
  /** Responsive `srcset` attribute value, when the source supports resizing. */
  srcset?: string;
  alt: string;
  width: number;
  height: number;
}

export interface VideoMedia {
  type: "video";
  src: string;
  poster?: string;
  alt: string;
}

export type Media = ImageMedia | VideoMedia;

export interface Link {
  label: string;
  url: string;
}

/** What a grid card needs. */
export interface ProjectSummary {
  slug: string;
  title: string;
  kind: ProjectKind;
  cover: ImageMedia | null;
}

/** Everything a project page needs. */
export interface Project extends ProjectSummary {
  /** Body text, one string per paragraph. */
  description: string[];
  links: Link[];
  tags: string[];
  galleryLayout: GalleryLayout;
  media: Media[];
}

export interface SiteSettings {
  name: string;
  role: string;
  /** Contact page bio, one string per paragraph. */
  bio: string[];
  email: string;
  /** Default meta description for search engines and link previews. */
  description: string;
}

/** The single entry point pages use to read content. */
export interface ContentRepository {
  getSettings(): Promise<SiteSettings>;
  getProjects(kind: ProjectKind): Promise<ProjectSummary[]>;
  getAllProjects(): Promise<Project[]>;
}
