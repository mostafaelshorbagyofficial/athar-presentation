# ProMedia × Qatar Charity — ATHAR (أَثَر)
### Executive Interactive Bilingual Digital Presentation

An executive-level, unified cinematic interactive digital presentation prepared by **ProMedia** and addressed to **Qatar Charity**, presenting ProMedia, its documented productions (**K3AB DAYR** and **TABSOM**), dedicated profiles for **Mohamed Elhagan** and **The Zozat**, and the flagship global humanitarian documentary proposal **ATHAR | أَثَر**.

---

## Architecture & File Structure

```text
/
├── index.html                  # 15-section executive bilingual presentation
├── media-manifest.json         # Verified manifest of local & external media assets
├── README.md
├── css/
│   ├── tokens.css              # Unified obsidian/gold/burgundy design tokens & type scale
│   ├── style.css               # Cohesive cinematic styling & strict AR/EN typography
│   └── responsive.css          # 9-viewport responsive layout + iPhone safe-area support
├── js/
│   ├── i18n-ar.js              # 100% pure Arabic dictionary (RTL)
│   ├── i18n-en.js              # 100% pure English dictionary (LTR)
│   ├── content.js              # Language-agnostic media sources, links & coordinates
│   ├── video-player.js         # Independent HTML5 video players + TABSOM switcher
│   ├── world-map.js            # Bilingual calibrated interactive SVG world map
│   ├── navigation.js           # Adaptive navbar, progress bar, keyboard & fullscreen
│   └── main.js                 # Bilingual state controller & section hydrator
└── assets/
    ├── logos/                  # Official ProMedia & high-res Qatar Charity logos
    ├── media/                  # Supplied ProMedia Showreel & K3AB DAYR MP4 videos
    └── images/                 # Verified K3AB DAYR & TABSOM photography
```

---

## Key Highlights

- **Strict Bilingual System (`عربي` / `EN`)**: 100% pure Arabic RTL (`IBM Plex Sans Arabic`) and 100% pure English LTR (`Plus Jakarta Sans`) with zero mixed-language content. Switching language preserves both scroll position and live HTML5 video playback state.
- **Dedicated Presenter Profiles**: Independent sections for **Mohamed Elhagan** (Section 05) and **The Zozat** (Section 06) with verified official portraits and social links.
- **Independent Video Players**: Separate HTML5 players for the ProMedia Showreel and K3AB DAYR plus an independent 6-track verified video switcher for TABSOM.
- **Interactive World Map & 10 Episodes**: Calibrated SVG map across 7 countries linked directly to the filterable, expandable 10-episode gallery.
- **Static Deployment Ready**: Zero build dependencies, relative paths only — ready for GitHub Pages and Vercel.
