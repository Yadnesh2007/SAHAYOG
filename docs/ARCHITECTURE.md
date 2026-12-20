# Sahayog — System Architecture & Technical Design

This document details the technical architecture, algorithms, multilingual pipeline, security guardrails, and database migration path for **Sahayog (सहयोग)**.

---

## 1. Architectural Overview

Sahayog is structured as a **modular React 19 Single-Page Application (SPA)** powered by Vite 5 and Tailwind CSS 3. Business logic is isolated inside pure ES module utilities (`src/utils/*.js`) so algorithms, formatters, and parsers run identically in both the browser and Node's built-in test runner (`node --test`).

### Layer Responsibilities

| Layer | Directory | Responsibility |
| --- | --- | --- |
| **Presentation** | `src/pages/`, `src/components/` | Role dashboards, modals, Leaflet map, command palette, editorial info sections |
| **State & Persistence** | `src/context/` | Role switching, bookings lifecycle, workers, alerts, `localStorage` sync, `EN/HI/MR` i18n |
| **Domain Data** | `src/data/` | Standardized 6-service catalog, preventive reminders, demo personas, 544-key dictionary |
| **Pure Engines** | `src/utils/` | Haversine math, cooperative matcher, bill splitter, voice NLP, WhatsApp links, export builders |
| **Verification** | `tests/` | Automated unit tests (`npm test`) enforcing math, safety, NLP, export, and i18n contracts |
| **Production Blueprint** | `supabase_schema.sql` | 9-table relational PostgreSQL schema ready for backend migration |

---

## 2. Booking Lifecycle & Backup Failover Flow

Every dispatch tracks a **7-stage cooperative lifecycle** with automatic primary-to-standby failover so urgent household repairs are never dropped.

```mermaid
sequenceDiagram
  actor Citizen
  participant UI as BookService / Voice Modal
  participant Matcher as matchingAlgorithm.js
  participant State as AppStateContext
  actor Primary as Primary Worker (Rahul)
  actor Backup as Standby Worker (Amit)

  Citizen->>UI: Submit normal or emergency request
  UI->>Matcher: rankWorkersForBooking(workers, coords, mode)
  Matcher-->>UI: Ranked list + Primary & Backup pairing
  Citizen->>State: Confirm Dispatch
  State->>Primary: Status → MATCHED (alert sent)

  alt Primary Accepts
    Primary->>State: Accept → ACCEPTED (workload +1)
  else Primary Declines / Conflict
    Primary->>State: Decline → REASSIGNED
    State->>Backup: Auto-failover dispatch (zero downtime)
    Backup->>State: Accept → ACCEPTED
  end

  Primary->>State: Start Service → IN_PROGRESS
  Primary->>State: Upload Before/After Proof → COMPLETED (earnings updated)
  Citizen->>State: Inspect Proof + Rate → RATED (rating & coop score updated)
  Citizen->>UI: Download PDF / TXT / HTML Receipt or Split Bill
```

---

## 3. Cooperative Smart Matching Algorithm

Implemented in [`src/utils/matchingAlgorithm.js`](../src/utils/matchingAlgorithm.js) using great-circle distances from [`src/utils/distance.js`](../src/utils/distance.js).

### Sub-Scores (0–100 scale)
1. **Skill Match (`skillScore`)**: `100` for direct category match, `50` if technician has alternate skills, `20` otherwise.
2. **Proximity (`distanceScore`)**: Computed via Haversine distance (`R = 6371 km`):
   - `≤ 2.0 km` → `100`
   - `≤ 5.0 km` → `80`
   - `≤ 10.0 km` → `60`
   - `> 10.0 km` → `30`
3. **Availability (`availabilityScore`)**: `100` if available, `0` if offline (`30` in emergency mode if not marked `emergency_eligible`).
4. **Citizen Rating (`ratingScore`)**: `Math.round((rating / 5.0) * 100)`.
5. **Cooperative Workload Balance (`workloadScore`)**: `clamp(100 - current_workload * 12, 20, 100)` — rewards under-utilized workers to prevent burnout and distribute income fairly.

