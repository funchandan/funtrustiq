# FundTrustIQ — marketing site v1

**Live demo:** https://funchandan.github.io/funtrustiq/

**Redesign preview:** https://funchandan.github.io/funtrustiq/redesign/

**Website v2 (spec):** see [`docs/v2/SPEC.md`](docs/v2/SPEC.md) — craft bar from the Sharplink Loom walkthrough, remapped to FundTrustIQ brand.

**Website v2 (implementation, held):** branch [`cursor/website-v2-frontend-9932`](https://github.com/funchandan/funtrustiq/tree/cursor/website-v2-frontend-9932) — Vite + Three.js frontend from #4, kept for a later deploy. `main` serves v1 until then.

Static site: plain HTML/CSS/JS with no build step. Fonts are self-hosted. Smooth scrolling is a vendored copy of Lenis (no build step, no CDN).

```
index.html          single page (hero, demo, platform, AI map, meetings, security, contact)
css/tokens.css      design tokens (colour, type, spacing, radii, motion)
css/site.css        components + layout
css/infographics.css  platform showcase, AI map, meetings, security and contact
js/main.js          interactions (nav, fan hero, demo, platform parallax, glow, AI map, meetings, form, smooth scroll)
js/vendor/lenis.min.js  Lenis 1.3.27 (MIT) inertia scroll
css/lenis.css       Lenis rules so it does not fight native sticky or CSS smooth scroll
assets/img          logo-mark.svg (vector redraw of the deck logo), favicon, boardroom.jpg (from deck p.8)
assets/fonts        Fraunces (display), Manrope (text), both OFL
redesign/           alternate static redesign served at /redesign/
BRAND.md            brand + component guidelines
```

The root page keeps the hero and the interactive 15(c) demo, then a Connect → Orchestrate → Understand → Evidence platform showcase, the three-layer AI capability map, typical board collaboration, Security & Trust, and the contact form. On desktop each platform phase pins editorial copy beside a layered Sample Trust illustration; on a narrow viewport the same four phases stack. Security & Trust is a dark navy `#071530` 2×2 hairline grid of Secure Workspace, Role-Based Access, Audit Trail, and Source Traceability; at 390px the same four cells stack as a hairline list. A cursor-following brand-blue spotlight sits above the cream canvas and behind page content, and its hue shifts through Platform and the AI Map. Copy stays grounded in the pitch deck and `BRAND.md`. Demo figures are labelled illustrative. The hero keeps the brand line and adds the deck descriptor “Governance intelligence for mutual fund and ETF boards.” Header, mobile, and footer navigation label the `#meetings` section “For Personas”.

## Hero headline

The hero headline is the brand line: “Where trust meets innovation.” `js/main.js` only splits it into words for the masked reveal. It does not insert a time-savings figure. The deck does not approve one, and the old `data-less-time` substitution targeted a sentence this headline no longer uses.

## Run locally

From the repository root:

```
python3 -m http.server 8787     # → http://localhost:8787
```

GitHub Pages serves this site from the `/funtrustiq/` subpath. To preview that same layout, serve a parent directory that contains this checkout as `funtrustiq/`:

```
python3 -m http.server 8787     # → http://localhost:8787/funtrustiq/
```

Stylesheets, scripts, fonts, images, the favicon, and in-page links use relative URLs, so they resolve under that prefix. To deploy anywhere else, upload the repository root as-is to any static host.

Wheel scrolling uses a light inertia curve (vendored Lenis). In-page links ease to the target and keep the sticky nav clear via `scroll-padding-top`. The smooth scroll is not started when `prefers-reduced-motion` is set, or when the primary pointer is coarse; those visits keep native scrolling.

## Contact form

The `#contact` section uses an on-page form. Visible copy, the header, and the footer do not publish an email address. Demo requests, 30-day guided evaluation requests, and general enquiries all go through that form. The Google Voice number `+1 415-935-0474` stays on the contact section and in the footer.

The form posts JSON to the URL on `data-form-endpoint`. On GitHub Pages the default endpoint is FormSubmit, which delivers the enquiry to the FundTrustIQ inbox without putting that address in the page copy:

```
https://formsubmit.co/ajax/hello@fundtrustiq.com
```

The first live submission can trigger a one-time FormSubmit confirmation to that inbox. After confirmation, later submissions arrive as ordinary messages. Client-side checks cover name, work email, organization / trust, enquiry type, and message, and the form reports status in an `aria-live` region.

### Hosting cutover (WordPress or DigitalOcean)

Keep the same field names (`name`, `email`, `organization`, `enquiry_type`, `message`). Point `data-form-endpoint` on the `#contact` form at the handler for the new host:

- **WordPress:** a form plugin or custom REST route that accepts `POST` JSON (or change `js/main.js` to `FormData` if the plugin expects multipart) and emails the enquiry.
- **DigitalOcean / any static host with a small backend:** a single HTTPS endpoint that accepts the same JSON body and sends mail.

Leave `data-form-endpoint` empty only while a host has no handler. The page then asks the visitor to call `+1 415-935-0474` instead of failing silently.

All asset, script, and style URLs stay relative, so the site still works under GitHub Pages `/funtrustiq/` and at a domain root.

## Deploy

Pushes to `main` publish the repository root with GitHub Actions (`.github/workflows/pages.yml`). The workflow sets `enablement: true` so Actions tries to turn GitHub Pages on. The default `GITHUB_TOKEN` cannot enable Pages on a repository that has never had it, so after the first merge open **Settings → Pages** and set **Source** to **GitHub Actions** if the deploy workflow reports that Pages is not enabled, then re-run the workflow.
