import type { StructureResolver } from "sanity/structure";

/** ID of the one and only site settings document. */
export const SETTINGS_ID = "siteSettings";

/**
 * The Studio sidebar: settings first, then one list per grid, in grid order.
 * Mirrors the site's navigation.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("slpdev.com")
    .items([
      S.listItem()
        .title("Site settings")
        .id(SETTINGS_ID)
        .child(S.document().schemaType("siteSettings").documentId(SETTINGS_ID)),
      S.divider(),
      S.listItem()
        .title("code/apps")
        .child(
          S.documentList()
            .title("code/apps")
            .schemaType("project")
            .filter('_type == "project" && kind == "app"')
            .defaultOrdering([{ field: "order", direction: "asc" }])
            .initialValueTemplates([S.initialValueTemplateItem("project-app")]),
        ),
      S.listItem()
        .title("design/visuals")
        .child(
          S.documentList()
            .title("design/visuals")
            .schemaType("project")
            .filter('_type == "project" && kind == "design"')
            .defaultOrdering([{ field: "order", direction: "asc" }])
            .initialValueTemplates([S.initialValueTemplateItem("project-design")]),
        ),
    ]);
