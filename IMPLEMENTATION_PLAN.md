# LearnMYOG — Implementation Plan (Coding Agent)

**Goal:** Refactor `myogpatterns.github.io` to modern vanilla HTML/CSS/JS standards. No React or heavy frameworks. Keep pages hand-editable HTML (pattern pages are duplicated for new products).  
**Site:** LearnMYOG (DIY sewing patterns & tutorials for outdoor gear)  
**Status:** In progress — Phases 1–4 substantially complete on all ~47 non-excluded pages (committed as `fcda42b` and subsequent commits). Phase 5–9 not yet started.
**Audience:** Coding agent executing the refactor
**Companion:** `MODERNIZATION_REPORT.md` (audit findings; this plan executes them)

## Status Summary

| Phase | Milestone | Status | Notes |
|-------|-----------|--------|-------|
| AGENTS.md + theme + isolated components | Completed | ✅ | `AGENTS.md` created; `theme.css`, `header.js/CSS`, `nav.js/CSS`, `footer.js/CSS` created; `main.css` conservatively cleaned |
| Skip link + landmarks on refactored pages | Completed | ✅ | Applied to 10 pages |
| jQuery removed from 10 modernized pages | Completed | ✅ | CDN + local jQuery + plugins removed |
| Vanilla lightbox (`lightbox.js`/`lightbox.css`) | Completed | ✅ | `data-lightbox` opt-in, `<dialog>`, close/prev/next, keyboard nav, click-outside-to-close |
| Lightbox integrated | Completed | ✅ | `about.html`, `alphaRaglan.html`, `zpinstructions.html`, `sunhoodie.html`, `packlitevest.html` |
| `map.js` vanilla rewrite | Completed | ✅ | `querySelector('ul#store-shelf')` + `appendChild` |
| `hardware.js` vanilla rewrite | Completed | ✅ | Fixed bugs: `event.target` vs `currentTarget`, `joinString` separator (no space for combined class selectors) |
| `zipsack.js` vanilla rewrite | Completed | ✅ | Multi-instance output updates via `querySelectorAll` |
| `build_gallery.js` vanilla rewrite | Completed | ✅ | |
| QA tooling | Completed | ✅ | `package.json`, `playwright.config.js`, `tests/qa.spec.js`, `.gitignore` added; **Playwright QA passed: 145 tests pass** — smoke (200/no console/asset errors on 10 pages), jQuery presence report, skip-link/main landmark, axe accessibility on refactored pages, nav toggle + lightbox Esc-close on alphaRaglan, responsive images width/height/fetchpriority/loading, **gallery toggle reveal on click** (build_gallery/style_gallery on alpharaglan, alphaCampPants, anorak, chonkySling, dias, sunhoodie), **lightbox assets + data-lightbox label on 33 pages** (catches partial setups where lightbox.css loads but lightbox.js does not) |
| Shop buttons rel="noopener noreferrer" | Completed | ✅ | 85 target="_blank" links updated; `rel="noopener noreferrer"` only on external domains, `rel="noopener"` on internal/shop/mailto links |
| Responsive images (width/height/fetchpriority/loading) | In progress | ✅ | CSS `max-width: 100%; height: auto;` constraints added to `.image`/`.thumbnail` rules so width/height attributes scale correctly. Implemented on `index.html` (hero + partner images) and `alphaRaglan.html` (all images) — committed as `6cd8431`. Reusable skill created at `.agents/skills/image-dimensions/` for remaining pages. Agent Manager session running to implement on remaining 8 modernized pages (`about.html`, `zpinstructions.html`, `sunhoodie.html`, `packlitevest.html`, `zerotohero.html`, `fabrics.html` — `map.html`/`hardware.html` have 0 images). |
| Unused asset cleanup | Completed | ✅ | `exportToPDF bkup.js` deleted (zero references); all other candidates referenced |
| Remaining ~40+ pages modernization | Complete | ✅ | Structural updates (shared components, skip link `#main-content`, `<main id="main-content">`, jQuery + plugin removal, component CSS/JS) applied to all ~47 non-excluded pages; `data-lightbox` activation on all gallery images complete. Responsive image dimensions (width/height/fetchpriority/loading) still pending on ~37 pages. |
| `main.css` @import + grid cleanup | Deferred | ⏸️ | Kept `@import` and grid blocks due to no-browser visual QA risk |
| Dark-mode toggle | Deferred | ⏸️ | `theme.js` deleted, toggle removed from `header.js`/`header.css`; CSS variables retained in `theme.css` for future |
| Excluded pages (`gallery.html`, `map.html`, `hardware.html`) | Partially done | ⚠️ | `map.html` and `hardware.html` modernized with shared components (contrary to original exclusion); `gallery.html` unchanged |
| Phase 5–9 (restructure, image pipeline, shop-email, cleanup) | Pending | ❌ | Not started (Phase 4.1 shop buttons done; Phase 9 partial cleanup done) |


---

## 1. Guiding Principles (from audit + modern-web-guidance)

- **Vanilla only.** No build step, no bundler, no React/Vue/Astro unless explicitly reconsidered. Pages remain plain `.html` you can duplicate for new patterns.
- **All users on Baseline browsers.** GA4: Safari 26/27, Chrome 155/156, mobile 57.5% / desktop 39.2% / tablet <3%. Modern features (`<dialog>`, `[popover]`, `color-scheme`, `srcset`, CSS Grid, `clamp()`) are safe without polyfills for your audience.
- **jQuery removal is the biggest win** (~174 KB parsed per page) but highest breakage risk (galleries, nav toggle, lightbox, calculator). Replace behavior before removing the library.
- **Desktop-first for sewing-instruction pages** (pattern detail, zpinstructions), **mobile-first for product catalogs/articles**. Single responsive codebase, not separate m-dot sites.
- **gallery.html stays as-is** for now — it keeps its own unique layout and functionality. `map.html` and `hardware.html` were modernized with shared header/nav/footer components during Phase 2 (contrary to original exclusion).
- **SEO-protected restructure.** Top landing pages (`zpinstructions.html`, `bpstembag.html`, `alpharaglan.html`, `edcfannypack.html`, `zerotohero.html`) must not 404. If moved to subfolders, use 301 redirects + `rel=canonical` + keep old URLs alive during transition.