### Composite Score Weights

| Factor | Standard Request | Emergency Request |
| --- | :---: | :---: |
| Skill Match | **40%** | 25% |
| Proximity Distance | 25% | **35%** |
| Immediate Availability | 15% | **25%** |
| Citizen Rating | 10% | 10% |
| Daily Workload Balance | 10% | 5% |

**ETA Calculation** (`estimateArrivalTimeMinutes`): `max(8, 5 + round((distanceKm / 20) * 60))` minutes assuming 20 km/h urban PCMC traffic plus 5-minute dispatch readiness.

---

## 4. Multilingual Pipeline (`EN` / `हिन्दी` / `मराठी`)

- **544 Translation Keys** in [`src/data/translations.js`](../src/data/translations.js) verified for **100% key parity** across `en`, `hi`, and `mr` in `tests/core.test.mjs`.
- **Live Chat Translation**: `ChatWidget.jsx` stores translation keys (`textKey`) for seeded and assistant replies rather than static strings, so toggling the language selector instantly re-renders the entire conversation history in the selected language.
- **Voice NLP Engine** ([`src/utils/voiceBooking.js`](../src/utils/voiceBooking.js)):
  - Accepts English, Hindi, Marathi, Hinglish, and Minglish input via Web Speech API (`SpeechRecognition`) or typed text.
  - Uses weighted keyword matching across all 6 categories, 7 PCMC/Pune ward aliases, emergency markers, and time-of-day hints.
  - Reads back confirmations via `speechSynthesis` in the chosen locale.
- **Unicode-Safe PDF Rendering** ([`src/utils/exportReceipt.js`](../src/utils/exportReceipt.js)):
  - Dynamically imports `jspdf` and `jspdf-autotable` (code-split from the initial bundle).
  - Generates crisp vector table PDFs for English/ASCII receipts and summary reports.
  - Automatically detects Devanagari / non-Latin characters via `hasNonLatinScript()` and renders pages through a high-DPI HTML5 `<canvas>` pipeline so Hindi/Marathi text and `₹` render cleanly without missing glyphs.

---

## 5. Security, Privacy & Iframe-Safe Design

- **No `window.open` / `window.alert` popups**: External WhatsApp links use `<a target="_blank" rel="noopener noreferrer">` with sanitized phone digits and `encodeURIComponent`. File exports use safe `Blob` object URLs with immediate cleanup.
- **XSS & CSV Formula Injection Protection**:
  - `escapeHtml()` escapes `& < > " '` in downloaded HTML receipts.
  - `escapeCsvCell()` follows RFC 4180 quoting and neutralizes leading `= + - @ \t \r` spreadsheet formula triggers.
  - `sanitizeFilenameSegment()` restricts downloaded filenames to `[a-zA-Z0-9_-]`.
- **Input Validation**: Contact form enforces strict **digits-only 10-character phone numbers**, optional regex-validated email, and 500-character message limits.
- **No Exposed Secrets**: Demo mode uses zero API keys or private credentials.

---

## 6. Relational Production Schema (`supabase_schema.sql`)

For post-hackathon deployment, the included [`supabase_schema.sql`](../supabase_schema.sql) defines 9 normalized tables:

1. `profiles` — Citizen, worker, and admin accounts
2. `workers` — Skills, coordinates, ratings, workload counters, emergency eligibility
3. `services` — Standardized cooperative rate catalog
4. `bookings` — Booking lifecycle, pricing, priority, assigned worker
5. `backup_assignments` — Primary/backup pairing and failover audit trail
6. `service_proofs` — Before/after image URLs, materials, geostamps, customer sign-off
7. `ratings` — Post-service scores, cooperative tags, review remarks
8. `maintenance_reminders` — Preventive upkeep schedule records
9. `bill_splits` — Shared apartment member shares and UPI settlement status
