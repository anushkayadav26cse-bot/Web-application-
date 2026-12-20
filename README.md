# ReCraft Studio — Upcycling Project Suggester

An interactive, client-side **upcycling project recommendation website** powered by an explainable **5-factor weighted scoring model**, natural-language material parser, and procedural custom idea synthesizer.

## Features
- **Interactive Material Input**: Toggle 16 household material chips or type freeform items (e.g., `"pasta jar, old jeans, wine corks"`) parsed via a synonym/alias dictionary.
- **Explainable Scoring Model (`model.js`)**: Ranks 24 curated upcycling blueprints from **0–100%** across five normalized factors:
  - Material overlap & family affinity (default `45%`)
  - Tool readiness (`15%`)
  - Skill compatibility (`15%`)
  - Time budget fit (`15%`)
  - Eco-impact priority (`10%`)
- **Model Lab Tab**: Live weight sliders that normalize to 100%, update the displayed formula in real time, and show top-5 sensitivity ranking shifts immediately.
- **Procedural Idea Synthesizer**: Generates a custom upcycling blueprint when users enter unusual or rare item combinations.
- **Interactive Blueprint Modal**: Before/after concept, score breakdown bars, supply list, safety callout, checkable step-by-step progress tracker, and print-ready layout.
- **Saved & Eco-Impact Ledger**: Persists bookmarked projects, completed builds, waste diverted (kg), CO₂ avoided (kg), estimated money saved, and community-added projects in `localStorage`.
- **100% Offline-Ready Artwork**: Bespoke inline SVG illustrations (`illustrations.js`) with zero external image dependencies.

## Files
- `index.html` — Semantic layout and modals
- `styles.css` — Warm botanical editorial design system & print stylesheet
- `data.js` — Curated dataset (24 projects, 16 material groups, alias dictionary, synthesizer blueprints)
- `model.js` — Weighted scoring engine, NL parser, and procedural idea synthesizer
- `illustrations.js` — Inline SVG art generator for hero and project cards
- `app.js` — State management, event bindings, rendering, and `localStorage` persistence

## How to Run
Open `index.html` directly in any modern browser — no build step or package installation required.
