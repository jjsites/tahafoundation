# New Site Prompt Template

## Prompt

install framer motion then make <BUSINESS_NAME> an amazing example static site.

go online and scrape for info on this business in <CITY> (if no city is given, assume Dearborn, the Detroit metro area, or Ann Arbor, whichever fits the business best). grab REAL images from their storefront, menu, google maps, instagram, their own site. if that's not possible, use good stock photos that fit the vibe. log all sources.

set up seo: hosted on github pages, so set up the deploy action, robots, sitemap, manifest, LocalBusiness structured data, og image generator (logo + big title or tagline only, small text won't render at thumbnail size), full favicon set from one source, SPA 404 fallback. set up theming for <BUSINESS_NAME>, read the content for an idea, be creative. setup the readme, setup the gitignore.

plan then execute, use the frontend skill and superpowers.

the repo slug is this directory's name (run `basename "$PWD"` to get it). repo is jjsites/<slug>, hosted at jjsites.github.io/<slug>/ temporarily, make it easy to swap the domain later (one place to change).

you have final say on the design and content.

---

## Voice and tone

- No em dashes splitting sentences, use commas instead.
- Don't sound AI. No meaningless filler phrases.
- Be human, fit the vibe of the business.

---

## Things to remember (Claude usually skips these)

**Structure**
- Single config / source of truth for site name, url, business info, theme, social. Domain swap is a one-place change, never hardcode the slug.
- Base path comes from env, set by CI from the repo name. Not hardcoded.

**Interactions**
- Custom dropdowns, never raw `<select>`. Smooth open/close, click-outside, Esc, keyboard nav.
- Polished mobile nav: focus trap, scroll-lock, Esc to close, smooth motion.
- Logo click smooth-scrolls to the top of home (or routes home then scrolls if elsewhere). Any nav link to the current page smooth-scrolls to the top of that page instead of being a no-op.
- Keep `#section` fragments out of the URL when scrolling to anchors. The address bar should stay clean.
- Respect `prefers-reduced-motion` everywhere.

**Content & performance**
- Real images from the actual business, sources logged.
- No layout shift on images: dimensions set, lazy-load below the fold.

**SEO bundle**
- OG image generator: logo plus huge title or tagline only.
- Full favicon set generated from one source, not just a single favicon.
- Sitemap generated at build, absolute URLs derived from the site config.
- SPA 404 fallback for GitHub Pages so deep links don't break.
- LocalBusiness structured data: real address, hours, phone.
- Per-page meta on every route.

**Quality bar**
- Lighthouse ≥ 90 on mobile across Performance, A11y, SEO, Best Practices before claiming done.

**Branding**
- Footer credit: "Built with care by JJ Site Design" linking to https://jjsites.com, visibly reads as a link, opens in a new tab.

---

## After cloning this template for a new site

Run `./scripts/init-site.sh` once to untrack `.claude/` and `todo.md`.
