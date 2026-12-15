# Proenergy Africa — Institutional Web Platform

Official full-stack redesign of **Proenergy Africa** (`https://proenergyafrica.co.za/`), built with the **10K Websites** motion/depth/effects engine, native **7-language i18n** (English default), and a **Node.js + Express + PostgreSQL** backend.

## Architecture & Tech Stack

- **Frontend (`site/`)**: Semantic HTML5, modular CSS (`style.css` + `engine/scene.css` + `engine/fx.css` + `engine/pages.css`), WebGL layered-depth hero (`<canvas data-k-depth>`), scroll-choreographed typography, View Transitions API, and zero-dependency ES modules.
- **Multilingual System (`site/i18n/` + `site/js/i18n.js`)**: Default **English (`en`)** with instant switching across **Português (`pt`)**, **Français (`fr`)**, **Español (`es`)**, **Deutsch (`de`)**, **Nederlands (`nl`)**, and **中文 (`zh-CN`)**, persisting across pages via URL parameter / `localStorage`.
- **Backend (`server/` + `db/`)**:
  - **Node.js + Express 4** with Helmet CSP, compression, rate limiting, HMAC timing tokens, and honeypot spam protection.
  - **PostgreSQL (`pg`)** storing inquiries (`inquiries`), project/service/team catalog (`projects`, `services`, `team_members`), and protected admin accounts (`admin_users`).
  - **Admin Inbox (`/admin.html`)**: Password-protected management console (`scrypt` hashed credentials) with status filtering, notes, and CSV export.

## PostgreSQL Setup

1. Create the PostgreSQL user and database:
   ```sql
   CREATE USER proenergy_proenergy WITH PASSWORD 'your_password';
   CREATE DATABASE proenergy_africa OWNER proenergy_proenergy;
   ```
2. Copy `.env.example` to `.env` and fill in your `PGUSER`, `PGDATABASE`, `PGPASSWORD`, and `APP_SECRET`.
3. Run schema migration and seed data:
   ```bash
   npm install
   npm run migrate
   ```
4. Start the server:
   ```bash
   npm start
   ```

## Pages Included

- `/` — Home (WebGL Depth Substation Hero, About & Track Record, CSK 150 MWp Expand Showcase, Interactive Services Index, Power Transition CTA, Why Choose Us & Specialization, Completed Projects Rail, Leadership Team, Offices & Quote Form)
- `/about.html` — About Us (Extended story, technical subfields, solar PV portfolio, specialization)
- `/services.html` — Services (9 core services + expanded Why Choose Us checklists)
- `/projects.html` — Projects (Completed projects + CSK ongoing flagship)
- `/central-solar-katembe.html` — CSK Central Solar Katembe (150 MWp Solar PV + 80 MWh BESS, MIREME & EDM mandates, Labour Framework, LRP vs CDP table, Cultural Heritage IFC PS 8, Regulatory Disclosure, Institutional EoI form)
- `/engineering-procurement-construction.html` — EPC portfolio & Sasol Temane site photos
- `/hse-qms.html` — HSE & QMS site safety showcase
- `/vale-moatize-expansion-project-2.html` — Vale Moatize Expansion 2 case study
- `/sasol-temane-psa-project.html` — Sasol Temane PSA Project case study
- `/vale-moatize-expansion-project-3.html` — Vale Moatize Expansion 3 case study
- `/contact.html` — Contact (Maputo & Johannesburg offices, direct channels, Keep In Touch form)
- `/admin.html` — Protected PostgreSQL Inquiry Inbox Console
