/** Top-level sections of the site, as listed in the sidebar. */
export type Section = "apps" | "design" | "contact";

export const navItems: { section: Section; label: string; href: string }[] = [
  { section: "apps", label: "code/apps", href: "/" },
  { section: "design", label: "design/visuals", href: "/design" },
  { section: "contact", label: "contact/me", href: "/contact" },
];
