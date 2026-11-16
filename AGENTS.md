# Browser Support
- Baseline widely available features safe without fallbacks (Safari 26+, Chrome 155+).
- Legacy IE-era hacks and jQuery polyfills removed once behavior replaced.
- No new external dependencies without explicit approval.

# Stack
- Vanilla HTML/CSS/JS. No React, no Astro, no bundler.
- Pages hand-authored; new patterns duplicate an existing product page.

# Component locations
- Shared UI: assets/js/components/ (header, footer, nav, lightbox) and assets/css/components/ (header, footer, nav, lightbox, theme)
- Page-specific JS: assets/js/pages/<page>.js
- Isolated component CSS: assets/css/components/<component>.css
- Excluded pages (keep as-is): gallery.html, map.html, hardware.html

# Design Preservation
- Do NOT change visible content, layouts, or overall design choices of existing pages.
- Only visible change: logo contrast improvements.
- Always use CSS variables (--color-*, --spacing-*) for colors and repeatable values.
- Logo must be legible with good contrast on dark purple background (dark mode) and light background (light mode).
- Spotlight section background on index.html uses a CSS variable selectable by site owner.
- color-switcher.js removed; dark-mode switching deferred (theme.js removed). CSS color variables retained in assets/css/components/theme.css for future theming.

# Git / Commit Policy
- Do NOT commit changes unless explicitly requested by the user.
- `git diff` is acceptable for review; commits only happen after user QA approval.

# Issue Creation Pattern
- When asked to "create an issue" or "create a ticket", create a new md file in the `.agents/issues/` folder using the next available number after existing files (e.g. if `004` exists, use `005`). Do not reuse a number that is already taken.
- Filename format: `{number}-{short-description}.md` (e.g. `001-nav-bar-mobile-button.md`).
- Each issue must include YAML front matter at the top with: `name` (unique short name), `date-created` (YYYY-MM-DD), and `state` (default `open`). The agent updates `state` to `completed` once the ticket is implemented.
- Below the front matter goes the issue description provided when the ticket is created.
- Issues are tickets to revisit or fix later; they can be worked in isolation or together if they relate.

# QA Tooling — Playwright
- `npx playwright test` runs first-order browser QA against `http://localhost:5501`. VS Code Live Server is assumed to be running on port 5501. Do NOT poll port 5501 (e.g. `lsof -i :5501`) and do NOT attempt to start python live-server or a node web service — just run `npx playwright test`.
- Config: `playwright.config.js` (Chromium, baseURL `http://localhost:5501`). Tests live in `tests/qa.spec.js`.
- What it checks: every page returns 200 with zero console errors and zero failed CSS/JS assets; jQuery presence per page; landmarks (skip-link, main) on refactored pages; axe critical/serious violations reported per page; lightbox open/Esc-close; nav toggle open/close.
- `package.json` scripts: `npm run qa` (if added) or `npx playwright test`. Screenshots save to `test-results/` on failure.
- Add one test per major checkpoint in `IMPLEMENTATION_PLAN.md` (e.g. Checkpoint 2.1 lightbox, 2.2 calculator multi-instance output updates, 2.3 map markers/store-shelf, 2.4 hardware filters, 2.5 gallery filters, 2.6 no jQuery network, 3.1 page template, 3.2 responsive images, 7.1 excluded pages unchanged, 9.1 no 404s after cleanup). Treat a new checkpoint test as required before marking that phase complete.

# Working Directory & Local Scripts
- All work must stay inside the project directory (`/Users/tim/LearnMYOG/myogpatterns.github.io`). Do not write scripts or temp files outside the project folder (e.g. `/tmp/kilo`, `/var/folders`, home directory).
- Use `.agents/temp/` for working scripts or markdown files that will not be kept after successful implementation.
- Use `.agents/skills/` for repeatable skill-based actions.
- Never install Python packages via pip unless Pillow or similar is unavailable via homebrew; prefer system-installed packages.

# Parallel Task Handoff to Subagents
- Whenever possible, use the `task` tool for independent, non-overlapping units of work (research, file edits, QA runs) that can run in parallel.
- Provide full context in the prompt: file paths, exact requirements, acceptance criteria, and how to report back.
- Collect all subagent results before proceeding to dependent steps; do not start work that depends on a subagent's output until it returns.
- Do not duplicate work a subagent is already handling; partition the work up front so no two subagents edit the same file.

# Git Worktrees & Feature Branches
- Worktrees share one `.git` object database — they are isolated working directories, not branches that require merging.
- Use worktrees within `modern-web-guidance` branch. Avoid diverged branching.
- A `+` next to a branch name in `git branch -v` means it is checked out in a linked worktree — not uncommitted changes or a diverged branch.
- Do not assume worktree commits need to be merged into `modern-web-guidance` — check `git merge-base` first; if the worktree commit is an ancestor, nothing unique needs merging.

## Git Cleanup After Task Completion
Prioritize a clean repository: avoid diverging branches and lingering worktree directories on disk after they're no longer valid.

- When an Agent Manager task completes and its changes are committed to `modern-web-guidance`, clean up the linked worktree and feature branch. Use judgement on timing — leave idle worktrees if they may be reused soon, but remove them once they're no longer needed.
- Before deleting anything, verify no unique commits exist: `git merge-base --is-ancestor <branch-name> modern-web-guidance && echo "safe to delete"`.
- Remove the worktree directory with `git worktree remove <path>`; use `--force` only if you're sure changes are committed elsewhere.
- Delete the feature branch with `git branch -d <branch-name>` (refuses if unmerged commits exist — safety guard). Use `-D` only after confirming work is fully committed to `modern-web-guidance`.
- If `git merge-base` fails (branch has unique commits), do NOT delete until merged into `modern-web-guidance`.
- If an Agent Manager session is still `busy` or `retry`, wait for it to finish first.
- Kilo-managed pool worktrees (under `/Users/tim/.local/share/kilo/worktree-pool/`) are managed by Kilo — leave those alone unless you're certain they're stale.
