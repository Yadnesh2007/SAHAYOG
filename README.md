# Sahayog (सहयोग) — Cooperative Household & Community Services

[![React](https://img.shields.io/badge/React-19-20232a?style=flat-square&logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646cff?style=flat-square&logo=vite)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06b6d4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![Tests](https://img.shields.io/badge/Unit_Tests-12%2F12_Passing-059669?style=flat-square)](#8-testing-linting--quality-metrics)
[![Lint](https://img.shields.io/badge/Oxlint-0_Errors_0_Warnings-059669?style=flat-square)](#8-testing-linting--quality-metrics)
[![Languages](https://img.shields.io/badge/i18n-EN%20%7C%20%E0%A4%B9%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A6%E0%A5%80%20%7C%20%E0%A4%AE%E0%A4%B0%E0%A4%BE%E0%A4%A0%E0%A5%80-0f172a?style=flat-square)](#3-core-features)

**Sahayog** is a multilingual, community-owned web platform for household and neighborhood services in **Pimpri-Chinchwad (Pune)**. Built to replace high-commission gig marketplaces, it connects residents directly with verified local technicians using **0% brokerage cooperative pricing**, **fair workload balancing**, **automatic backup technician failover**, **digital before/after work proof**, **WhatsApp coordination**, and **downloadable PDF/TXT receipts**.

> **Hackathon Submission Documentation**:
> - [System Architecture & Algorithms (`docs/ARCHITECTURE.md`)](docs/ARCHITECTURE.md)
> - [Cooperative Pricing Models & Unit Economics (`docs/COOPERATIVE_PRICING.md`)](docs/COOPERATIVE_PRICING.md)
> - [Team Contributions & 5-Minute Judge Demo Guide (`docs/TEAM_CONTRIBUTIONS.md`)](docs/TEAM_CONTRIBUTIONS.md)

---

## 1. Problem & Solution

| Challenge in Existing Platforms | Sahayog's Cooperative Approach |
| --- | --- |
| **20–30% commission cuts** reduce technician income and raise household bills | **0% brokerage** — workers retain 100% of standardized base rates |
| **Unfair job clustering** causes burnout while idle local workers lose income | **Fair daily quota (max 5 jobs/day)** weighted directly into worker matching |
| **Last-minute cancellations** leave urgent repairs stranded | **Primary + Standby Backup pairing** with automatic failover reassignment |
| **Trust & proof gaps** in repair quality and billing | **Before/After photo slider**, ratings ledger, and downloadable **PDF/TXT/HTML** receipts |
| **Language barriers** limit adoption by residents and field workers | **544-key full i18n** in **English, हिन्दी (Hindi), and मराठी (Marathi)** across UI, voice, chat & receipts |

---

## 2. High-Level Architecture

```mermaid
flowchart LR
  subgraph Client["React 19 + Vite SPA (Client-Side)"]
    UI["Pages & Dashboards<br/>Overview · Book · Customer · Worker · Admin"]
    I18N["LanguageContext<br/>EN / HI / MR (544 keys)"]
    STATE["AppStateContext<br/>Roles · Bookings · Workers · Alerts"]
    ENGINE["Pure Utility Engines<br/>Distance · Matcher · Voice NLP · Bill Split<br/>WhatsApp Links · Receipt/PDF Exporter"]
    MAP["Leaflet Map<br/>7 PCMC/Pune Wards"]
  end

  STORE[("Browser localStorage<br/>Zero-Setup Demo Mode")]
  EXPORT["Downloads & Handoffs<br/>PDF · TXT · CSV · JSON · wa.me · UPI"]
  DB[("Supabase PostgreSQL Blueprint<br/>supabase_schema.sql (9 tables)")]

  UI --> I18N
  UI --> STATE
  UI --> ENGINE
  UI --> MAP
  STATE <--> STORE
  ENGINE --> EXPORT
  STATE -. "Production migration path" .-> DB
```

Full component diagrams, 7-stage booking lifecycle flows, and matching formulas live in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## 3. Core Features

- **1-Click Multi-Role Experience** (Navbar Persona Switcher & Login View)
  - **Citizen / Customer Hub**: Service discovery, smart normal/emergency booking, 7-stage timeline, before/after proof verification slider, flatmate bill splitter (with UPI deep links), ratings, preventive maintenance reminders, **Receipt Preview Modal (`PDF` / `TXT` / Copy)**, and **Summary `PDF` / `TXT` / `CSV` export**.
  - **Technician Hub (Rahul Kumar & Amit Sharma)**: Job queue, **accept/decline with live backup failover**, job start, proof submission modal, weekly earnings bar chart, and settlement history.
  - **Cooperative Council / Admin Dashboard**: Real-time KPIs, anti-burnout daily workload bars, category demand breakdown, ward coverage map, and **Summary `PDF` / `TXT` / `CSV` / `JSON` ledger export**.
- **Interactive Ward Map (Leaflet + OpenStreetMap)**: Proximity rings (`2 km`, `5 km`, `10 km`), 7 PCMC/Pune neighborhood presets, and selectable worker pins.
- **Multilingual Voice Request Modal**: Live `SpeechRecognition` + `speechSynthesis` in `en-IN`, `hi-IN`, and `mr-IN`, weighted keyword NLP intent parsing (service, locality, emergency urgency, time hint), and sample clickable prompts.
- **Multilingual Help Desk & Technician Chat**: Keyword-aware replies that switch dynamically across English, Hindi, and Marathi, paired with one-click WhatsApp escalation carrying active booking metadata.
- **About, Services & Contact Hub**: Editorial overview below the map, 6-service rate directory with direct WhatsApp quick-booking links, and a validated contact form (**strict 10-digit digits-only phone limit**, live counters, reply-channel toggle, Reference IDs, copy button, WhatsApp handoff, and persistent local inquiry history).
- **Formatted Receipts & Reports**: Lazy-loaded `jsPDF` + `jspdf-autotable` vector PDFs for English/ASCII and automatic high-DPI Unicode Canvas-to-PDF rendering whenever Hindi/Marathi Devanagari text is present, alongside UTF-8 BOM `.txt` and `.csv` exports.
- **SEO & Accessibility**: Complete meta tags, OpenGraph/Twitter cards, dynamic canonical URL script, Schema.org `WebApplication` JSON-LD, `public/robots.txt`, `public/sitemap.xml`, and `⌘K` / `Ctrl+K` Command Palette.

---

## 4. Cooperative Pricing Snapshot

| ID | Service Category | Cooperative Base Rate | Est. Duration | Worker Take-Home (0% Fee) |
| --- | --- | :---: | :---: | :---: |
| `s1` | Electrical Repair | **₹450** | 45 mins | ₹450 (100%) |
| `s2` | Plumbing Service | **₹400** | 60 mins | ₹400 (100%) |
| `s3` | Deep Home Cleaning | **₹799** | 120 mins | ₹799 (100%) |
| `s4` | AC Servicing & Gas Check | **₹650** | 60 mins | ₹650 (100%) |
| `s5` | Community Gardening | **₹499** | 90 mins | ₹499 (100%) |
| `s6` | Home Chef & Cooking | **₹550** | 90 mins | ₹550 (100%) |

See [`docs/COOPERATIVE_PRICING.md`](docs/COOPERATIVE_PRICING.md) for unit economics vs. traditional platforms, bill-splitting formulas, standby readiness credits, and preventive maintenance savings.

---

## 5. Setup & Local Installation

### Prerequisites
- **Node.js** `>= 20.x` (required for built-in `node --test` runner)
- **npm** `>= 9.x`
- Modern browser (Chrome or Edge recommended for live Web Speech API microphone input)

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/Yadnesh2007/SAHAYOG.git
cd SAHAYOG

# 2. Install dependencies
npm install

# 3. Start the development server (runs on http://localhost:3000)
npm run dev
```

### Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server bound to `0.0.0.0:3000` |
| `npm run build` | Bundle optimized production output into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` static analysis across all source files |
| `npm test` | Run automated Node unit tests (`tests/*.test.mjs`) |

### Optional Production Database Setup
The demo runs with zero backend configuration using browser `localStorage`. When deploying for production, apply [`supabase_schema.sql`](supabase_schema.sql) to a PostgreSQL / Supabase project to provision all 9 relational tables (`profiles`, `workers`, `services`, `bookings`, `backup_assignments`, `service_proofs`, `ratings`, `maintenance_reminders`, `bill_splits`).

---

## 6. Project Structure

```text
├── docs/
│   ├── ARCHITECTURE.md            # Detailed diagrams, matching math & data model
│   ├── COOPERATIVE_PRICING.md     # 0% brokerage model, rate card & unit economics
│   └── TEAM_CONTRIBUTIONS.md      # Team roles table & 5-min hackathon demo script
├── public/
│   ├── images/                    # Township, service & trust visuals
│   ├── robots.txt                 # Search crawler directives
│   └── sitemap.xml                # Static sitemap for overview & info sections
├── src/
│   ├── assets/images/             # Editorial cooperative & helpdesk imagery
│   ├── components/                # Modals, map, chat, timeline, receipt preview, navbar
│   ├── context/                   # AppStateContext & LanguageContext (EN/HI/MR)
│   ├── data/                      # mockData, servicesData & 544-key translations
│   ├── pages/                     # Landing, BookService, Customer, Worker, Admin, Login
│   └── utils/                     # Pure matching, Haversine, voice NLP, WhatsApp, exports
├── tests/
│   └── core.test.mjs              # 12 automated unit tests (Node test runner)
├── index.html                     # SEO metadata, OG/Twitter cards, JSON-LD
├── supabase_schema.sql            # 9-table PostgreSQL blueprint
└── vite.config.js                 # Vite config (port 3000, allowedHosts)
```

---

## 7. Team Contributions

See [`docs/TEAM_CONTRIBUTIONS.md`](docs/TEAM_CONTRIBUTIONS.md) for the full contribution matrix and 5-minute judge walkthrough script.

| Role / Workstream | Key Deliverables | Owner |
| --- | --- | --- |
| Lead / Architecture & Repository | App shell, state orchestration, GitHub management, SQL blueprint | Yadnesh Gandhele (`@Yadnesh2007`) |
| UI/UX & Responsive Frontend | Role dashboards, editorial About/Services/Contact, Tailwind system | _Add member name_ |
| Smart Algorithms & Data Viz | Haversine distance, cooperative matcher, workload charts, bill splitter | _Add member name_ |
| Multilingual Voice, Chat & Exports | EN/HI/MR NLP & i18n, WhatsApp links, PDF/TXT/CSV receipt engine | _Add member name_ |
| Business Research, SEO & QA | Cooperative pricing study, SEO tags/sitemap, unit tests, pitch deck | _Add member name_ |

---

## 8. Testing, Linting & Quality Metrics

| Check | Command | Current Result |
| --- | --- | --- |
| Automated Unit Tests | `npm test` | **12 / 12 passing** (distance, matcher, bill split, WhatsApp, voice NLP, XSS/CSV safety, PDF/TXT formatting, i18n parity) |
| Static Analysis | `npm run lint` | **0 errors, 0 warnings** (39 files, 104 rules via `oxlint`) |
| Production Build | `npm run build` | **Passing** (code-split lazy `jsPDF` & `jspdf-autotable` chunks) |
| Localization Parity | Automated test | **544 / 544 keys** identical across `en`, `hi`, and `mr` |

---

## 9. Roadmap Beyond Hackathon

1. Connect live Supabase / Firebase auth and real-time PostgreSQL persistence via `supabase_schema.sql`.
2. Add WebSocket GPS worker tracking and cloud-signed before/after proof photo storage.
3. Integrate UPI payment webhooks for instant settlement confirmation on bill splits.
4. Enable Progressive Web App (PWA) installability and offline booking queue caching.
5. Convert local imagery to WebP with route-level lazy loading for faster mobile startup.
