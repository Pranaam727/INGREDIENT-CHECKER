# Ingredient Checker — Indian Snacks
-> Pranaam
Offline-first tool that analyses ingredient labels of Indian snacks and flags them as
**safe**, **caution**, or **harmful**, using photo/OCR input, manual text entry, or a
built-in snack database. This is the restructured **v1.1.0** — a proper multi-file
website converted from the original single-file `ingredient_checker_offline.html`
prototype.

## How to run it

Because the app now loads its ingredient/snack data from external JSON files
(`data/*.json`) instead of having them hardcoded inline, **opening `index.html`
directly by double-clicking it will not work in most browsers** — they block
`fetch()` requests to local files for security reasons (`file://` CORS restriction).

Run it through a tiny local server instead — any of these work:

```bash
# Python (already installed on most systems)
cd ingredient-checker
python3 -m http.server 8080
# then open http://localhost:8080

# Node
npx serve .

# VS Code
# Right-click index.html -> "Open with Live Server" (Live Server extension)
```

To deploy it for real users, upload the whole `ingredient-checker/` folder to any
static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages, etc.) — no build step,
no backend required.

## What changed from the original prototype

| Area | Before (v1.0.0, single HTML file) | Now (v1.1.0) |
|---|---|---|
| File structure | Everything in one `.html` file | `index.html` / `css/` / `js/` / `data/` / `icons/` |
| Ingredient data | Hardcoded JS object inline | `data/ingredients.json`, versioned, human-diffable |
| Snack data | Hardcoded JS array inline | `data/snacks.json` |
| Sourcing | None | Every ingredient has a `source` field (general FSSAI/WHO/EFSA-style guidance reference), shown in an expandable "Source / reference" panel |
| Disputed ingredients | Flat safe/caution/harmful only | Ingredients like MSG, aspartame, artificial colours, and common preservatives are additionally tagged `confidence: "disputed"` and shown as **disputed** in the UI instead of an absolute verdict |
| Allergens | Not tracked | Every ingredient now carries an `allergens` array (gluten, dairy, soy, peanut, tree nuts, sesame, egg, seafood, mustard), auto-tagged from ingredient names; results show an aggregated allergen strip |
| Dataset versioning | None | `data/meta.json` tracks `datasetVersion` + `lastUpdated`, shown as a badge in the header and in an "About this dataset" panel |
| Reporting corrections | None | "🚩 Report an issue" under every ingredient opens a pre-filled email (replace `feedback@example.com` in `index.html` / `js/ui.js` with your real inbox or issue tracker) |
| Legal/compliance | None | Disclaimer banner + full Disclaimer modal + Privacy Policy modal, linked from the footer; softened language ("High-risk ingredients flagged" instead of "Do not eat") |
| Fuzzy matching | Exact + substring match only | Adds Levenshtein-distance fuzzy matching to tolerate OCR noise/typos (e.g. "malic acid" vs "malic accid") |
| Scan history | None | New History tab, stored in `localStorage` only (on-device, never transmitted) |
| Offline installability | OCR library loaded from CDN each time, not a real PWA | Added `manifest.json` + `sw.js` — app shell and data cache offline after first load; still installable to home screen |
| Accessibility | Minimal | Skip link, ARIA roles/labels on tabs and dialogs, visible focus states, `aria-live` regions for results/errors, `prefers-reduced-motion` support |

## What's intentionally **not** included yet

To keep this a scoped, reviewable change, the following roadmap items from the
original README are **not** implemented and would need real infrastructure or
further product decisions:

- **Barcode/QR scanning + Open Food Facts lookup** — needs a barcode-reading
  library and network access to a product database; currently out of scope for
  an offline-first tool.
- **Cloud OCR fallback** (Google Vision / AWS Textract) — needs a backend proxy
  to hold API keys securely; can't be done safely from client-side JS alone.
- **Automated test suite** for `analyse()`/`severity()`/lookup — recommend adding
  a small Jest/Vitest suite against `js/engine.js`, which is now a plain script
  with no framework dependency and is easy to unit test.
- **Community-sourced corrections backend** (Supabase/Firebase) — the "Report an
  issue" button currently opens a `mailto:` link as a placeholder; wire it to a
  real form/issue tracker when ready.
- **Multi-language support** (Hindi + regional languages) — UI strings aren't
  extracted into a translation file yet.
- **Automatic data updates without redeploy** — the JSON files are fetched from
  the same host as the app; adding a CDN-hosted, independently versioned data
  source is a natural next step once this is live.

## Project structure

```
ingredient-checker/
├── index.html              # markup only
├── manifest.json           # PWA manifest
├── sw.js                    # service worker (offline app-shell cache)
├── css/
│   └── styles.css
├── js/
│   ├── engine.js            # data store, lookup, fuzzy match, scoring — no DOM code
│   ├── ui.js                 # rendering, tabs, camera/OCR, history, modals
│   └── app.js                # boot: fetch data, wire everything up
├── data/
│   ├── ingredients.json      # ~470 ingredients: safety, reason, allergens, source, confidence
│   ├── snacks.json           # 25 packaged snacks
│   └── meta.json             # dataset version, last-updated date, disclaimer text
└── icons/
    ├── icon-192.svg
    └── icon-512.svg
```

`js/engine.js` has zero DOM dependencies, so it's the right place to add unit
tests later without needing a browser/DOM shim.

## Editing the data

Add or correct an ingredient by editing `data/ingredients.json`:

```json
"sodium benzoate": {
  "s": "caution",
  "r": "Common preservative; some studies link high intake to hyperactivity in children.",
  "allergens": [],
  "confidence": "disputed",
  "source": "FSSAI-permitted preservative; reviewed by EFSA — evidence on behavioural effects is contested."
}
```

Bump `data/meta.json` → `datasetVersion` and `lastUpdated` whenever you ship a
data change, and increment `CACHE_NAME` in `sw.js` (e.g. to `v1.1.1`) so
previously-installed/offline users pick up the update instead of a stale cache.

## Tech notes

- No framework/build step — vanilla JS/HTML/CSS, same as the original.
- Tesseract.js is still the only external dependency, still CDN-loaded lazily
  only when Photo mode is used — Manual and Snacks tabs remain 100% offline.
- Fonts: Syne (headings), DM Sans (body), via Google Fonts CDN.