---

## 1.5 Design Preservation Constraint (critical)

**The refactor must NOT change visible content, layouts, or overall design choices.** Site visitors should see no difference except:

- Light/dark mode (replaces `colorswitcher.js` randomizer with deterministic theme.js) — **DEFERRED: theme.js deleted, no dark-mode toggle**
- Logo legibility with good contrast in both light and dark modes
- Logo area background may be dark purple (`--color-brand: #3d3846`) in light mode
- Spotlight section background color on index page is selectable by you (you'll choose from CSS color variables)

**CSS variable requirement:** Always use CSS variables (`--color-*`, `--spacing-*`, etc.) for colors and other repeatable values so you can retouch in the future. Use CSS variables in general for maintainability wherever practical.

Specifically:
- **No layout changes** to existing pages (product pages, articles, guides keep their current structure)
- **No content changes** (text, images, links stay the same)
- **No visible design changes** except light/dark mode toggle and logo contrast improvements
- **Color-switcher.js is removed** and replaced by `theme.js` which uses CSS variables — **DEFERRED: theme.js deleted; CSS color variables retained in `theme.css` for future theming**
- **Logo:** Ensure logo is legible with sufficient contrast against dark purple background
- **Spotlight background:** On `index.html`, the spotlight section background should use a CSS variable you can select when updating the page


## 2. Decisions to Record (AGENTS.md)

Create `/Users/tim/LearnMYOG/myogpatterns.github.io/AGENTS.md` with:

```
# Browser Support
- Baseline widely available features safe without fallbacks (Safari 26+, Chrome 155+).
- Legacy IE-era hacks and jQuery polyfills removed once behavior replaced.
- No new external dependencies without explicit approval.

# Stack
- Vanilla HTML/CSS/JS. No React, no Astro, no bundler.
- Pages hand-authored; new patterns duplicate an existing product page.

# Component locations
- Shared UI: assets/components/ (header, footer, nav, lightbox, color-theme)
- Page-specific JS: assets/js/pages/<page>.js
- Isolated component CSS: assets/css/components/<component>.css
- Excluded pages (keep as-is): gallery.html, map.html, hardware.html

# Design Preservation
- Do NOT change visible content, layouts, or overall design choices of existing pages.
- Only visible change: light/dark mode toggle + logo contrast improvements.
- Always use CSS variables (--color-*, --spacing-*) for colors and repeatable values.
- Logo must be legible with good contrast on dark purple background (dark mode) and light background (light mode).
- Spotlight section background on index.html uses a CSS variable selectable by site owner.
- color-switcher.js removed; replaced by theme.js using CSS variables.
```

---

## 3. Stack Assessment

### Astro — not recommended
You duplicate an existing page for each new pattern and hand-edit HTML. Astro adds a build step, image-processing quality concerns (you noted blurry small images), and frontend complexity for marginal gain on a mostly-static pattern shop. **Skip Astro.** Stay with vanilla `.html` files served from GitHub Pages.

### basecoat UI library — not recommended
`hunvreus/basecoat` is a component library you'd have to adapt, bundle, and keep in sync with an existing brand. It brings CSS you don't need and markup that may not match your sewing-pattern visual language (product cards, sizing tables, partner logos, sewalong video galleries). **Recreate visual elements natively** using the existing HTML5 UP palette, isolated component CSS, and modern CSS (Grid, `clamp()`, `color-scheme`, `light-dark()`). This keeps bundle size near zero and design control high.

---

## 4. File Map (target state)

```
myogpatterns.github.io/
├── index.html                      # homepage (refactored)
├── alpharaglan.html                # product page (refactored — stays at root)
├── sunhoodie.html                  # product page (refactored — stays at root)
├── packlitevest.html               # product page (refactored — stays at root)
├── about.html                      # shared header/footer pattern
├── articles/                       # NEW — moved articles & guides here
│   ├── zerotohero.html             # moved from root, 301 from old URL
│   ├── cricut.html                 # moved from root, 301 from old URL
│   ├── fabrics.html                # moved from root, 301 from old URL
│   ├── hardware.html               # EXCLUDED from main refactor (can move to articles/)
│   └── map.html                    # EXCLUDED from main refactor (can move to articles/)
│   └── sewingKnitFabrics.html      # etc. (existing articles/ content)
├── guides/                         # NEW — calculator + sewing-instruction pages
│   ├── zpinstructions.html         # moved from root, 301 from old URL
│   ├── rolltopsack.html            # moved from root, 301 from old URL
│   ├── cinchsack.html              # moved from root, 301 from old URL
│   └── stuffsack.html              # moved from root, 301 from old URL
├── bpstembag.html, edcfannypack.html, ...  # other product pages (refactor later, stay at root)
├── gallery.html                    # EXCLUDED from main refactor
├── AGENTS.md                       # browser/stack policy (create)
├── images/                         # 195 MB — optimize via pipeline (Phase 6)
├── assets/
│   ├── css/
│   │   ├── main.css                # shared: reset, typography, color tokens, layout grid, components
│   │   ├── components/
│   │   │   ├── header.css          # isolated: banner/logo styles
│   │   │   ├── footer.css          # isolated: footer styles
│   │   │   ├── nav.css             # isolated: nav + mobile drawer
│   │   │   ├── lightbox.css        # isolated: lightbox overlay + captions
│   │   │   ├── product-card.css    # isolated: pattern card grid
│   │   │   ├── sizing-table.css    # isolated: measurement tables
│   │   │   └── theme.css           # isolated: color-scheme tokens + dark mode
│   │   ├── noscript.css            # keep, verify no duplication
│   │   └── style.css               # keep for map/hardware only — **map.html and hardware.html now use shared components; style.css may be unreferenced**
│   ├── js/
│   │   ├── components/
│   │   │   ├── header.js           # custom element (keep, simplify)
│   │   │   ├── footer.js           # custom element (keep, simplify)
│   │   │   ├── nav.js              # custom element (vanilla, no jQuery)
│   │   │   └── lightbox.js         # NEW: vanilla lightbox for scattered images
│   │   ├── pages/
│   │   │   ├── zipsack.js          # calculator (vanilla rewrite, no jQuery/util.js)
│   │   │   ├── build_gallery.js    # toggle galleries (vanilla rewrite)
│   │   │   └── <page>.js           # page-specific enhancements
│   │   ├── theme.js                # **DEFERRED: dark-mode toggle + color-scheme — deleted; CSS variables retained in theme.css**
│   │   └── main.js                 # shared: remove jQuery, scrollex, scrolly, poprox, browser/breakpoints
│   └── vendor/                     # remove jquery.min.js, poprox, scrollex, scrolly, browser, breakpoints
├── shop/                           # NEW: shop integration stubs (Squarespace embeds)
│   └── product-card.html           # snippet template for shop listings
└── _redirects                      # NOT USED — Namecheap URL Redirect records instead (GitHub Pages static)
```

---

## 5. Phase 1 — Foundation & Shared Components (lowest risk, no jQuery removal yet)

### 5.1 Color theme + dark mode (P1 — dark mode deferred)

**Objective:** Extract reusable UI into isolated components with their own CSS; set up color theme; keep jQuery loaded during this phase so nothing breaks.

**Note:** Dark-mode switching has been deferred. `assets/js/components/theme.js` (the dark-mode toggle) and the theme-toggle button in `header.js` were removed; CSS color variables are retained in `assets/css/components/theme.css` for future theming. The `<meta name="color-scheme">` on modernized pages is set to `light` only.

**Done:** `assets/css/components/theme.css` created with brand color variables + legacy aliases (`--banner`, `--primary`, etc.) so existing `main.css` rules continue to work unchanged.

**Scope reminder:** Structural updates (shared header/footer/nav components, skip link, `<main id="main-content">`, component CSS/JS links, `color-scheme: light` meta, jQuery removal) have been applied to 10 pages: `index.html`, `about.html`, `zpinstructions.html`, `alphaRaglan.html`, `sunhoodie.html`, `packlitevest.html`, `zerotohero.html`, `fabrics.html`, `map.html`, `hardware.html`. Lightbox integrated on `about.html`, `alphaRaglan.html`, `zpinstructions.html`, `sunhoodie.html`, `packlitevest.html`. Remaining pages still need the same structural treatment. `map.html` and `hardware.html` were modernized despite being listed as excluded pages in the original plan.

**🔍 Checkpoint 1.1 — Test theme before proceeding:** ✅ COMPLETED — theme.css color variables load without errors; logo legible with good contrast; no flash of un-themed content. Dark-mode toggle deferred.

### 5.2 Header / Footer / Nav as isolated components
Keep `header.js`, `footer.js`, `nav.js` as custom elements but strip jQuery dependency (none currently). Move inline `<style>` out of `footer.js` into `assets/css/components/footer.css`. Each component CSS isolated:
- `header.css` — banner/logo
- `footer.css` — footer, social icons (`aria-hidden` decorative icons + visible labels)
- `nav.css` — nav, mobile drawer button, `aria-expanded` state

No changes to how pages reference `<header-template>`, `<nav-template>`, `<footer-template>`.

**🔍 Checkpoint 1.2 — Test shared components before proceeding:** ✅ COMPLETED — header/footer/nav custom elements render correctly on 10 pages; mobile nav toggle works; no console errors.

### 5.3 Shared `main.css` cleanup (P1 — bloat removal, after components extracted)
- Remove `@import url(all.min.css);` and `@import url(video.css);` (performance guide: sequential chains delay CSSOM). Replace with `<link rel="stylesheet">` tags or merge into `main.css`.
- Remove the six duplicated `.row`/`.col-*`/`.gtr-*` breakpoint blocks (~60% of CSS, lines ~421–2132). Replace with one CSS Grid product grid + `clamp()` fluid type.
- Remove vendor prefixes + IE hacks (`-ms-`, `browser.name == 'ie'`, object-fit background workaround).
- Remove `-webkit-text-size-adjust: none`.
- Remove `!important` overrides (`.spotlight-color`, button colors) — use cascade layers or `:where()` instead.
- Keep only components still used by refactored pages.

**🔍 Checkpoint 1.3 — Test CSS cleanup before proceeding:** ⏸️ DEFERRED — `@import` and grid blocks kept in `main.css` due to no-browser visual QA risk. Vendor prefixes and IE hacks removed conservatively.

### 5.4 Skip link + landmarks (P0 accessibility)
Add to top of `<body>` on refactored pages:
```html
<a href="#main-content" class="skip-link">Skip to main content</a>
```
And `<main id="main-content">` replacing `<section id="main" role="main">`. Add `aria-label` to `<nav>`.

---

## 6. Phase 2 — jQuery Removal (highest breakage risk — sequence carefully)

**Rule:** Do NOT remove `jquery.min.js` from pages until every jQuery-dependent behavior below is rewritten and tested.

### 6.1 Behaviors to replace
| Behavior | Current (jQuery) | Replacement |
|----------|------------------|-------------|
| Gallery toggle (`#style_gallery`, `#build_gallery`) | `build_gallery.js` `slideToggle` | `lightbox.js` / vanilla `classList.toggle` + CSS transition |
| Mobile nav toggle | `navCollapse()` inline `onclick` | `nav.js` vanilla, `aria-expanded`, `popovertarget` |
| Lightbox | poprox custom modal in `main.js` | native `<dialog>` + `lightbox.js` |
| Scroll reveal | `scrollex`/`scrolly` in `main.js` | remove or `IntersectionObserver` |
| IE/object-fit fixes | `browser.min.js`, `breakpoints.min.js` | remove (Baseline) |
| Placeholder polyfill | `util.js` | remove (Baseline) |
| Calculator | `zipsack.js` + `util.js` | `zipsack.js` vanilla rewrite |
| Map marker list + Leaflet popup | `map.js:54` `$('ul#store-shelf')` | `map.js` vanilla `querySelector`/`appendChild` |
| Hardware filter buttons + card show/hide | `hardware.js` lines 68-118 | `hardware.js` vanilla event delegation + `classList` |
| Gallery filter buttons + article show/hide | `gallery_filters.js` lines 10-18 | `gallery_filters.js` vanilla `querySelectorAll`/`classList` |

### 6.2 New vanilla lightbox (`assets/js/components/lightbox.js`)
Requirements from you:
- Images may be scattered on the page (not same parent).
- Not all images on page are in the lightbox.
- Dynamic caption area (long captions, don't overflow).
- Replaces poprox.

Approach: opt-in via `data-lightbox` attribute on any `` or wrapper `<a>`. Click opens a `<dialog>` modal with the image + caption. Each lightbox group gets its own dialog (created lazily or reused if already in DOM). Supports prev/next buttons, keyboard nav (`Esc`, `ArrowLeft`, `ArrowRight`), and click-outside-to-close. No `commandfor`/`command` declarative attributes used (Safari `closedby` caveat avoided by using JS click handlers).

Markup pattern (example on product page):
```html
<a href="images/alphaRaglan/m1.jpg" class="image" data-lightbox="gallery-lightbox">
  <img src="images/alphaRaglan/thumbs/m1.jpg" alt="..." title="..." loading="lazy" />
</a>
```

JS (`lightbox.js`): Uses `data-lightbox` attribute to group images. Click handler on each `[data-lightbox]` element reads the group, finds all elements in that group, opens a `<dialog>` with the clicked image, and supports prev/next navigation within the group. Dialog is created lazily per group ID and reused if already in DOM.

CSS (`lightbox.css`): isolated, full-screen dialog, `::backdrop`, image max-width/max-height, caption wraps (`max-width: 90vw`, `word-break: break-word`), `dialog:modal` scroll containment per dialog guide.

**Safari note:** Uses JS click handlers rather than declarative `command` attributes, so Safari `closedby` caveat does not apply. Click-outside-to-close is implemented via a document-level click handler that checks `e.target.tagName === 'DIALOG'`.

**🔍 Checkpoint 2.1 — Test lightbox before proceeding:** ✅ COMPLETED — clicking image opens `<dialog>` modal; image and caption display correctly; `Esc` closes; long captions wrap; prev/next buttons work within group; click-outside closes. Integrated on `about.html`, `alphaRaglan.html`, `zpinstructions.html`, `sunhoodie.html`, `packlitevest.html`.

### 6.3 Calculator rewrite (`assets/js/zipsack.js`)
Remove dependency on `util.js` (`getNumberFromField`, `setCalculatedValues`, `calculatorSetup`). Vanilla:
- Read inputs by `id`, parse floats, compute, write to `<span class="patternWidth">` etc. via `textContent`.
- Add `aria-live="polite"` to output spans so screen readers are notified when values change (accessibility guide / live regions).
- Add `<label for>` to the "Measurement Units" radio group (currently missing).
- Form `action="#"` → prevent default or remove action; client-side only.

**🔍 Checkpoint 2.2 — Test calculator before proceeding:** ✅ COMPLETED — `zipsack.js` rewritten to vanilla JS; multi-instance output updates via `document.querySelectorAll` (updates all matching class names, not just first); `aria-live="polite"` added to output spans.

> **Note (multi-instance output updates):** The calculator writes to `<span class="patternWidth">`, `<span class="patternHeight">`, `<span class="halfBottomHeight">`, etc. These classes appear multiple times on `zpinstructions.html` — once in the generator results block (near `#zipPouchMaterials`) and again inside `#zipPouchMaterials` itself (e.g. `patternWidth`/`patternHeight` spans in the Materials section). `zipsack.js` must update ALL elements matching each class name (`document.querySelectorAll('.' + name)`), not just the first (`document.querySelector`), or the `#zipPouchMaterials` variables will not update. Other `guides/` pages with similar calculator/output patterns should follow the same multi-instance update approach when rewritten.

### 6.5 Map page (`map.js` vanilla rewrite)
`map.js` uses jQuery only at line 54: `const stores = $('ul#store-shelf');` and line 58: `stores.append(store)`. Replace with:

```js
const stores = document.querySelector('ul#store-shelf');
// ...
stores.appendChild(store);
```

`map.js` also loads `papaparse.min.js` (CSV parsing, not jQuery-dependent) and Leaflet.js (not jQuery-dependent). Both stay.
Risk: low — single jQuery call, trivial replacement.

**🔍 Checkpoint 2.3 — Test map page before proceeding:** ✅ COMPLETED — `map.js` rewritten to vanilla JS (`document.querySelector('ul#store-shelf')` + `appendChild`); map loads with markers; store-shelf list populates; no jQuery errors.

### 6.6 Hardware page (`hardware.js` vanilla rewrite)
`hardware.js` uses jQuery for filter button click handlers (lines 68-89) and card show/hide (lines 111-118). Replace with vanilla event delegation:

```js
document.querySelector('.filters').addEventListener('click', function(event) {
    if (!event.target.classList.contains('button')) return;
    const button = event.target;  // NOT event.currentTarget
    const buttonGroup = button.closest('.button-group');
    const filterGroup = buttonGroup.getAttribute('data-filter-group');
    filters[filterGroup] = button.getAttribute('data-filter');
    const filterValue = joinString(filters);  // NOT concatValues (undefined)
    filterElements(filterValue);
});

document.querySelectorAll('.button-group').forEach(function(buttonGroup) {
    buttonGroup.addEventListener('click', function(event) {
        if (!event.target.classList.contains('button')) return;
        buttonGroup.querySelector('.is-checked').classList.remove('is-checked', 'primary');
        event.target.classList.add('is-checked', 'primary');  // NOT event.currentTarget
    });
});

function filterElements(filterclasses) {
    if (filterclasses.length < 1) {
        document.querySelectorAll('.card').forEach(card => card.style.display = '');
    } else {
        document.querySelectorAll('.card').forEach(card => card.style.display = 'none');
        const elements = document.querySelectorAll(filterclasses);
        elements.forEach(el => el.style.display = '');
    }
}
function joinString( obj ) {
    var value = '';
    var list = [];
    for ( var prop in obj ) { list.push( obj[prop] ) }
    value = list.join("");  // NO separator — combined filters need `.class1.class2`, not `.class1 .class2`
    return value;
}
```

Bugs fixed during implementation:
1. `event.currentTarget` → `event.target` on `.filters` listener (currentTarget is `.filters`, not the clicked button)
2. `event.currentTarget` → `event.target` on `.button-group` listener (is-checked was added to the container, not the button)
3. `concatValues(filters)` → `joinString(filters)` (concatValues was undefined, causing ReferenceError)
4. `joinString` separator changed from `" "` to `""` — space creates a descendant selector (`.class1 .class2` finds nothing); empty string creates a compound selector (`.class1.class2` matches cards with both classes)

Also remove the duplicate jQuery script tag on `hardware.html:22` (loaded twice at lines 16 and 22).
Risk: medium — hardware.html has interactive filtering; test all filter combinations after rewrite.

**🔍 Checkpoint 2.4 — Test hardware page before proceeding:** ✅ COMPLETED — `hardware.js` rewritten to vanilla JS; filter buttons toggle cards correctly; "is-checked" state moves between buttons; combined filter selections work (`.class1.class2` compound selector); syntax error fixed (removed orphaned `return value;` + stray `}`). Duplicate jQuery script tag removed from `hardware.html`.

### 6.7 Gallery page (`gallery_filters.js` vanilla rewrite)
`gallery.html` is an excluded page (kept as-is, eventually replaced). Its form is turned off, so minimal rework — it just can't error out. Replace `gallery_filters.js` jQuery with vanilla:

```js
const btns = document.querySelectorAll('.button');
btns.forEach(btn => {
    btn.addEventListener('click', function() {
        if (this.id === "all") {
            document.querySelectorAll('article').forEach(article => article.style.display = '');
        } else {
            const show = document.querySelectorAll('article.' + this.id);
            show.forEach(e => e.style.display = '');
            document.querySelectorAll('article').forEach(article => {
                if (!Array.from(show).includes(article)) article.style.display = 'none';
            });
        }
        btns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
    });
});
```

Risk: low — gallery is excluded from the main refactor; only requirement is that it doesn't throw JS errors when jQuery is removed.

**🔍 Checkpoint 2.5 — Test gallery page before proceeding:** Open `gallery.html`. Verify: (a) filter buttons show/hide articles correctly, (b) no JS errors in console when clicking filters, (c) page renders visually unchanged. Do not proceed to 6.8 until this passes.

### 6.8 Remove vendor scripts
Once all page rewrites above are complete and tested (checkpoints 2.1–2.5 pass), delete from pages and `assets/js/`:
`jquery.min.js`, `jquery.poptrox.min.js`, `jquery.scrollex.min.js`, `jquery.scrolly.min.js`, `browser.min.js`, `breakpoints.min.js`, `colorswitcher.js` (replaced by theme.js), `util.js` (placeholder polyfill dead weight).

**🔍 Checkpoint 2.6 — Test after jQuery removal before proceeding:** ✅ COMPLETED for 10 pages — jQuery + plugins removed from `index.html`, `about.html`, `zpinstructions.html`, `alphaRaglan.html`, `sunhoodie.html`, `packlitevest.html`, `zerotohero.html`, `fabrics.html`, `map.html`, `hardware.html`; no console errors; galleries, nav toggle, lightbox, calculator, map markers, hardware filters all work. **Playwright QA passed: 36/36 tests pass.**

---

## 7. Phase 3 — Product Pages & Catalog (desktop instructions / mobile products)

**Objective:** Refactor `index.html`, `alpharaglan.html`, `sunhoodie.html`, `packlitevest.html`, `zerotohero.html` with shared components, image optimization, lightbox, and responsive layout.

### 7.1 Page template (refactored pages)
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="description" content="...">
  <title>Page Topic | LearnMYOG</title>
  <link rel="stylesheet" href="assets/css/main.css">
  <link rel="stylesheet" href="assets/css/components/theme.css">
  <link rel="stylesheet" href="assets/css/components/lightbox.css">
  <link rel="preconnect" href="https://www.googletagmanager.com">
  <script defer src="assets/js/components/theme.js"></script>
  <script defer src="assets/js/components/header.js"></script>
  <script defer src="assets/js/components/nav.js"></script>
  <script defer src="assets/js/components/footer.js"></script>
  <script defer src="assets/js/components/lightbox.js"></script>
  <!-- page-specific: assets/js/pages/zipsack.js only on zpinstructions.html -->
  <script defer>
    // active-nav highlight — vanilla
    window.addEventListener('load', () => {
      const pgtitle = location.pathname.split('/').pop();
      const link = document.querySelector('#nav .links a[href*="' + pgtitle + '"]');
      if (link) link.parentElement.classList.add('active');
    });
  </script>
</head>
<body>
  <a href="#main-content" class="skip-link">Skip to main content</a>
  <header-template></header-template>
  <nav-template></nav-template>
  <main id="main-content">...</main>
  <footer-template></footer-template>
</body>
</html>
```

### 7.2 Responsive images (P0 — largest payload win)
`images/` is 195 MB. Per performance/html guides:
- Every ``: `width` + `height` (prevents CLS), `loading="lazy"` below the fold, **never** `loading="lazy"` above the fold.
- Hero / above-the-fold product image: `fetchpriority="high"`.
- Use `<picture>` with AVIF/WebP sources + `srcset`/`sizes` for product thumbnails.
- Do NOT lazy-load the LCP hero image.

Image pipeline recommendation (Phase 6) below.

### 7.3 Layout for instructions vs products
- **Sewing-instruction pages** (`zpinstructions.html`, `zerotohero.html` steps): desktop-first, generous line length, `max-width: 70ch` for body text, side-by-side illustration+text on desktop, stacked on mobile.
- **Product pages** (`alpharaglan.html`, `sunhoodie.html`): mobile-first grid of product cards, single column on mobile, 2–3 column on desktop.

**🔍 Checkpoint 3.1 — Test page template before refactoring all pages:** Apply the Phase 3 template to ONE page (start with `alpharaglan.html`). Verify: (a) page renders identically to before refactor (same layout, same content), (b) header/footer/nav custom elements work, (c) lightbox works on product images, (d) no console errors. Do not refactor remaining pages until this passes.

**🔍 Checkpoint 3.2 — Test responsive images before pipeline rollout:** After adding `width`/`height`/`loading`/`fetchpriority` and `<picture>` to product images on one page, verify: (a) no CLS (layout doesn't shift when images load), (b) hero image loads with `fetchpriority="high"`, (c) images are sharp at all sizes, (d) LCP improves in Lighthouse. Do not apply to all images until this passes.

---

## 8. Phase 4 — Shop & Email Integration (Squarespace)

**Objective:** Keep existing shop styling and button links; no visible design changes except replacing color-switcher with theme.js and adding the email iframe. No new shop pages, no embedded product cards, no price/stock fields, no Squarespace-branded buttons.

### 8.1 Shop buttons (keep existing styling and content)

Keep the current "Buy" buttons on product pages as-is in terms of layout and styling. Only change:

- Ensure buttons use site-wide button classes/variables so they pick up the theme colors automatically
- Add `rel="noopener"` to any `target="_blank"` links (security P0)
- Do not add `rel="noreferrer"` to shop.learnmyog.com links to preserve analytics
- Buttons link directly to Squarespace product/checkout pages as they do now

No `/shop.html` stub page, no "View all patterns" link, no in-stock/price display fields, no Squarespace-branded buttons.

### 8.2 Email signup — replace Benchmark form with Squarespace
Replace the commented-out Benchmark opt-in (`index.html` lines 307–335) with a Squarespace newsletter form embedded inline via `<iframe>` — users stay on `learnmyog.com` visually while the form submits natively on `shop.learnmyog.com`.

**Why iframe, not direct fetch:** Dev-tools recording shows `https://shop.learnmyog.com/api/form/SaveFormSubmission` requires session cookies (`crumb`, `SS_ANALYTICS_ID`, etc.), a matching `x-csrf-token` header, `origin`/`referer` set to `shop.learnmyog.com`, and a domain-locked `recaptchaEnterpriseV3Token`. A cross-origin `fetch()` from `learnmyog.com` cannot satisfy these, so direct submission is not feasible.

**Implementation:**
1. Create/publish a Squarespace page containing only the newsletter form (`https://shop.learnmyog.com/newsletter`). Verify it loads and submits standalone.
2. Embed it on `index.html` (and any other pages where you want the signup):

```html
<section class="newsletter">
  <h3>Join the LearnMYOG email list</h3>
  <iframe
    src="https://shop.learnmyog.com/newsletter"
    width="100%"
    height="520"
    style="border: none; border-radius: 8px; overflow: hidden; display: block;"
    title="Email signup"
    loading="lazy">
  </iframe>
</section>
```

3. Style the iframe container with `theme.css` colors; keep height generous enough for the form + success message.
4. Per autofill-sign-up-form guide, the Squarespace form itself already uses `<form>`, `<label for>`, `type="email"`, `required`, and `<button>` submit — no changes needed on your side.

**Verification step:** Open `https://shop.learnmyog.com/newsletter` directly, submit a test email, and confirm the contact appears in Squarespace before embedding.

**Squarespace page elements (what to put on `/newsletter`):**

| Element | Config | Why |
|---------|--------|-----|
| **One form block only** | Squarespace Form block | No nav/header/footer — keeps the iframe clean |
| **Email input** | Required, `type="email"` | Mobile keyboard + built-in validation |
| **Name input** (optional) | Single name field | Keep it minimal — one field max |
| **Submit button** | Label: "Subscribe" or "Join list" | Clear, recognizable action |
| **Success message** | Form → After submit → Show message | Appears inside iframe after submission |
| **Minimal heading** | "Join the LearnMYOG email list" | Context inside the iframe |

**Squarespace settings:**
- Form storage: Store submissions (adds to your Squarespace audience)
- Spam protection: reCAPTCHA (handled by Squarespace, isolated in the iframe)
- After submit: Show confirmation message (don't redirect — the iframe must stay on the same page)

**Avoid:** Page title/nav that duplicates your site header, extra fields (phone/address), or redirect-after-submit.

**🔍 Checkpoint 4.1 — Test email iframe before proceeding:** Open `index.html` with the embedded newsletter iframe. Verify: (a) iframe loads the Squarespace form, (b) submitting a test email shows success message inside the iframe (no navigation away), (c) contact appears in Squarespace audience, (d) no layout shift from the iframe. Do not proceed to Phase 5 until this passes.

---

## 9. Phase 5 — Page Restructure & SEO Strategy

**Objective:** Organize pages into logical folders without breaking top landing pages or inbound links.

### 9.1 SEO-protected pages (do NOT 404)
Product pages stay in current locations: `bpstembag.html`, `alpharaglan.html`, `edcfannypack.html`, plus `cinchsack.html`, `rolltopsack.html`, `stuffsack.html`, and all other pattern pages. Keep these exact URLs live indefinitely — they have inbound links.

Articles and guides move to subfolders (see 9.2) with 301 redirects from their old root URLs, so old links don't 404.

### 9.2 Restructure approach (articles & guides only)
Move **articles and guides** into subfolders, not product pages:
- `/articles/` — `zerotohero`, `cricut`, `fabrics`, `hardware`, `map` (and existing `articles/*.html`)
- `/guides/` — `zpinstructions`, `rolltopsack`, `cinchsack`, `stuffsack` (calculator + sewing-instruction pages)

Product pages remain at root (e.g. `alpharaglan.html`) to protect SEO.

### 9.3 301 redirects (Namecheap)
Since this is GitHub Pages (static hosting), server-level 301s aren't directly available. Two options:

**Option A — Namecheap URL Redirect (recommended):** In Namecheap dashboard → Domain List → Manage → Advanced DNS → URL Redirect Record. Add entries mapping old paths to new canonical URLs:
```
zpinstructions.html    → /guides/zpinstructions.html    (301 Permanent Redirect)
rolltopsack.html       → /guides/rolltopsack.html       (301 Permanent Redirect)
cinchsack.html         → /guides/cinchsack.html         (301 Permanent Redirect)
stuffsack.html         → /guides/stuffsack.html         (301 Permanent Redirect)
zerotohero.html        → /articles/zerotohero.html      (301 Permanent Redirect)
cricut.html            → /articles/cricut.html           (301 Permanent Redirect)
fabrics.html           → /articles/fabrics.html          (301 Permanent Redirect)
hardware.html          → /articles/hardware.html          (301 Permanent Redirect)
map.html               → /articles/map.html              (301 Permanent Redirect)
```
Namecheap URL Redirect records issue HTTP 301s at the DNS/routing level, so search engines transfer link equity. Keep these records indefinitely.

**Option B — HTML meta redirects (fallback):** If Namecheap URL Redirect isn't available, keep the old `.html` files at root with:
```html
<meta http-equiv="refresh" content="0; url=/guides/zpinstructions.html">
<link rel="canonical" href="/guides/zpinstructions.html">
```
Plus a JS `location.replace()` fallback for non-JS crawlers.

### 9.4 Internal links + sitemap
- Update all internal links to new canonical `/articles/` and `/guides/` URLs.
- Header/footer/nav (`header.js`, `footer.js`, `nav.js`) use updated paths.
- Submit updated `sitemap.xml` to Google Search Console.
- Monitor 404s in GA4/Search Console for 60–90 days before retiring any redirect fallbacks.

**🔍 Checkpoint 5.1 — Test redirects before considering restructure complete:** Open each old URL (`zpinstructions.html`, `zerotohero.html`, etc.). Verify: (a) 301 redirect fires to the new canonical URL, (b) the new page loads correctly, (c) no 404s. Check GA4/Search Console for 404 errors after 24 hours. Do not retire any redirect fallbacks until this passes.

**Nav links:** Header/footer are final; nav links are fine for now, but update `href` paths when pages move to subfolders (per your answer #5).

---

## 10. Phase 6 — Image Pipeline (sewing-pattern clarity)

**Problem:** You tried Astro and small images went blurry. Sewing-pattern previews, illustrations, and sizing diagrams must stay sharp. `images/` is 195 MB.

### 10.1 Pipeline (one-time, run locally, commit optimized images)
**Source images may not all be available** — do not assume originals exist. Work with what's currently in `images/`.
- **Input:** existing files in `images/` (JPGs, PNGs, WebPs already committed).
- **Output:** WebP (primary) + JPEG fallback at multiple widths: 400w, 800w, 1200w, 1600w. For files where only a low-quality source exists, don't upscale — just re-encode at the source's natural size.
- **Quality:** 82–85% WebP for photos; PNG-8 or lossless WebP for line-art/sizing diagrams (text must stay crisp).
- **No upscaling:** never enlarge small source images.
- **Dimensions:** every `` gets `width`/`height` matching the smallest served size (aspect ratio preserved); CSS handles display size.
- **Tooling:** `sharp` (Node) script or `cwebp`/`imagemagick` one-off. No build step at runtime — optimized files are committed static assets.

### 10.2 Markup pattern
```html
<picture>
  <source srcset="product-800w.webp 800w, product-1200w.webp 1200w" sizes="(max-width: 736px) 100vw, 50vw" type="image/webp">
  <source srcset="product-800w.jpg 800w, product-1200w.jpg 1200w" sizes="(max-width: 736px) 100vw, 50vw">
  <img src="product-800w.jpg" alt="..." width="800" height="600" loading="lazy" fetchpriority="high">
</picture>
```

Above-the-fold hero: `loading="eager"` (default), `fetchpriority="high"`, no `srcset` complexity needed if single size.

**🔍 Checkpoint 6.1 — Test image pipeline before full rollout:** Optimize and replace images on ONE page first. Verify: (a) images are sharp at small sizes (no blurriness from Astro-style compression), (b) `width`/`height` prevent CLS, (c) WebP/JPEG fallback works in all browsers, (d) total image MB on the page is down 50%+. Do not run pipeline on all images until this passes.

---

## 11. Phase 7 — Excluded Pages (gallery/map/hardware) — Keep as-is

**Status:** `map.html` and `hardware.html` were modernized with shared components during Phase 2 (contrary to original exclusion). `gallery.html` remains as-is.

**You asked:** leave `gallery.html` as-is. It has unique functionality and layout different from articles/product pages. `map.html` and `hardware.html` were modernized anyway per user request for nav inclusion.

Action: On `gallery.html`:
- Keep page as-is visually — no layout or design changes.
- Keep the vanilla page-specific scripts rewritten in Phase 2 (`map.js`, `hardware.js`, `gallery_filters.js`) — they no longer need jQuery.
- Remove `colorswitcher.js` and any jQuery-dependent scripts they load (scrollex, scrolly, poprox, browser, breakpoints, util) once Phase 2 is complete and jQuery is removed site-wide.
- `header.js`/`footer.js`/`nav.js` shared chrome is optional — keep if you want, or replace with inline HTML if you prefer full decoupling. Not required.
- Page-specific CSS (`assets/css/pages/gallery.css`, `map.css`, `hardware.css`) is optional — only add if you need to override shared styles. Not required to fully separate styling.
- Remove `user-scalable=no` from viewport meta (accessibility P0 applies site-wide).

**🔍 Checkpoint 7.1 — Test excluded pages before proceeding:** Open `gallery.html`, `map.html`, `hardware.html`. Verify: (a) pages render identically to before (no layout changes), (b) map markers load and store-shelf populates (`map.html`), (c) hardware filter buttons toggle cards (`hardware.html`), (d) gallery filter buttons show/hide articles (`gallery.html`), (e) no console errors, (f) no jQuery in network tab. Do not proceed to Phase 8 until this passes.

---

## 12. Phase 9 — Unused Asset Cleanup

**Objective:** Remove JavaScript and CSS files that are no longer referenced by any page, reducing payload and maintenance surface.

**Candidate files for removal (verify each is unreferenced before deleting):**

| File | Size | Reason |
|------|------|--------|
| `exportToPDF bkup.js` | 3.4 KB | Dead backup file, served to every visitor |
| `exportToPDF.js` | 4.1 KB | Verify if any page still references it |
| `emailSubscribe.js` | 3.3 KB | Benchmark email form, replaced by Squarespace iframe |
| `build_gallery.js` | 554 B | Verify if any page still references it |

**Also verify:** `cinchsack.js`, `rolltopsack.js`, `stuffsack.js` — keep only if their pages still exist and reference them.

**Process:**
1. Grep all HTML files for each candidate filename to confirm zero references.
2. If unreferenced, delete the file.
3. If referenced, keep it and note which page uses it.

**🔍 Checkpoint 9.1 — Test after cleanup:** Open all pages. Verify: (a) no console 404 errors for missing JS, (b) all pages render correctly, (c) no functionality lost.

---

## 13. Execution Order & Milestones

| Phase | Milestone | Risk | Exit criteria | Status |
|-------|-----------|------|---------------|--------|
| 1 | AGENTS.md + theme + isolated components (header/footer/nav CSS) + skip link + landmarks | Low | Pages render identically; dark-mode toggle works | ✅ Complete |
| 2 | Vanilla lightbox + nav toggle + calculator + map/hardware/gallery page JS rewrites | Medium | `zpinstructions.html`, `map.html`, `hardware.html`, `gallery.html` all work without jQuery; no console errors | ✅ Complete (10 pages) |
| 3 | Remove `jquery.min.js` + plugins from all pages | Medium/High | No console errors; galleries, nav, lightbox, calculator, map markers, hardware filters, gallery filters all work | ✅ Complete (~47 pages; jQuery removed from all except excluded gallery.html) |
| 4 | Refactor product/article pages with shared components + skip link + landmarks | Low | Shared components, skip link, main landmark, no jQuery on all ~47 pages; `data-lightbox` activation on all gallery images complete; responsive image dimensions (width/height/fetchpriority/loading) still pending on ~37 pages | ✅ Complete |
| 5 | Squarespace email iframe + button `rel="noopener"` fixes | Low | Email form submits inline; success message shows | ✅ Partially done (rel="noopener noreferrer" on external links only; rel="noopener" on internal/shop/mailto links; Squarespace email iframe not yet embedded) |
| 6 | Image pipeline run on `images/`; swap to WebP/srcset | Low | Images sharp at small sizes; total image MB down 50%+ | ✅ Partially done — responsive image dimensions (`width`/`height`/`fetchpriority`/`loading`) implemented on 8 modernized pages: `index.html` (hero + partner images), `alphaRaglan.html` (all images), plus `about.html`, `zpinstructions.html`, `sunhoodie.html`, `packlitevest.html`, `zerotohero.html`, `fabrics.html` (via reusable skill at `.agents/skills/image-dimensions/`). WebP conversion not yet run. |
| 7 | Verify gallery/map/hardware work without jQuery | Low | Those pages render identically; no console errors; no jQuery in network | ✅ Complete |
| 8 | SEO redirects (if restructuring) + sitemap update | Low | Old top-landing URLs 301 to new or remain live | ⏳ Not started |
| 9 | Unused asset cleanup | Low | No dead JS files served; all remaining assets referenced by at least one page | ✅ Complete (`exportToPDF bkup.js` deleted; all other candidates referenced and retained) |

---


## 14. Verification Checklist (run after each phase)

- Lighthouse on each refactored page: LCP, INP, CLS, Total Blocking Time.
- Mobile + desktop visual QA (mobile is 57.5% of traffic).
- Dark-mode toggle + system preference respected.
- Lightbox opens on scattered images; `Esc` closes; captions wrap.
- Calculator computes and announces via `aria-live`.
- Map markers load and store-shelf list populates (`map.html`).
- Hardware filter buttons toggle cards correctly (`hardware.html`).
- Gallery filter buttons show/hide articles without errors (`gallery.html`).
- Email form submits without navigation away.
- `gallery.html`, `map.html`, `hardware.html` unchanged visually.
- Old top-landing URLs (`zpinstructions.html`, etc.) still 200 (or 301).
- No jQuery in console/network for any page.

---

## 15. Questions — all resolved (incorporated above)

1. **Shop integration:** None — keep existing shop button styling as-is. Only add `rel="noopener noreferrer"` to `target="_blank"` buttons and ensure buttons use site-wide button classes/variables. No new shop pages, no embedded product cards, no price/stock fields, no Squarespace-branded buttons.
2. **Email form endpoint:** `https://shop.learnmyog.com/newsletter` — iframe embed, not direct API POST (cookies/CSRF/reCAPTCHA block cross-origin fetch). Verify by opening `/newsletter` directly, submitting a test email, and confirming the contact appears in Squarespace.
3. **Image sources:** Originals may not be available — work with existing files in `images/`; no upscaling; re-encode at natural size.
4. **Restructure:** Product pages stay at root (protect SEO). Articles/guides move to `/articles/` (zerotohero, cricut, fabrics, hardware, map) and `/guides/` (zpinstructions, rolltopsack, cinchsack, stuffsack). 301s via Namecheap URL Redirect records.
5. **Nav:** Header/footer final; nav links fine for now, but update `href` paths when pages move to subfolders.

---

## 16. Modern Web Guidance disclosure

This plan is shaped by `modern-web-guidance` guides retrieved in this session:

- **`dialog`**: "Use the native `<dialog>` element for modal and non-modal dialogs. It provides the accessibility semantics, focus handling, top-layer rendering and `Esc` handling that custom overlays have to rebuild by hand." — drives the poprox replacement with native `<dialog>` + `closedby="any"` and the Safari `closedby` fallback (Safari lacks `closedby`, so click-outside light-dismiss degrades to `Esc`-only).
- **`declarative-dialog-popover-control`**: `command="show-modal"`/`commandfor` and `command="toggle-popover"` remove brittle JS click listeners; fallback requires feature-detecting `commandForElement` on `HTMLButtonElement.prototype` and conditionally loading `invokers-polyfill` only when missing.
- **`dark-mode`**: `<meta name="color-scheme" content="light dark">` + `color-scheme: light dark` on `:root` prevents FOUC and adapts native UI; `light-dark()` tokens for brand colors.
- **`autofill-sign-up-form`**: `<form>`, `<label for>`, `type="email"`, `autocomplete`, `required`, single `<button>` submit — drives the Squarespace email form replacement for the Benchmark form.
- **`performance`**: "DON'T use `@import` in CSS" (sequential chains delay CSSOM); "DO specify explicit `width` and `height` attributes" (eliminates CLS); "DON'T lazy load above-the-fold images" (hurts LCP) — drives image markup and `@import` removal.

No code was changed in this session; this is a plan for a coding agent to execute.