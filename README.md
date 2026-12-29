# Kevin Kyalo — personal site

One-page portfolio. Plain HTML, CSS and a few KB of vanilla JS: no framework, no build step.

- **Fast:** ~14 KB gzipped (before the photo); Lighthouse 100 across the board on mobile (slow 4G).
- **Accessible:** WCAG 2.1 AA, keyboard-friendly, respects `prefers-reduced-motion`.
- **Light/dark themes** with a View Transitions circular reveal; scroll-drawn timeline; count-up stats.
- **Secure headers** (CSP with a hashed inline script, HSTS, frame-ancestors) via `vercel.json`.

Run locally: `python3 -m http.server 8080`, then open http://localhost:8080.
