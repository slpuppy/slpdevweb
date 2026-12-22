import { defineArrayMember, defineField, defineType } from "sanity";

/** Alt text field shared by every image and video. */
const altField = defineField({
  name: "alt",
  title: "Alternative text",
  type: "string",
  description: "Describes the image for screen readers and search engines.",
});

/**
 * A project shown in one of the two grids (code/apps or design/visuals),
 * with its own page at /<slug>.
 */
export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      type: "slug",
      description: "The page address: slpdev.com/<slug>.",
      options: { source: "title", maxLength: 64 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "kind",
      title: "Grid",
      type: "string",
      options: {
        list: [
          { title: "code/apps", value: "app" },
          { title: "design/visuals", value: "design" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "app",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "order",
      type: "number",
      description: "Position in the grid. Lower numbers come first.",
      initialValue: 100,
    }),
    defineField({
      name: "cover",
      title: "Grid image",
      type: "image",
      description: "Square image for the grid: the app icon, or the design cover.",
      options: { hotspot: true },
      fields: [altField],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 8,
      description: "Leave a blank line between paragraphs. The first paragraph is shown larger.",
    }),
    defineField({
      name: "links",
      type: "array",
      description: "App Store, GitHub, a Medium post…",
      of: [
        defineArrayMember({
          type: "object",
          name: "link",
          fields: [
            defineField({ name: "label", type: "string", validation: (rule) => rule.required() }),
            defineField({
              name: "url",
              title: "URL",
              type: "url",
              validation: (rule) => rule.required().uri({ scheme: ["http", "https", "mailto"] }),
            }),
          ],
          preview: { select: { title: "label", subtitle: "url" } },
        }),
      ],
    }),
    defineField({
      name: "tags",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
      description: "Shown as #hashtags. Type without the #.",
    }),
    defineField({
      name: "galleryLayout",
      title: "Gallery layout",
      type: "string",
      options: {
        list: [
          { title: "Phones — equal columns of portrait screenshots", value: "phones" },
          { title: "Full width — one image or video per row", value: "full" },
        ],
        layout: "radio",
      },
      initialValue: "phones",
    }),
    defineField({
      name: "media",
      title: "Images and videos",
      type: "array",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [altField],
        }),
        defineArrayMember({
          type: "file",
          title: "Video",
          options: { accept: "video/mp4,video/webm" },
          fields: [
            altField,
            defineField({
              name: "poster",
              type: "image",
              description: "Optional still shown before the video plays.",
            }),
          ],
        }),
      ],
    }),
  ],
  orderings: [
    {
      title: "Grid order",
      name: "gridOrder",
      by: [
        { field: "kind", direction: "asc" },
        { field: "order", direction: "asc" },
      ],
    },
  ],
  preview: {
    select: { title: "title", kind: "kind", media: "cover" },
    prepare: ({ title, kind, media }) => ({
      title,
      subtitle: kind === "design" ? "design/visuals" : "code/apps",
      media,
    }),
  },
});
