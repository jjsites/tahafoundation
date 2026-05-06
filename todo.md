# New Site Prompt Template

## How to use this file

The user will say something like "do todo.md for <BUSINESS_NAME>" or "do todo.md for <BUSINESS_NAME> in <CITY>". When they do, read this entire file end to end before doing anything else, then execute it as written.

This todo is the contract for the build. It is the source of truth, not your defaults. Do not skip items, do not reorder phases, do not collapse phases into one agent because it feels faster. Every item here exists because it was missed before. The verifier in phase 4 will fail the build if anything is missing, and send work back to the responsible phase.

Plan first, then execute. Use the frontend skill and superpowers.

---

## Prompt

build <BUSINESS_NAME> in <CITY> as an amazing example static site, hosted on github pages.

run this as a four-agent pipeline. each agent hands a clear baton to the next. agents are not allowed to drift into the next phase's work.

1. **scraper** gathers real info and downloads real assets to disk.
2. **core builder** builds the main site, theming, content, SEO bundle. installs framer motion. ignores the polish list, that's not its job.
3. **polish** handles the small interaction and chrome details that core builders usually skip.
4. **verifier** reads this whole todo and confirms every item is actually satisfied. it has authority to fail the build and send work back.

if no city is given, assume Dearborn, the Detroit metro area, or Ann Arbor, whichever fits the business best.

the repo slug is this directory's name (run `basename "$PWD"` to get it). repo is jjsites/<slug>, hosted at jjsites.github.io/<slug>/ temporarily, make it easy to swap the domain later (one place to change).

plan then execute, use the frontend skill and superpowers. each agent has final say on its own phase, but cannot skip items.

---

## Voice and tone

These rules apply to **every word that ships on the site**: headings, body copy, alt text, button labels, meta descriptions, OG text, 404 page, footer, everything. Voice is what makes the site not feel AI-generated. The verifier will read the rendered site and fail the build for violations, no exceptions, no "but it reads fine here." Treat these as hard rules, not suggestions.

- No em dashes splitting sentences, use commas instead.
- Don't sound AI. No meaningless filler phrases, no "nestled in", "your one-stop", "elevate your", "passionate about", "we pride ourselves", "look no further", or similar.
- Be human, fit the vibe of the business. Read the scraper's notes on tone and match it.
- Specific over generic. Real details from the scrape beat vague adjectives.

---

## Phase 1, scraper agent

Gather what's needed so the core builder never has to leave the repo.

- Real info on this business: address, hours, phone, services or menu, story, reviews tone.
- Real images from the storefront, menu, google maps, instagram, their own site. If that's not possible, use good stock photos that fit the vibe.
- **Download every image locally into the repo**, do not leave external URLs in the build. Hotlinked images will be rejected by the verifier.
- Organize downloaded assets sensibly so the core builder can find them.
- Log all sources, including which local file came from which URL.
- Hand off a short summary the next agent can read: brand vibe, key facts, image inventory.

---

## Phase 2, core builder agent

Build the site. Stay focused, leave the small chrome polish for phase 3.

**Structure**
- Single config / source of truth for site name, url, business info, theme, social. Domain swap is a one-place change, never hardcode the slug.
- Base path comes from env, set by CI from the repo name. Not hardcoded.

**Content**
- Read the scraper's handoff and **actually look at every downloaded image** before placing it. Pick the right image for each spot based on what's in it, do not just grab files in order. Rename images to describe what they show and where they're used (hero, storefront, dish-name, team-member-name, etc.) so the markup reads clearly and future edits are easy.
- Use the scraper's facts. Be creative with theming, read the content for the vibe.
- Real address, hours, phone in the content, not placeholders.

**SEO bundle**
- Deploy action for GitHub Pages, robots, sitemap generated at build with absolute URLs from the site config.
- LocalBusiness structured data, real values.
- OG image generator: logo plus huge title or tagline only, small text won't render at thumbnail size.
- Full favicon set generated from one source, not just a single favicon.
- SPA 404 fallback so deep links don't break.
- Per-page meta on every route.
- Manifest.

**Repo hygiene**
- Readme, gitignore.

**Branding**
- Footer credit: "Built with care by JJ Site Design" linking to https://jjsites.com, visibly reads as a link, opens in a new tab.

---

## Phase 3, polish agent

Handle the small things core builders usually skip. Do not redesign or rewrite content. Only touch interaction, chrome, motion, accessibility.

**Navigation**
- Custom dropdowns, never raw `<select>`. Smooth open/close, click-outside, Esc, keyboard nav.
- Polished mobile nav: focus trap, scroll-lock, Esc to close, smooth motion.
- Logo click smooth-scrolls to the top of home (or routes home then scrolls if elsewhere). Any nav link to the current page smooth-scrolls to the top of that page instead of being a no-op.
- Keep `#section` fragments out of the URL when scrolling to anchors. The address bar should stay clean.
- **Navbar tracks the active section as the user scrolls**, the link for the section currently in view is highlighted. Updates smoothly, not jumpy.

**Scrollbar**
- **Custom overlay scrollbar**, the page must not shift horizontally when content becomes scrollable vs. not. The native scrollbar should not eat layout width. Behave well on mac and windows, touch and mouse, light and dark.

**Motion and a11y**
- Respect `prefers-reduced-motion` everywhere, including the section tracker and the custom scrollbar.

**Images**
- No layout shift: dimensions set on every image, lazy-load below the fold.

---

## Phase 4, verifier agent

Read this entire todo top to bottom. For each item, confirm it is actually done in the repo, not just claimed. If something is missing, send it back to the responsible phase with a specific note.

- Every image in the built site is served from the repo, no external URLs.
- Every source is logged.
- Site config is a single source of truth, slug not hardcoded.
- SEO bundle is complete and the generated artifacts actually exist.
- All phase 3 interactions work: dropdowns, mobile nav, smooth scroll, clean URL, active section tracking, overlay scrollbar with no horizontal shift.
- `prefers-reduced-motion` is honored.
- Footer credit present and linked correctly, opens new tab.
- Voice and tone rules followed, no em dashes splitting sentences, no AI filler.
- Lighthouse ≥ 90 on mobile across Performance, A11y, SEO, Best Practices.

Only mark the build done when every item passes.

---

## After cloning this template for a new site

Run `./scripts/init-site.sh` once to untrack `.claude/` and `todo.md`.
