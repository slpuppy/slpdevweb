/**
 * Raw shapes returned by the GROQ queries in ./queries.ts.
 * Fields are optional because editors can leave them empty in the Studio.
 */

export interface RawAsset {
  url: string;
  metadata?: { dimensions?: { width: number; height: number } };
}

export interface RawImage {
  alt?: string;
  asset?: RawAsset;
}

export interface RawSettings {
  name?: string;
  role?: string;
  bio?: string;
  email?: string;
  description?: string;
}

export interface RawProjectSummary {
  title?: string;
  slug?: string;
  kind?: "app" | "design";
  cover?: RawImage;
}

export interface RawMediaItem {
  _type: "image" | "file";
  alt?: string;
  asset?: RawAsset;
  poster?: RawImage;
}

export interface RawProject extends RawProjectSummary {
  description?: string;
  links?: { label?: string; url?: string }[];
  tags?: string[];
  galleryLayout?: "phones" | "full";
  media?: RawMediaItem[];
}
