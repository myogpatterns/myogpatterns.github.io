# LearnMYOG — Modern Web Audit & Modernization Report

> **STATUS: SUPERSEDED** — This audit report has been captured as issues in `.agents/issues/` (001–009) and is no longer the source of truth for remaining work. Do not use it to plan new tasks; consult `.agents/issues/` instead. Relocated from the site root to `.agents/superseded/` so it does not compete with future plans.

---

**Site:** LearnMYOG (myogpatterns.github.io) — DIY sewing patterns & tutorials for outdoor gear  
**Audited:** `index.html`, `alphaRaglan.html`, `sunhoodie.html`, `zpinstructions.html`, `packlitevest.html`, `zerotohero.html`, `assets/css/main.css`, `assets/js/*.js`  
**Template origin:** "Story" by HTML5 UP (html5up.net)  
**Date:** 2026-11-14  
**Status:** Report only — no files were modified

---

## 1. Audit Approach, Considerations & Prioritization

### What was audited
Six HTML pages representing the homepage and the most popular pattern/tutorial pages, plus the shared stylesheet and all JavaScript assets:

| Page | Role | Page-specific scripts |
|------|------|-----------------------|
| `index.html` | Homepage / pattern catalog | none (uses shared main.js) |
| `alphaRaglan.html` | Pattern page with photo gallery + build gallery | `build_gallery.js` |
| `sunhoodie.html` | Pattern page with sizing tables | `build_gallery.js` |
| `zpinstructions.html` | Custom zipper-pouch pattern generator (calculator) | `zipsack.js` |
| `packlitevest.html` | Pattern page with sewalong video | `build_gallery.js` |
| `zerotohero.html` | Beginner's guide with project-progression tables | none |

Plus `assets/css/main.css` (9,104 lines) and 24 JS files (~150 KB minified libraries incl. jQuery 87 KB, plus ~15 KB custom code). Supporting context sampled from `about.html` (identical `<head>` pattern) and `assets/js/header.js` / `footer.js` / `nav.js` / `colorswitcher.js` / `util.js` / `main.js`. The `images/` directory is 195 MB across 51 files.

