# Launch checklist

From an empty account to slpdev.com live. Every service here has a free plan that covers this site;
the only cost is the domain.

Accounts you'll create: **Sanity**, **GitHub** (if you don't have one), **Cloudflare**, **Resend**.

---

## 1. Run the site locally

```sh
cd web
npm install
npm run dev            # http://localhost:4321, with placeholder content
```

## 2. Create the CMS (Sanity)

1. Sign up at [sanity.io](https://www.sanity.io) and open [sanity.io/manage](https://www.sanity.io/manage).
2. **Create project** → name it `slpdev` → keep the default dataset **production** (public).
3. Copy the **Project ID**.
4. Put it in both env files:
   ```sh
   cp studio/.env.example studio/.env   # SANITY_STUDIO_PROJECT_ID=<id>
   cp web/.env.example web/.env         # SANITY_PROJECT_ID=<id>
   ```
5. Start the Studio and log in:
   ```sh
   cd studio
   npm install
   npx sanity login
   npm run dev            # http://localhost:3333
   ```
   If the browser asks to add `http://localhost:3333` as a CORS origin, accept.
6. Import the old site's content (all 18 projects, images, videos and your settings):
   ```sh
   npm run import
   ```
   It reads `seed/content.json` and the `images/` and `videos/` folders at the repo root.
   Running it again replaces the same documents, so it's safe to repeat.
7. Publish the Studio online, so you can edit from anywhere:
   ```sh
   npm run deploy         # → https://slpdev.sanity.studio
   ```
8. Back in `web/`, run `npm run dev` again: the site now shows the real content.

## 3. Put the code on GitHub

```sh
cd ..                     # repo root (slpdevweb)
git init
git add .
git commit -m "Initial site"
```

Create an empty repository on GitHub named `slpdevweb` (public if you want the code to be part of your portfolio), then:

```sh
git remote add origin git@github.com:<your-user>/slpdevweb.git
git branch -M main
git push -u origin main
```

The first push starts the **Deploy** workflow, which fails until step 4 is done. That's expected.

## 4. Deploy to Cloudflare

1. Sign up at [dash.cloudflare.com](https://dash.cloudflare.com) (Free plan).
2. Copy your **Account ID** (Workers & Pages overview, right-hand column).
3. **My Profile → API Tokens → Create Token** → template **Edit Cloudflare Workers** → create, and copy the token.
4. In GitHub: repository **Settings → Secrets and variables → Actions**:
   - Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
   - Variables: `SANITY_PROJECT_ID` = your Sanity project ID
5. **Actions → Deploy → Run workflow.**
6. When it finishes, the site is live at `https://slpdev.<your-subdomain>.workers.dev`
   (Cloudflare dashboard → Workers & Pages → **slpdev**).

## 5. Rebuild the site when content changes

Publishing in Sanity should start a new deploy. Sanity calls GitHub, and GitHub runs the workflow.

1. GitHub → **Settings → Developer settings → Fine-grained tokens → Generate new token**
   - Repository access: only `slpdevweb`
   - Permissions: **Contents: Read and write** (needed to trigger workflows)
   - Copy the token.
2. [sanity.io/manage](https://www.sanity.io/manage) → your project → **API → Webhooks → Create webhook**:
   - **URL:** `https://api.github.com/repos/<your-user>/slpdevweb/dispatches`
   - **Dataset:** production
   - **Trigger on:** Create, Update, Delete
   - **Filter:** `_type in ["project", "siteSettings"]`
   - **Projection:** `{"event_type": "sanity-publish"}`
   - **HTTP method:** POST
   - **HTTP headers:**
     - `Authorization`: `Bearer <the GitHub token>`
     - `Accept`: `application/vnd.github+json`
3. Test it: change a project title in the Studio, publish, and watch the **Actions** tab.

## 6. The domain

Cloudflare sells domains at cost (no markup) and handles DNS and HTTPS, so keeping the domain there is the simplest option.

**If you already own slpdev.com at another registrar (the one Adobe Portfolio points to):**

1. Cloudflare dashboard → **Add a domain** → `slpdev.com` → Free plan. Cloudflare copies your existing DNS records.
2. At your current registrar, replace the nameservers with the two Cloudflare gives you.
   Wait for the "active" email (minutes to a few hours).
3. Optional: once it's active, **Domain Registration → Transfer** the domain to Cloudflare to pay only the registry price on renewals.
   Registrars block transfers for 60 days after a domain is registered or transferred.

**If you're buying a new domain:**

1. Cloudflare dashboard → **Domain Registration → Register Domains** → search and buy. DNS is set up automatically.

**Point the domain at the site:**

1. In `web/cloudflare.config.ts`, uncomment:
   ```ts
   domains: ["slpdev.com", "www.slpdev.com"],
   ```
2. Commit and push. The deploy attaches both domains to the Worker and issues the HTTPS certificates.
   (The same thing can be done by hand: Worker → **Settings → Domains & Routes → Add → Custom domain**.)
3. Remove the old Adobe Portfolio DNS records for `slpdev.com` and `www` if Cloudflare reports a conflict.

## 7. Contact form email (Resend)

1. Sign up at [resend.com](https://resend.com) → **API Keys → Create** (sending access).
2. Cloudflare → Workers & Pages → **slpdev → Settings → Variables and Secrets → Add**, type **Secret**:
   - `RESEND_API_KEY` = the key
   - `CONTACT_TO_EMAIL` = the inbox that should receive messages
3. Before the domain is verified, Resend only lets you send from `onboarding@resend.dev` to your own Resend account email.
   To test now, set the GitHub variable `CONTACT_FROM_EMAIL` = `onboarding@resend.dev` and run the workflow again.
4. After step 6: Resend → **Domains → Add domain** → `slpdev.com`. Add the DNS records it shows in Cloudflare DNS
   (Resend can add them for you when the domain is on Cloudflare). Wait for **Verified**.
5. Set `CONTACT_FROM_EMAIL` to `slpdev.com <contact@slpdev.com>` (or delete the variable, since that's the default) and run the workflow again.
6. Send yourself a message from slpdev.com/contact.

## 8. Before switching off Adobe Portfolio

- [ ] Every page opens on slpdev.com, in light and dark, on your phone and your computer.
- [ ] Old links still work: `/dev` and `/work` redirect, and project URLs like `/antigram` are unchanged.
- [ ] Publishing in the Studio updates the site within a couple of minutes.
- [ ] The contact form delivers to your inbox, and replying goes to the sender.
- [ ] Optional: add the site to [Google Search Console](https://search.google.com/search-console) (verify with a DNS record in Cloudflare) and submit `https://slpdev.com/sitemap-index.xml`.
- [ ] Then cancel Adobe Portfolio. Your images and videos are already in Sanity.
