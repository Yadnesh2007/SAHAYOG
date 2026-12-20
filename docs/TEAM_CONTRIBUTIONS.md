# Sahayog — Team Contributions & Judge Demo Guide

Use this document to record team member ownership and walk judges cleanly through **Sahayog** in **5 minutes** during evaluation.

---

## 1. Team Contributions Matrix

> Replace the `_Add member name_` placeholders with your teammates' names and GitHub handles before final submission.

| Team Member | Role | Core Contributions | Key Files Owned |
| --- | --- | --- | --- |
| **Yadnesh Gandhele** (`@Yadnesh2007`) | Team Lead & Full-Stack Architect | Project vision, app routing/state orchestration, cooperative SQL blueprint, GitHub repository management | `src/App.jsx`, `src/context/AppStateContext.jsx`, `supabase_schema.sql` |
| _Add member name_ | UI/UX & Frontend Lead | Responsive Tailwind design system, role dashboards, editorial About/Services/Contact hub, visual assets | `src/pages/LandingPage.jsx`, `src/pages/CustomerDashboard.jsx`, `src/components/DashboardInfoSections.jsx` |
| _Add member name_ | Algorithms & Data Engineer | Haversine distance & ETA math, normal/emergency cooperative matcher, anti-burnout workload balancer, bill splitter | `src/utils/distance.js`, `src/utils/matchingAlgorithm.js`, `src/utils/billSplitter.js`, `src/pages/AdminDashboard.jsx` |
| _Add member name_ | Localization, Voice & Export Engineer | 544-key `EN/HI/MR` dictionary, Web Speech NLP parser, live Help Desk chat, WhatsApp links, Unicode PDF/TXT/CSV receipts | `src/data/translations.js`, `src/utils/voiceBooking.js`, `src/components/ChatWidget.jsx`, `src/utils/exportReceipt.js` |
| _Add member name_ | Product Research, SEO & QA Lead | Cooperative pricing model, SEO metadata/`robots.txt`/`sitemap.xml`, automated unit tests, documentation & demo pitch | `index.html`, `public/sitemap.xml`, `tests/core.test.mjs`, `docs/*.md` |

---

## 2. 5-Minute Live Hackathon Demo Script

Follow this sequence to showcase every key differentiator quickly without missing a feature:

### Minute 1 — Overview, Multilingual Switch & Local Coverage
1. Start on the **Overview (`LandingPage`)** view showing the cooperative hero, standardized 6-service catalog, and **Cooperative vs. Corporate** comparison table.
2. Switch the top-right language dropdown: **`EN` → `हिन्दी` → `मराठी` → `EN`** — highlight how the entire website, services, map labels, and Help Desk update live.
3. Scroll to the **Leaflet Ward Map** (`2 km / 5 km / 10 km` radius rings) and point out the **About, Services, and Contact** sections directly below.

### Minute 2 — Multilingual Voice Request & Smart Matching
1. Click **Voice Request** in the navbar.
2. Switch to **हिन्दी** or **मराठी**, tap a sample prompt (or speak live), and show the **extracted service, emergency priority, ward locality, and confidence score** — optionally click the speaker icon to hear TTS readback.
3. Click **Apply & Match Technician** to jump straight into `BookServicePage` with the form pre-filled and primary/backup workers ranked transparently.

### Minute 3 — Live Failover & Digital Service Proof
1. Confirm dispatch → switch to **Technician Hub (Rahul)** via the 1-click top-bar role switcher.
2. Click **Decline / Failover** to demonstrate **automatic standby reassignment** to **Amit Sharma** with zero downtime.
3. Switch to **Amit**, accept → **Arrived / Start** → **Submit Proof** (before/after photos, materials used, notes).
4. Review the **Earnings & Payment Ledger** tab showing ₹0 brokerage and daily earnings bar graph.

### Minute 4 — Customer Verification, Bill Split & PDF/TXT Receipts
1. Switch to **Citizen Hub (Krishna)** → open **Inspect Proof** to drag the interactive Before/After comparison slider and sign off with a 5-star rating.
2. Click **Split Bill** to calculate equal flatmate shares and copy a direct UPI payment URI.
3. Click **Receipt** to open the **Receipt Preview Modal** → download a formatted **PDF** (`.pdf`) and **plain text** (`.txt`) receipt. *(Switch language to Marathi/Hindi and download a PDF to show Unicode Devanagari rendering!)*

### Minute 5 — WhatsApp, Contact Form, Council Export & Engineering Quality
1. Open the **Help Desk Chat** button → send a message in Hindi/Marathi/English → highlight the **Continue on WhatsApp** escalation bar with active booking details.
2. Scroll to **Contact** → demonstrate the **10-digit digits-only phone validation** (`0/10` counter), submit an inquiry, show the **Reference ID (`INQ-XXXX`)**, saved inquiry history, and WhatsApp follow-up link.
3. Switch to **Cooperative Council (`AdminDashboard`)** → show anti-burnout workload bars and download **Summary PDF / TXT / CSV / JSON**.
4. Mention quality checks: **`npm test` (12/12 passing)**, **`npm run lint` (0 errors, 0 warnings)**, **`npm run build` (passing)**, and ready-to-deploy `supabase_schema.sql`.

---

## 3. Final Hackathon Submission Checklist

- [x] Working responsive web demo (Desktop, Tablet, Mobile)
- [x] Home / Overview, About, Services & Contact sections
- [x] Multilingual support (`EN` / `हिन्दी` / `मराठी`, 544 synced keys)
- [x] Voice request & keyword-aware Help Desk chat
- [x] WhatsApp deep-link integration & 10-digit validated Contact Form
- [x] Formatted **PDF**, **TXT**, **HTML**, **CSV**, and **JSON** receipts & summaries
- [x] Basic SEO (`<title>`, meta description, OpenGraph, Twitter cards, JSON-LD, `robots.txt`, `sitemap.xml`)
- [x] Automated unit tests (`npm test` — 12/12 pass) & zero lint warnings (`npm run lint`)
- [x] Professional `README.md` + `docs/` (`ARCHITECTURE.md`, `COOPERATIVE_PRICING.md`, `TEAM_CONTRIBUTIONS.md`)
- [ ] Fill in final team member names & GitHub handles above
- [ ] Push latest changes to `Yadnesh2007/SAHAYOG`
