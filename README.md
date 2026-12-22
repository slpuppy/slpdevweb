# slpdev.com


| Part | Tech | Where it runs |
| --- | --- | --- |
| Website (`web/`) | [Astro](https://astro.build) + TypeScript, static HTML | Cloudflare Workers |
| CMS (`studio/`) | [Sanity Studio](https://www.sanity.io/docs/studio) | slpdev.sanity.studio |
| Contact form | Astro endpoint + [Resend](https://resend.com) | Cloudflare Workers |
| Deploys | GitHub Actions | on push and on every Sanity publish |

## How it fits together

```
 Sanity Studio ──publish──▶ Sanity Content Lake ──webhook──▶ GitHub Actions
 (edit content)             (content + image CDN)            (build + deploy)
                                     ▲                               │
                                     └──── fetched at build time ────┤
                                                                     ▼
                                                   Cloudflare Workers ──▶ slpdev.com
```

Every page is pre-rendered to static HTML when the site builds, so visitors never wait for the CMS.
Publishing in the Studio triggers a new build, and the site updates about a minute later.

## Project structure

```
web/                          the website
  astro.config.mjs            site config, environment variables, redirects
  cloudflare.config.ts        Cloudflare Worker config (name, custom domains)
  public/                     files served as-is (logo, favicon, robots.txt)
  src/
    pages/                    one file per route
      index.astro             /           code/apps grid
      design.astro            /design     design/visuals grid
      [slug].astro            /antigram…  project pages
      contact.astro           /contact
      api/contact.ts          POST /api/contact (the only server route)
    layouts/BaseLayout.astro  <head>, sidebar and page shell
    components/               UI building blocks (grid, card, gallery, form…)
    lib/
      content/                domain models + the repository pages read from
      sanity/                 Sanity client, GROQ queries, raw types, mappers
      contact/                form validation and email sending
      navigation.ts           sidebar items
    styles/
      tokens.css              design tokens: type scale, spacing, colors, motion
      global.css              base styles

studio/                       the CMS
  schemaTypes/                content model: project, siteSettings
  structure.ts                Studio sidebar
  scripts/import-content.ts   one-time import of the old site's content
  seed/content.json           that content

.github/workflows/deploy.yml  build and deploy
```

**Data flow inside the site** (similar to DTO → model mapping in an iOS app):
`queries.ts` (GROQ) → raw `types.ts` → `mappers.ts` → domain models in `lib/content/types.ts` → pages.
Pages only talk to `content` from `lib/content`, so the CMS could be swapped without touching any page.

## Run it locally

Requires Node 22.23.4 or newer (`nvm use`).

```sh
# Website: http://localhost:4321
cd web
cp .env.example .env       # add SANITY_PROJECT_ID, or leave it empty to use placeholder content
npm install
npm run dev

# CMS: http://localhost:3333
cd studio
cp .env.example .env       # add SANITY_STUDIO_PROJECT_ID
npm install
npm run dev
```

Useful scripts in `web/`: `npm run check` (type-check), `npm run build`, `npm run preview` (runs the build on Cloudflare's runtime locally).

## Making changes

`main` is what's live on slpdev.com. All work happens on `develop` (or a branch made from it).

| Branch | What a push does |
| --- | --- |
| `main` | Deploys to **slpdev.com** (`.github/workflows/deploy.yml`) |
| `develop` | Deploys a **preview** at `develop-slpdev.<subdomain>.workers.dev` (`.github/workflows/preview.yml`) |
| any other branch | Nothing: check it locally with `npm run dev` |

```sh
git switch develop
git pull                    # start from the latest
# …edit, check with `npm run dev` in web/…
git add -A
git commit -m "Describe the change"
git push                    # → preview URL in the Actions run, under "Deploy preview"
```

When the preview looks right, open a pull request from `develop` into `main` on GitHub and merge it.
The merge deploys to slpdev.com.

For something bigger, branch off `develop` (`git switch -c feature/new-grid`) and check it locally.
Merge it into `develop` to get a preview, then `develop` into `main` to go live.
After each merge into `main`, run `git pull origin main` on `develop` to keep them in step.

Content is not branched: previews and production read the same published Sanity content.
Publishing in the Studio always updates slpdev.com directly.

## Going live

Step-by-step setup of Sanity, GitHub, Cloudflare, the contact form and the domain: [docs/LAUNCH.md](docs/LAUNCH.md).
