import { defineField, defineType } from "sanity";

/** Site-wide content. There is exactly one of these documents (see structure.ts). */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "role",
      type: "string",
      description: "Shown under your name on contact/me.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "bio",
      type: "text",
      rows: 6,
      description: "Shown on contact/me. Leave a blank line between paragraphs.",
    }),
    defineField({
      name: "email",
      type: "string",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "description",
      title: "Search description",
      type: "text",
      rows: 3,
      description: "Shown by Google and in link previews. Around 150 characters.",
      validation: (rule) => rule.max(200),
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