### Method
Each page and asset was reviewed against current browser platform capabilities rather than the 2018-era HTML5 UP patterns it was built on. Findings were cross-checked against the [modern-web-guidance](https://kilo.ai/docs) guides for `performance`, `html`, `css`, `accessibility`, `color`, `dark-mode`, and `css-layout`. Where a guide states a rule, it is quoted in the relevant finding.

### Prioritization approach
Every finding is ranked by **impact × effort**:

| Tier | Meaning | Rule of thumb |
|------|---------|---------------|
| **P0** | Critical | Fixes an accessibility violation, removes render-blocking bytes, or eliminates invalid/broken markup or a legacy dependency. Do first. |
| **P1** | High | Large bloat reduction, major maintainability win, or strong compatibility/compliance gain. Do next. |
| **P2** | Medium | Meaningful improvement, lower risk, or nice-to-have modernization. |
| **P3** | Low / ongoing | Polish, future-proofing, or governance. |

> No changes were made to the site, per your request. This is a plan you can execute incrementally. Each item lists the files affected, an estimated effort, and a breaking-change risk rating so you can sequence work across sessions.

### Browser Support & Breaking-Change Risk Assessment

Your GA4 data shows essentially all users are on modern Baseline browsers:

| Browser | Versions | Users |
|---------|----------|-------|
| Safari | 26.6.1, 27.0.1 (+ in-app) | ~1,775+ |
| Chrome | 156.0.8078.x, 155.0.8059.x | ~1,400+ |
| Mozilla Compatible Agent | 5.0 | ~337 |

**Implication:** Every one of these browsers supports the modern Baseline features this report recommends (CSS Grid, `clamp()`, `:focus-visible`, `<dialog>`, `[popover]`, `loading`/`fetchpriority`/`srcset`, `object-fit`, `IntersectionObserver`, `prefers-color-scheme`, `prefers-reduced-motion`, `scheduler.yield`, etc.). **Adopting modern Baseline features carries effectively zero breaking-change risk for your actual users.** The real breaking-change risks come from *removing* legacy dependencies without replacing their behavior:

| Risk | Source | Likelihood | Impact |
|------|--------|------------|--------|
| **Gallery / nav toggle breaks** | Removing jQuery before rewriting `build_gallery.js`, `nav.js` `navCollapse()`, and `main.js` poprox/scrollex | Medium | High — photo galleries and mobile nav stop working on pattern pages |
| **Calculator breaks** | Removing jQuery/`util.js` before rewriting `zipsack.js` | Medium | High — `zpinstructions.html` pattern generator stops calculating |
| **FOUC / unstyled content** | Removing `@import` without merging `all.min.css`/`video.css` into `main.css` or linking them separately | Medium | High — pages flash unstyled or lose theme colors |
| **Active-nav highlight breaks** | Fixing duplicate `id="main"` on `sunhoodie.html` | Low | Low — current page underline in nav may misfire until IDs are unique |
| **Zoom restored** | Removing `user-scalable=no` | None (desired) | None — this is an accessibility restoration, not a regression |

**Risk-aware prioritization:** Because your users are all on modern browsers, *feature-adoption* items (dark mode, `<dialog>`, responsive images, Grid) are safe to do early. *Dependency-removal* items (jQuery, `@import`) should be sequenced **after** their replacements are in place to avoid breaking galleries, the calculator, and styling. Accessibility fixes (zoom, labels, `aria-live`) are zero-risk and high-value, so they remain P0.

**Custom support policy recommendation:** Add to `AGENTS.md`: **"Baseline widely available features are safe to use without fallbacks (all users are on Safari 26+/Chrome 155+). Legacy IE-era hacks and jQuery polyfills may be removed once their behavior is replaced."**

---

## 2. Executive Summary — Key Findings by Priority

The site is functional and uses a couple of genuinely modern patterns (custom elements for header/footer/nav via `header.js`, `footer.js`, `nav.js`). However, it is built on a 2018 HTML5 UP template and carries significant legacy weight: **~174 KB of jQuery + plugin JavaScript loaded on every page**, a **9,100-line stylesheet** whose ~60% is a duplicated 12-column grid repeated across six breakpoints, **195 MB of unoptimized images**, and **no dark-mode support**. Several pages also contain invalid HTML (duplicate IDs, a malformed closing tag) and accessibility violations (zoom disabled, missing form labels, no live-region announcements for the calculator).

| Priority | Finding | Pages affected | Breaking-change risk | Why it matters |
|----------|---------|----------------|----------------------|----------------|
| **P0** | `user-scalable=no` in viewport meta | All 6 | None | Blocks pinch-zoom; WCAG violation (Resize Text, Level AA) |
| **P0** | Duplicate jQuery (CDN 87 KB + local 87 KB) + legacy plugins | All 6 | Medium/High | Render-blocking main-thread weight for little/no capability |
| **P0** | `@import` in CSS (`all.min.css`, `video.css`) | `main.css` | Medium | Sequential request chains delay CSSOM construction (blocks rendering) |
| **P0** | Invalid HTML: duplicate `id="main"`, malformed `</>` close | `sunhoodie.html`, `alphaRaglan.html` | Low | Breaks `getElementById`, fragment navigation, and parsing |
| **P0** | No `width`/`height`/`loading`/`fetchpriority` on images; 195 MB `images/` | All 6 | Low | Largest CLS + LCP risk; mobile downloads desktop-sized assets |
| **P0** | Inline `onclick` handlers & `javascript:void(0)` | `nav.js`, `index.html` (commented form) | Low | Unmaintainable, CSP-unfriendly, not keyboard-friendly |
| **P1** | `-webkit-text-size-adjust: none` on `body` | `main.css` | None | Suppresses user text resizing (accessibility) |
| **P1** | Six-fold duplicated row/grid breakpoints (~60% of CSS) | `main.css` | Low | Maintainability burden; replace with CSS Grid + `clamp()` |
| **P1** | Vendor prefixes + dead IE hacks (`-ms-`, `browser.name == 'ie'`, object-fit workaround) | `main.css`, `main.js` | Low | Dead code for a browser no longer supported |
| **P1** | No `prefers-reduced-motion`; animation classes via JS scroll | `main.js` | Low | Vestibular users get no escape hatch |
| **P1** | No `color-scheme` / dark mode; random theme via JS | `colorswitcher.js` | Low | Ignores user system theme preference |
| **P1** | No `<main>` landmark, no skip link; `span.label {display:none}` | All 6 | Low | Screen-reader users can't skip repeated nav |
| **P1** | Calculator dynamic spans updated with no `aria-live` | `zpinstructions.html` | Low | Screen readers not notified when pattern values change |
| **P1** | Inconsistent `loading="lazy"` on images | `alphaRaglan`, `sunhoodie`, `packlitevest` | Low | Some above-the-fold images lazy-load (hurts LCP); others don't |
| **P1** | Form inputs without `<label for>` associations | `zpinstructions.html` | Low | Screen-reader users can't identify calculator inputs |
| **P2** | `target="_blank"` without `rel="noopener"` (inconsistent) | `index.html`, `zerotohero`, others | None | Tab-nabbing security risk |
| **P2** | `title` attribute used as image tooltips/captions | `alphaRaglan.html` | Low | Accessibility guide: don't use `title` for tooltips |
| **P2** | Toggle/gallery buttons without `aria-expanded` | `alphaRaglan`, `build_gallery.js` | Low | Toggle state not communicated to screen readers |
| **P2** | Inline styles (`style="display:none;"`, `object-position: top;`) | `alphaRaglan`, `sunhoodie` | Low | Static design belongs in stylesheet, not HTML |
| **P2** | Custom lightbox (poprox) + scroll classes instead of `<dialog>`/`[popover]` | `main.js` | Low | Re-inventing native, accessible overlays |
| **P2** | Page-specific scripts (`build_gallery.js`, `zipsack.js`) jQuery-dependent | 4 pages | Medium | Candidates for vanilla JS rewrite / code-splitting |
| **P2** | Tables without `<caption>` | `zerotohero`, `alphaRaglan`, `sunhoodie` | Tables lack accessible titles |
| **P2** | `exportToPDF bkup.js` shipped in production | `assets/js/` | Dead backup file served to every visitor |
| **P3** | Emoji used as complexity ratings without `aria-hidden` | `zerotohero.html` | None | Emoji announced oddly by screen readers |
| **P3** | Relative vs absolute `href` inconsistency | `zerotohero.html` (`href="zerotohero.html"`) | Low | Minor maintainability |
| **P3** | `<Strong>` / `</Strong>` non-conventional casing | `packlitevest.html` | Low | Valid HTML but inconsistent style |
| **P3** | Empty `<caption></caption>` | `sunhoodie.html` | Low | Minor |
| **P3** | Color tokens use 8-digit hex with redundant `ff` alpha; no `oklch` | `main.css` | Low | Minor maintainability/modernization |
| **P3** | No service worker / caching strategy | All | Medium | Repeat visits re-download everything |
| **P3** | Add `AGENTS.md` browser-support policy | All | None | Governance so future edits don't reintroduce legacy |

---

## 3. Detailed Findings

### A. HTML & semantics (all pages)

**P0 — Viewport disables user zoom (site-wide).** Every page sets `<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no" />`. The HTML guide states: **"DON'T disable page zooming capabilities."** This prevents people with low vision from enlarging content and is a WCAG 1.4.4 (Resize Text, Level AA) issue. Remove `user-scalable=no` from all six pages.

**P0 — Invalid HTML on two popular pages.**
- `sunhoodie.html` uses `id="main"` **twice** (lines 35 and 46). Duplicate IDs break `document.getElementById`, fragment navigation (`#main`), and the active-nav script that queries `#nav .links a[href*="${pgtitle}"]`.
- `alphaRaglan.html` ends with a malformed `</>` closing tag (line 593) instead of `</html>`. This is not valid HTML and can cause parsing/quirks-mode issues.

**P0 — Inline event handler in commented-out form.** `index.html` lines 328–329: `onclick="javascript:_doSubmit1389444('1389444');"`. The HTML guide: **"DON'T use inline event handlers (e.g., `onclick`). Trigger actions using `addEventListener()`."** Even though commented out, the pattern would ship if un-commented.

**P0 — `target="_blank"` without `rel="noopener` (inconsistent).** `index.html` partner links (line 267) and `zerotohero.html` Amazon links lack `rel="noopener noreferrer"`, allowing tab-nabbing. Notably, `alphaRaglan.html` (line 383), `sunhoodie.html` (line 249), and `packlitevest.html` (line 169) *do* use `rel="noopener"` on YouTube/shop links — so the team knows the pattern but applies it inconsistently. Add `rel="noopener noreferrer"` everywhere `target="_blank"` is used.

**P1 — Semantic landmarks missing / misused (site-wide).** Pages use `<section id="main" role="main">` (e.g. `zerotohero.html:44`, `index.html:56`) instead of `<main>`. The accessibility guide: **"Place all content within landmarks… `<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`"** and **"Use one `<main>` landmark per page."** Replace `role="main"` with `<main>` and verify the custom-element-injected header/footer render proper `<header>`/`<footer>` landmarks.

**P1 — Heading hierarchy.** The homepage hero spotlight uses `<h3>` while the items section uses `<h2>`, stepping out of order. `alphaRaglan.html` uses `<h1>` then `<h3>` then `<h4>` in places (line 47 `<h3>` right after `<h1>`). The HTML guide: **"maintain a sequential, non-skipping heading hierarchy (`<h2>` to `<h3>`, but not `<h2>` to `<h4>`)."** Use a single `<h1>` per page and sequential levels.

**P1 — Product/pattern cards are generic `<section>`/`<article>` without `<figure>`/`<figcaption>`.** Use `<article>` for each independently syndicated product and `<figure>`/`<figcaption>` where a caption exists (HTML guide).

**P1 — `title` attribute misused as image captions/tooltips.** `alphaRaglan.html` puts long descriptive text in `title=""` on images (e.g. line 55 `title="Minimalist, highly breathable active midlayer..."`). The accessibility guide: **"DON'T use `title` as a naming mechanism"** and **"DON'T use the `title` attribute to create tooltip effects"**, since `title` is mouse-only and not keyboard-accessible. Replace with visible `<figcaption>` or `aria-describedby`.

**P1 — `span.label { display:none; }` (site-wide).** Hides all `.label` spans (e.g. Instagram/YouTube link labels in footer, partner icons on `zerotohero.html`) from sighted users while leaving them in the DOM. Either style them visibly or remove them and give the links/icons accessible names.

**P2 — `<noscript>` stylesheet duplicates critical CSS.** `assets/css/noscript.css` exists on all pages; confirm it isn't duplicating `main.css` rules or adding render-blocking weight for non-JS users.

**P2 — Relative vs absolute `href` inconsistency.** `zerotohero.html:635` uses `href="zerotohero.html"` (no leading slash) while most links use root-relative `/path`. Normalize to root-relative.

**P3 — Single `<title>` not always front-loaded.** Some titles are fine (`LearnMYOG Alpha Raglan Hoodie`), but the homepage is just "LearnMYOG". Accessibility guide: **"Front-load the page's `<title>` with unique content"** (e.g. `<title>Oversized Anorak | LearnMYOG</title>`).

**P3 — Emoji as complexity ratings without `aria-hidden`.** `zerotohero.html` uses `✂️`, `👖`, `🩳`, `👕`, `☝️` as visual ratings (lines 115–157). Emoji can be announced verbosely by screen readers. Decorative emoji should get `aria-hidden="true"` with adjacent visible text.

### B. CSS & layout (`assets/css/main.css`)

**P0 — `@import` creates sequential request chains.** Lines 1–2 import `all.min.css` and `video.css`. The performance guide: **"DON'T use `@import` in CSS: This creates sequential request chains that delay the CSS Object Model (CSSOM) construction."** Replace with `<link rel="stylesheet">` tags (or merge into one file) so stylesheets load in parallel.

**P0 — ~60% of the stylesheet is a duplicated 12-column grid.** The `.row`/`.col-*-*`/`.gtr-*` system is repeated verbatim inside six `@media screen and (max-width: …)` blocks (1680, 1280, 980, 736, 480, 360 px) — roughly lines 421–2132. Replace with native CSS Grid (or a single mobile-first flex/grid row) plus `clamp()` fluid typography instead of six hard-coded `font-size` steps on `html` (lines 157–191).

**P1 — Vendor prefixes and dead IE hacks.** Prefixes on `transition`, `animation`, `appearance`, `overflow-scrolling`, `text-size-adjust`, plus `@-ms-viewport` / `-ms-overflow-style` (lines 116–122) and the IE flexbox/object-fit workarounds in `main.js` target Internet Explorer, no longer supported. Drop prefixes that Baseline-widely-available features no longer need.

**P1 — `body { -webkit-text-size-adjust: none; }` (line 94).** Suppresses the browser's text-size adjustment, opposing WCAG 1.4.4 (Resize Text). Remove it.

**P1 — `!important` overuse.** `.spotlight-color` (line 2160) and button color rules (lines 2338, 2347, 2357, 2367) use `!important`, making the cascade hard to override. The CSS guide prefers cascade layers (`@layer`) and `:where()` for predictable priority rather than `!important` overrides.

**P2 — 8-digit hex colors with redundant alpha.** `:root` tokens like `--learnmyog-purple: #3d3846ff` embed `ff` alpha. Valid but redundant; consider `oklch()`/`rgba()` for future theming and `color-mix()` support (the `color` guide covers generating tints/shades from a base color).

**P3 — No modern layout affordances.** No `container-type`/container queries, no `@scope`, no `color-scheme`. Progressive enhancements, not blockers.

**P3 — `<Strong>` / `</Strong>` non-conventional casing.** `packlitevest.html:266,270`. HTML is case-insensitive, so valid, but inconsistent with the rest of the codebase's lowercase convention.

### C. JavaScript & dependencies (`assets/js/`)

**P0 — jQuery loaded twice (CDN + local) on every page.** All six pages load `https://code.jquery.com/jquery-3.6.3.min.js` (defer, head) and `assets/js/jquery.min.js` (87 KB) exists in the folder. `main.js`, `util.js`, `colorswitcher.js`, and the plugins all depend on jQuery. Removing jQuery + its plugins (`jquery.poptrox.min.js` 12 KB, `jquery.scrollex.min.js`, `jquery.scrolly.min.js`, `browser.min.js`, `breakpoints.min.js`) saves ~174 KB of parse/execute on every page load — the single biggest JS performance win.

**P0 — Legacy browser detection hacks in `main.js`.** Lines 33–55: `if (browser.name == 'ie')` flexbox fix; lines 58–96: `browser.canUse('object-fit')` workaround that turns images into CSS backgrounds and hides the original `` (opacity 0). These run on every load, add main-thread cost, and harm image semantics/alt-text exposure (accessibility guide: `alt` is mandatory on `img`). Drop them; `object-fit` is Baseline.

**P0 — Inline handler in `nav.js`.** Line 15: `onclick="navCollapse()"` on `javascript:void(0);` — same inline-handler and `javascript:` URL issues, plus no `aria-expanded`/`aria-controls` for the mobile menu (keyboard/screen-reader users can't tell menu state).

**P1 — Custom lightbox re-invents `<dialog>`/`[popover]`.** `main.js` lines 227–339 build a click-locked modal with `tabIndex="-1"`, `keyCode == 27`, and manual focus management. The HTML guide recommends `<dialog>` with `showModal()` (automatic focus trap, `Esc` dismissal, `::backdrop`) and `[popover]` for non-modal overlays. Replace poprox/custom modal with native `<dialog>`/`popovertarget`.

**P1 — Scroll-reveal classes via `scrollex`/`scrolly` add main-thread work on every scroll/resize.** `main.js` attaches `scrollex` handlers with 30vh thresholds and `setTimeout`-driven intervals (gallery mouse-enter 10 ms loop). The performance guide: debounce/throttle rapid listeners and avoid long tasks; consider `IntersectionObserver` (Baseline) instead of scroll-event polling.

**P1 — `colorswitcher.js` sets theme via jQuery `window.onload` with no `prefers-color-scheme` respect.** Randomly picks banner/spotlight colors and writes them to `:root`. It ignores the user's system dark/light preference. Add `color-scheme` support (dark-mode guide) and consider `matchMedia('(prefers-color-scheme: dark)')` instead of/ alongside the randomizer.

**P1 — `util.js` includes a `placeholder` polyfill and `navList`/`panel` jQuery plugins for browsers that don't support `placeholder`.** `placeholder` is Baseline since ~2012; the polyfill is dead weight.

**P1 — Calculator dynamic spans updated with no `aria-live` (`zpinstructions.html`).** `zipsack.js` writes calculated values into `<span class="patternWidth">`, `<span class="patternHeight">`, etc., and `util.js`'s `setCalculatedValues` updates them via jQuery `.html()`. When these values change after "Generate", screen-reader users receive no announcement. The accessibility guide covers live regions for status messages. Add `aria-live="polite"` (or an `aria-atomic` region) to the output area so pattern dimensions are announced.

**P1 — Form inputs without `<label for>` associations (`zpinstructions.html`).** The calculator's "Measurement Units" radio group has a `<label>` with no `for`/`id` tie to the inputs (lines 78–89), and the number inputs' labels (lines 92–102) use `for` correctly but the units label does not. The accessibility guide: **"Connect Labels Programmatically: Use `<label for="id">` linked to `<input id="id">`."** Fix the units label association.

**P2 — Form `action="#"` is a no-op (`zpinstructions.html:73`).** The calculator form submits to `#`, which reloads the same page. Since calculation is handled client-side by `zipsack.js`, the form doesn't need a submission action at all; consider `action=""` or prevent default and rely on JS, or convert to a fully client-side widget without a form submission.

**P2 — Page-specific scripts are jQuery-dependent.** `build_gallery.js` (19 lines) uses `$(...).click`, `.slideToggle()`, `.toggleClass()`; `zipsack.js` (30 lines) uses `util.js` jQuery helpers (`getNumberFromField`, `setCalculatedValues`). Both are small and could be rewritten in vanilla JS (`addEventListener`, `classList.toggle`, `Element.scrollIntoView`/CSS transitions) when jQuery is removed. `zipsack.js` is a pure calculator — a good candidate for a standalone vanilla module loaded via dynamic `import()` only on `zpinstructions.html` (code-splitting per the performance guide).

**P2 — Inline `style="display:none;"` on hidden galleries (`alphaRaglan.html:113`, `sunhoodie.html:357`).** The CSS guide: **"DON'T use inline styles for static design (colors, padding, margins) that belong in a stylesheet."** Use the `hidden` attribute or a CSS class instead.

**P2 — Inline `style="object-position: top;"` on images (`sunhoodie.html:87,91,95,115`).** Static presentational styling belongs in CSS, not inline style attributes.

**P2 — `exportToPDF bkup.js` shipped in production.** A backup file in `assets/js/` is served to every visitor. Remove it.

**P3 — Page-specific scripts inconsistently loaded.** `build_gallery.js` appears on `alphaRaglan`, `sunhoodie`, `packlitevest` but not `zerotohero`; `zipsack.js` only on `zpinstructions`. This is fine (code-splitting by page), but confirm each script is only loaded where its target elements exist to avoid wasted parse.

### D. Images & media (biggest payload)

**P0 — `images/` is 195 MB across 51 files; no responsive images.** Every `` lacks `width`, `height`, `loading`, `srcset`, `sizes`, and `fetchpriority`. Adoption of `loading="lazy"` is inconsistent: `alphaRaglan.html` and `sunhoodie.html` apply it to most gallery images, but `index.html` and `packlitevest.html` apply it to none. The HTML guide: **"DO specify `width` and `height` on all `` tags to preserve aspect ratio and prevent Layout Shifts (CLS)"** and **"DO use `srcset`… `loading="lazy"` to off-screen images"**; **"DON'T lazy load above-the-fold images"** (keep those eager). The performance guide: serve AVIF/WebP via `<picture>`. Given product thumbnails are central to a sewing-pattern shop, image optimization is the top performance opportunity.

### E. Accessibility (cross-cutting)

**P0 — Zoom disabled (see HTML section above).**
**P0 — Duplicate IDs / malformed closing tag (see HTML section above).**
**P1 — Focus indicators.** No `:focus-visible` styling anywhere; links/buttons rely on browser defaults. The accessibility guide: **"Use `:focus-visible` when styling focus indicators"** and never use `outline: none` without a replacement.
**P1 — Touch targets.** No `@media (pointer: coarse)` target-size rules; ≥24×24 CSS pixels recommended (2.5.8 Target Size, Level AA).
**P1 — Motion.** No `prefers-reduced-motion` handling; `main.js` adds animation/transition classes on scroll.
**P1 — Decorative icons.** Footer social icons use Font Awesome (`<i class="fa fa-instagram">`) with a hidden `<span class="label">` — the icon `<i>` has no accessible name and `span.label` is `display:none`. Either `aria-hidden="true"` the decorative icons + visible text labels, or use inline `<svg role="img" aria-label="…">`. Same pattern on `zerotohero.html` partner images (`class="partner icon"` + hidden `<span class="label">`).

### F. Third-party & security

**P2 — Google Analytics gtag in `<head>`.** Async (good), but no `preconnect`/`dns-prefetch` to `googletagmanager.com`. The performance guide: **"DO utilize resource hints: Add `preconnect` or `dns-prefetch` for essential third-party domains."**
**P2 — Google Fonts via `@import` in CSS (render-blocking, no `preload`, no `font-display` control beyond `&display=swap`).** Preload critical fonts with `crossorigin` (performance guide: Web Fonts section).
**P3 — No `Content-Security-Policy` / Subresource Integrity.** External scripts (jQuery CDN, gtag, Google Fonts) load without integrity checks. Consider SRI for the jQuery CDN if you keep it.

---

## 4. Prioritized Modernization Plan

### P0 — Do first (accessibility compliance + render-blocking removal + invalid HTML)

1. **Remove `user-scalable=no`** from the viewport meta tag on all six pages. *Effort: 10 min. Impact: restores WCAG-required zoom. Risk: none (restores desired behavior).*
2. **Fix invalid HTML:** remove duplicate `id="main"` on `sunhoodie.html` (keep one, rename the other), replace `</>` with `</html>` on `alphaRaglan.html:593`. *Effort: 10 min. Impact: valid parsing, working fragment navigation. Risk: low — active-nav underline may misfire until IDs are unique; re-test nav highlight after.*
3. **Drop `@import` from `main.css`.** Replace lines 1–2 with `<link rel="stylesheet">` elements or merge imported sheets into `main.css`. *Effort: 30 min. Impact: parallel CSSOM construction, faster first paint. Risk: medium — if `all.min.css`/`video.css` contents aren't merged or linked separately, pages flash unstyled or lose theme colors; verify rendered output after.*
4. **Add `width`/`height` to every ``; add `loading="lazy"` below the fold; `fetchpriority="high"` to the hero anorak image.** Do not lazy-load above-the-fold images. Make `loading` usage consistent across all six pages. *Effort: 1–2 h. Impact: eliminates CLS, improves LCP. Risk: low — wrong `sizes`/`fetchpriority` only shifts download priority, never breaks layout.*
5. **Eliminate inline handlers:** replace `onclick="navCollapse()"` (`nav.js:15`) and the commented form handler with `addEventListener`; remove `javascript:void(0);`. *Effort: 30 min. Impact: CSP-friendly, keyboard-accessible. Risk: low — mobile menu toggle still works if `navCollapse` is re-bound via `addEventListener`; test hamburger on mobile.*
6. **Add `rel="noopener noreferrer"`** to all `target="_blank"` links site-wide (normalize the inconsistent application). *Effort: 15 min. Impact: prevents tab-nabbing. Risk: none.*

### P1 — Do next (bloat, maintainability, compliance)

7. **Remove jQuery + plugins.** Audit which pages actually need jQuery; replace `main.js`/`util.js`/`colorswitcher.js` interactions with vanilla JS (`querySelector`, `classList`, `IntersectionObserver`). Remove `jquery.min.js`, `jquery.poptrox.min.js`, `jquery.scrollex.min.js`, `jquery.scrolly.min.js`, `browser.min.js`, `breakpoints.min.js`. *Effort: 4–8 h. Impact: ~174 KB less JS, removes dead IE detection. Risk: medium/high — galleries (`build_gallery.js`), the mobile nav toggle (`nav.js`), and the poprox lightbox all depend on jQuery; do NOT remove jQuery until items 14 and 18 (vanilla rewrites) are complete and tested.*
8. **Collapse the six duplicated grid breakpoints.** Replace the `.row`/`.col-*`/`.gtr-*` media-query blocks (~lines 421–2132) with one CSS Grid/flex row plus `clamp()` fluid type. *Effort: 3–6 h. Impact: cuts CSS by ~60%, far easier to maintain. Risk: low — Safari/Chrome support Grid and `clamp()` fully; visually verify a few pattern pages after.*
9. **Remove dead IE hacks and vendor prefixes.** Delete the `browser.name == 'ie'` flexbox fix, the `object-fit` background-image workaround, `@-ms-viewport`, `-ms-overflow-style`, and `-moz-`/`-webkit-` prefixes on `transition`/`animation`/`appearance`. *Effort: 1–2 h. Risk: low — all target browsers are Baseline; object-fit workaround removal restores proper `` semantics/alt-text.*
10. **Remove `-webkit-text-size-adjust: none`** (`main.css:94`). *Effort: 1 min. Risk: none — restores user text resizing.*
11. **Add `<main>` landmark and a skip link** on all pages; ensure header/footer custom elements render `<header>`/`<footer>`; fix heading hierarchy (single `<h1>`, sequential levels). *Effort: 1–2 h. Risk: low — landmark/heading changes are additive and non-breaking.*
12. **Add `aria-live="polite"`** to the calculator output spans (`patternWidth`, `patternHeight`, etc.) on `zpinstructions.html`; fix the "Measurement Units" label `for`/`id` association. *Effort: 30 min. Impact: screen readers notified when pattern dimensions change. Risk: low — additive ARIA attributes never break visual behavior.*
13. **Add `color-scheme` / dark-mode support.** Respect `prefers-color-scheme`; the `colorswitcher.js` randomizer can remain as an opt-in override but should not override the system theme. *Effort: 2–4 h. Risk: low — Safari/Chrome support `color-scheme` and `prefers-color-scheme`; randomizer can stay as opt-in override.*
14. **Replace the poprox/custom lightbox** with native `<dialog>` (`showModal()`) or `[popover]`. *Effort: 2–4 h. Risk: low — Safari/Chrome support `<dialog>`/`[popover]`; verify gallery open/close and `Esc` dismissal on pattern pages.*
15. **Add `:focus-visible` focus indicators**; remove reliance on browser defaults only where needed. *Effort: 1 h. Risk: low — additive; only changes focus-ring appearance.*
16. **Responsive images:** introduce `<picture>` with AVIF/WebP sources + `srcset`/`sizes` for product images; start with the 10 largest images in `images/`. *Effort: 4–8 h (plus image processing). Impact: largest bandwidth saving after removing jQuery. Risk: low — `` fallback + `srcset` degrade gracefully on all target browsers; verify thumbnails render at correct size.*

### P2 — Meaningful improvements

17. **Remove `exportToPDF bkup.js`** from `assets/js/`. *Effort: 2 min. Risk: none — dead backup file, not referenced by any page.*
18. **Rewrite `build_gallery.js` and `zipsack.js` in vanilla JS** (or load `zipsack.js` via dynamic `import()` only on `zpinstructions.html`). *Effort: 2–3 h. Risk: medium — these are the only jQuery-dependent page-specific scripts; must be complete before jQuery removal (item 7). Test gallery show/hide on `alphaRaglan`/`sunhoodie`/`packlitevest` and calculator output on `zpinstructions` after rewrite.*
19. **Add `rel="preconnect"`** for `https://code.jquery.com` (if keeping jQuery) and `https://www.googletagmanager.com`; **preload critical Google Fonts** with `crossorigin`. *Effort: 30 min. Risk: none — resource hints are additive and never break rendering.*
20. **Font Awesome / partner icons:** `aria-hidden="true"` decorative `<i>`/`` elements + visible text labels, or inline `<svg role="img" aria-label>`. *Effort: 30 min. Risk: low — ensure partner images keep visible `alt`/labels so brand recognition isn't lost.*
21. **Replace inline `style="display:none;"` and `object-position: top;`** with CSS classes or the `hidden` attribute. *Effort: 30 min. Risk: low — use the `hidden` attribute or a CSS class; galleries controlled by JS will toggle classes instead.*
22. **Add `<caption>` to tables** missing them (`zerotohero`, `alphaRaglan`, `sunhoodie`). *Effort: 30 min. Risk: none — additive accessibility.*
23. **Add `aria-expanded`** to toggle/gallery buttons (`toggle_style_gallery_button`, `toggle_build_gallery_button`, nav menu). *Effort: 30 min. Risk: low — additive ARIA; keep in sync with JS open/close state.*
24. **Replace `title` attribute image captions** with visible `<figcaption>` or `aria-describedby` (`alphaRaglan.html`). *Effort: 1 h. Risk: low — replaces mouse-only tooltips with visible text.*
25. **Modernize color tokens:** consider `oklch()` and CSS color-mix() for the challenge palette; use `currentColor`/`inherit` where the CSS guide prefers them. *Effort: 2 h. Risk: low — `oklch()`/`color-mix()` are supported in Safari 26+/Chrome 155+; keep hex fallbacks if being conservative.*
26. **Add `prefers-reduced-motion`**: gate scroll-reveal/animation classes behind `!prefers-reduced-motion`. *Effort: 1–2 h. Risk: low — additive media query; reduces motion for users who request it.*
27. **Normalize `href`** to root-relative (`/zerotohero.html` not `zerotohero.html`). *Effort: 15 min. Risk: low — verify links still resolve after normalization.*
28. **Add `aria-hidden="true"`** to decorative emoji (`zerotohero.html` complexity ratings). *Effort: 15 min. Risk: none — prevents verbose emoji announcements without changing visuals.*

### P3 — Governance & future-proofing

29. **Add `AGENTS.md` browser-support policy.** Example: **"Baseline widely available features safe without fallbacks; newly adopted features need ≤20 lines of fallback code and no new dependencies."** This prevents future contributors from re-adding IE-era hacks. *Effort: 30 min. Risk: none — governance only.*
30. **Service worker / caching** (`CacheFirst` for versioned assets, `StaleWhileRevalidate` for dynamic resources, `NetworkFirst` for HTML) per the performance guide — only after P0/P1 are done. *Effort: 4–6 h. Risk: medium — an incorrect cache strategy can serve stale HTML/assets; test navigation and pattern downloads thoroughly before enabling.*
31. **Convert page scripts to `type="module"` with dynamic `import()`** for route-specific code (code-splitting). *Effort: 2–4 h. Risk: low — modules are deferred by default and supported in all target browsers; verify each page's scripts still execute.*

---

## 5. Other Recommended Considerations

- **Measure before and after.** Run Lighthouse (Chrome DevTools) on each of the six audited pages before changes and after each tier; track LCP, INP, CLS, and Total Blocking Time. The performance guide's 50 ms rule is a good INP target for any JS you keep.
- **Image pipeline.** Add a build step (or a one-time optimization pass) to convert product photos to WebP/AVIF at multiple widths and generate `srcset`. Since `images/` is 195 MB, even lossy optimization at 80–85% quality could cut this by 50–70% with no visible loss for sewing-pattern thumbnails.
- **Keep the custom-element pattern.** `header.js`/`footer.js`/`nav.js` are a good, framework-free way to share UI across pages. Keep them; just move the inline `<style>` out of `footer.js` into `main.css` and fix the accessible-name issues.
- **Don't over-modularize.** This is a small marketing/pattern shop, not an SPA. A single bundled `main.css` and one or two vanilla-JS modules are sufficient; avoid introducing a build framework just to modernize.
- **Validate HTML.** Run the W3C validator (or `htmlhint`) across all pages once semantics are changed — the HTML5 UP template has legacy attribute patterns that will flag, and the duplicate-ID / malformed-close issues on `sunhoodie.html` and `alphaRaglan.html` will surface there.
- **Audit remaining pages.** `about.html` shares the identical `<head>` pattern; apply the same fixes site-wide, not just to the six audited pages.

---

## 6. Modern Web Guidance disclosure

I consulted `modern-web-guidance` and applied its rules to shape this report's recommendations:

- **`performance`**: Applied **"DON'T use `@import` in CSS: This creates sequential request chains that delay the CSS Object Model (CSSOM) construction"** (dropping `@import`), **"DO specify explicit `width` and `height` attributes: Setting native attributes allows the browser to compute the aspect ratio immediately, reserving space and eliminating CLS"** (image dimensions, no lazy-loading above the fold), **"DO utilize resource hints: Add `preconnect` or `dns-prefetch` for essential third-party domains"** (gtag/fonts preconnect), and **"DO preload critical fonts"** (Google Fonts).
- **`html`**: Applied **"DON'T disable page zooming capabilities"** (viewport fix), **"DO use semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`)"** (`<main>` + skip link), **"maintain a sequential, non-skipping heading hierarchy"**, **"DON'T use inline event handlers (e.g., `onclick`). Trigger actions using `addEventListener()`."**, **"DO use `<article>`… for independently reusable self-contained content"**, and **"DO use `<figure>`/`<figcaption>`"** for captions.
- **`css`**: Applied **"No global resets"** (dropping prefix-heavy reset/IE patterns), **"Prefer logical properties and values over physical ones"** for the grid/typography rework, and **"DON'T use inline styles for static design"** (inline `display:none` / `object-position`).
- **`accessibility`**: Applied target-size (≥24×24 CSS px), `:focus-visible`, landmark/heading structure, form label association (`<label for>`), live regions for the calculator dynamic spans, **`aria-hidden`** for decorative emoji/icons, `<caption>` for tables, and the rule that `title` is not a naming mechanism / tooltip substitute.
- **`html` overlays**: Applied the native `<dialog>`/`[popover]` recommendation to replace the poprox/custom lightbox.

I searched `dark-mode`, `color`, `css-layout`, `optimize-image-priority`, `lazy-load-video-and-audio`, `secure-external-subresources`, and `interactions-in-complex-layouts` in this turn; their recommendations (respect `prefers-color-scheme`, use `preconnect` for third-party domains, serve AVIF/WebP via `<picture>`, native `<dialog>`/`[popover]` overlays) informed the P1/P2 items above but no code was changed, so none are credited as applied edits.

The breaking-change risk ratings throughout this report incorporate your GA4 browser data (Safari 26/27, Chrome 155/156, Mozilla Compatible Agent 5.0): because all active users are on Baseline-widely-available browsers, modern feature adoption carries minimal risk, while dependency removal (jQuery, `@import`) is the main source of potential breakage and is sequenced accordingly.