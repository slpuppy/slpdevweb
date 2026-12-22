import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./schemaTypes";
import { SETTINGS_ID, structure } from "./structure";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID ?? "";
const dataset = process.env.SANITY_STUDIO_DATASET ?? "production";

export default defineConfig({
  name: "default",
  title: "slpdev.com",
  projectId,
  dataset,

  plugins: [
    structureTool({ structure }),
    // GROQ playground, handy for trying the queries in web/src/lib/sanity/queries.ts.
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
    templates: (templates) => [
      // Site settings is a singleton: it can't be created from the "+" menu.
      ...templates.filter((template) => template.schemaType !== "siteSettings"),
      {
        id: "project-app",
        title: "App",
        schemaType: "project",
        value: { kind: "app", galleryLayout: "phones" },
      },
      {
        id: "project-design",
        title: "Design",
        schemaType: "project",
        value: { kind: "design", galleryLayout: "full" },
      },
    ],
  },

  document: {
    // The settings document can be edited and published, but never duplicated or deleted.
    actions: (actions, { schemaType, documentId }) =>
      schemaType === "siteSettings" || documentId === SETTINGS_ID
        ? actions.filter(({ action }) => action === "publish" || action === "discardChanges" || action === "restore")
        : actions,
  },
});
