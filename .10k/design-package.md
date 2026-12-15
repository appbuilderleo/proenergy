# Design Package — Proenergy Africa Redesign

## 0. The Page Backbone
- **Visitor's Job:** Infrastructure investors, DFIs, industrial & mining clients (Mozambique & South Africa), and government/utility stakeholders visit to verify Proenergy Africa's 13+ year track record across PM, EPC, O&M, OHL, Substations, and Energy Transition, inspect the flagship **CSK — Central Solar Katembe (150 MWp Solar PV + 80 MWh BESS)** development, and initiate a project quote or institutional Expression of Interest (EoI).
- **Production Mode:** Full-craft 10K Websites Engine (`scene.js` + `fx.js` + `pages.css`) paired with Node.js/Express + PostgreSQL backend and full 7-language i18n (English default).
- **Section Flow (Home):**
  1. **WebGL Depth Substation Hero (`data-k-hero`, `data-k-span="4"`):** Real high-voltage substation & engineer depth scene with synchronized scroll bands, protective gradient scrims, live grid schematic accent (`--k-p`), and primary CTA (`Our Services`).
  2. **About Us & Track Record (Daylight Architectural Surface):** Founding story by Mozambican & South African entrepreneurs paired with tabular counters (`13+` Years of Experience, `100+` Specialists, `45+` Clients, `45+` Projects).
  3. **Flagship Climax — CSK Central Solar Katembe (`data-fx="expand"`):** Aerial 150 MWp Solar PV + 80 MWh BESS render expanding full-bleed as `"150 MWp" / "80 MWh"` parts, opening into the 3 CSK milestone views linking directly to the full CSK regulatory & technical brief.
  4. **What We Do — Our Services (`data-fx="reveal"`):** All 9 core engineering & advisory services in an interactive index with floating hover photography and direct links to EPC and HSE & QMS detail pages.
  5. **Power Transition CTA (`data-fx="paths"`):** Flowing vector transmission lines behind *"Let's Power the Future Together!"* and *"Get In Touch"*.
  6. **Why Choose Us? & Our Specialization (`data-fx="spotlight"`):** Four differentiator cards + four technical specialization pillars with verbatim scopes.
  7. **Completed & Ongoing Projects Rail (`data-fx="rail"`):** Pinned horizontal gallery (swipeable on mobile) linking with CSS View Transitions to Vale Moatize Expansion 2, Sasol Temane PSA, Vale Moatize Expansion 3, and CSK.
  8. **Leadership — We Make It Happen:** All 7 executives & engineering/IT directors with real portraits and titles.
  9. **Composed Ending — Offices, Get A Quote (PostgreSQL Form) & Footer:** Maputo & Braamfontein offices, live form submission into PostgreSQL `proenergy_africa`, and unified multilingual footer.

## 1. The Brand Premise
*Bankable Power Infrastructure, Engineered for Africa's Grid.* Every section demonstrates real execution—substations, high-voltage overhead lines, E-Houses, oil & gas, and dispatchable solar + BESS—grounded in Mozambican and South African engineering leadership.

## 2. The Palette as CSS Tokens
Sampled from the live substation, CSK savanna renders, and Proenergy Africa brand identity:
```css
:root {
  --canvas: #09111f;
  --panel: #101c33;
  --surface-light: #f3f5f8;
  --card-light: #ffffff;
  --ink-dark: #0f1a2e;
  --ink-dark-muted: #4a5970;
  --ink-light: #f4f7fb;
  --ink-light-muted: #b4c2d9;
  --line-dark: rgba(255, 255, 255, 0.12);
  --line-light: rgba(15, 26, 46, 0.12);
  --accent: #f8b526;
  --accent-hover: #ffc94d;
  --accent-muted: rgba(248, 181, 38, 0.18);
  --signal-red: #d9262e;
}
```

## 3. Typography & Motion
- **Display Font:** `Space Grotesk` (weights 500, 600, 700) — engineered geometric proportions with tight tracking (`-0.025em`) on large titles.
- **Body Font:** `Plus Jakarta Sans` (weights 400, 500, 600, 700) — crisp 17–19px readability across Latin & CJK fallback.
- **Technical Mono:** `JetBrains Mono` (weights 500, 600) — capacity tags, ministerial order codes, and KPI telemetry.
- **Motion Rules:** Uses unmodified `engine/scene.js`, `engine/scene.css`, `engine/fx.js`, `engine/fx.css`, `engine/pages.css`. Complete `prefers-reduced-motion: reduce` support, static fallback over hero poster, 44px minimum touch targets.

## 4. Multilingual Architecture
- **Default Language:** English (`en`) at site root.
- **Supported Languages:** English (`en`), Português (`pt`), Français (`fr`), Español (`es`), Deutsch (`de`), Nederlands (`nl`), 中文 (`zh-CN`) — matching and upgrading the original site's 7-language capability with clean human-authored dictionaries (`site/i18n/*.json`) plus dedicated static `/pt/` pages and `hreflang` links.

## 5. Copy Fidelity Gate
- All business facts, names, roles, addresses, emails, phone numbers, project specifications, MIREME/EDM regulatory mandates, LRP/CDP matrices, and service descriptions are faithfully sourced from `https://proenergyafrica.co.za/`. Draft Lorem ipsum placeholder text and broken map embeds from the legacy WordPress contact page are omitted rather than fabricated.
