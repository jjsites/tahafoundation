# New Site Prompt Template

Replace `<PLACEHOLDERS>`, paste into Claude Code.

---

install framer motion then make <BUSINESS_NAME> an amazing example static site

go online and scrape for info on this business in <CITY>. grab REAL images from their storefront / menu / google maps / instagram / their own site — no stock, no Unsplash placeholders. log sources somewhere.

set up seo: hosted on github pages, so set up the deploy action, robots, sitemap, manifest, LocalBusiness structured data, og image generator (logo + big title/tagline only — small text won't render at thumbnail size), full favicon set from one source, SPA 404 fallback. set up theming for <BUSINESS_NAME>, read the content for an idea, be creative. setup the readme, setup the gitignore.

plan then execute, use the frontend skill and superpowers.

repo is jjsites/<REPO_SLUG>
hosted at jjsites.github.io/<REPO_SLUG>/ temporarily — make it easy to swap the domain later (one place to change).

---

## Things to remember (Claude usually skips these)

- **Single config / source of truth** for site name, url, business info, theme, social. Domain swap should be a one-place change — never hardcode the slug.
- **Base path comes from env**, set by CI from the repo name. Not hardcoded.
- **Custom dropdowns** — never raw `<select>`. Smooth open/close motion, click-outside, Esc, keyboard nav.
- **Polished mobile nav** — focus trap, scroll-lock, Esc to close, smooth motion.
- **Respect `prefers-reduced-motion`** across all animations.
- **Real images from the actual business**, sources logged.
- **No layout shift on images** — dimensions set, lazy-load below the fold.
- **OG image generator** — logo + huge title/tagline only.
- **Full favicon set** generated from one source — don't ship a single favicon.
- **Sitemap generated at build**, absolute URLs derived from the site config.
- **SPA 404 fallback** for GitHub Pages so deep links don't break.
- **LocalBusiness structured data** — real address, hours, phone.
- **Per-page meta** on every route.
- **Lighthouse ≥ 90** on mobile across Performance / A11y / SEO / Best Practices before claiming done.
- **Footer credit** — "Built with care by JJ Site Design" linking to https://jjsites.com, styled so it visibly reads as a link, opens in a new tab.

---

## After cloning this template for a new site

Run `./scripts/init-site.sh` once to untrack `.claude/` and `todo.md`.
