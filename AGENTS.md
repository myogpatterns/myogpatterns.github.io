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
