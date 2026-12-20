# Sahayog — Cooperative Pricing Models & Unit Economics

Sahayog eliminates extractive gig-platform commissions by operating as a **community cooperative ledger**. Pricing is transparent, standardized across wards, and designed to keep services affordable for households while letting local workers keep **100% of their earned service fee**.

---

## 1. Core Cooperative Principles

1. **0% Brokerage / Middleman Commission**: Customers pay the listed cooperative rate directly to the technician (UPI or cash on premises). No 20–30% platform deduction.
2. **Standardized Fair Rate Card**: Prevents surge exploitation during monsoon leaks, summer AC peaks, or power outages.
3. **Anti-Burnout Workload Cap (5 Jobs / Day)**: Ensures quality workmanship and distributes demand across more cooperative members.
4. **Standby Readiness Credits**: Backup technicians who remain on call for emergency failover earn cooperative readiness credits (modeled at **₹650** in the technician ledger).
5. **Preventive Maintenance Savings**: Scheduled upkeep (AC jet wash, RO filter flush, annual earth-leakage inspection) lowers costly emergency breakdowns for housing societies.

---

## 2. Standardized Cooperative Rate Catalog

All base prices below come directly from [`src/data/servicesData.js`](../src/data/servicesData.js).

| ID | Service | Category | Base Rate (INR) | Est. Duration | Typical Scope |
| --- | --- | --- | :---: | :---: | --- |
| `s1` | **Electrical Repair** | Electrical | **₹450** | 45 mins | Short circuits, switchboards, outlets, MCB trips, fan/light fixtures |
| `s2` | **Plumbing Service** | Plumbing | **₹400** | 60 mins | Pipe leaks, tap fixtures, sink drains, flush valves, tank overflow |
| `s3` | **Deep Home Cleaning** | Cleaning | **₹799** | 120 mins | Kitchen degreasing, bathroom descaling, balcony scrubbing, dust removal |
| `s4` | **AC Servicing & Gas Check** | Appliance Repair | **₹650** | 60 mins | Jet pump filter wash, condenser cleaning, pressure check |
| `s5` | **Community Gardening** | Gardening | **₹499** | 90 mins | Lawn trimming, pruning, organic fertilization, balcony/terrace beds |
| `s6` | **Home Chef & Cooking** | Cooking | **₹550** | 90 mins | Homemade meal prep, tiffin prep, small family dining |

> **Materials Policy**: Spare parts (e.g., 16A modular sockets, copper sleeves, flush valves) are logged transparently inside the technician's Before/After proof notes at actual retail cost — never marked up.

---

## 3. Worker Take-Home Comparison (Illustrative Model)

Comparing a representative **4-job day** (~₹2,000 gross billing) for an urban service technician:

| Metric | Traditional Gig Marketplace (25% Fee) | Sahayog Cooperative (0% Fee) | Monthly Difference (24 workdays) |
| --- | :---: | :---: | :---: |
| Daily Gross Customer Spend | ₹2,000 | ₹2,000 | — |
| Platform Commission / Fee | −₹500 (25%) | **₹0 (0%)** | **+₹12,000 saved** |
| **Worker Net Daily Take-Home** | ₹1,500 | **₹2,000** | **+33% higher earnings** |
| Emergency Surge Markup | Often 1.3×–1.8× | Standardized base rate | Predictable household bills |
| Backup Standby Credit | None | Tracked readiness credits | Supports reliable failover |

---

## 4. Shared Apartment & Society Bill-Splitting Model

Implemented in [`src/utils/billSplitter.js`](../src/utils/billSplitter.js):

- **Exact Equal Split with Rounding Adjustment**:
  - For total amount `T` and `n` flatmates/members:
  - First `n - 1` members pay `share = round(T / n, 2)`.
  - Final member pays `T - share * (n - 1)` so shares always sum to **exactly `T`** (verified in `tests/core.test.mjs`).
- **Direct UPI Deep Links**: Generates standard NPCI `upi://pay?pa=...&pn=...&am=...&cu=INR&tn=...` links for instant peer-to-peer settlement with zero gateway fee.
- **Audit Trail in Receipts**: Confirmed splits appear directly inside the formatted **PDF**, **TXT**, and **HTML** service receipts alongside member payment status (`PAID` / `PENDING`).

---

## 5. Preventive Maintenance Economics

Three pre-configured society/household upkeep schedules (`INITIAL_MAINTENANCE_REMINDERS`):

| Schedule | Service | Est. Cost | Cycle | Value Created |
| --- | --- | :---: | :---: | --- |
| Quarterly AC Deep Jet Clean & Filter Wash | `s4` | **₹650** | Quarterly | Helps prevent higher cooling energy bills and compressor wear |
| RO Water Purifier Membrane & Filter Flush | `s2` | **₹400** | Semi-annual | Maintains water quality and extends membrane life |
| Annual Earth Leakage & Main Board Check | `s1` | **₹450** | Annual | Reduces short-circuit and fire hazard risks |

Residents can convert any reminder into a matched cooperative dispatch with **one click** from the Citizen Hub.

---

## 6. Long-Term Financial Sustainability (Post-Demo Proposal)

While customer-to-worker service transactions remain **0% commission**, real-world cooperative operations (cloud hosting, verification checks, SMS/WhatsApp API fees) can be funded via optional non-extractive channels:
- **Modest Housing Society Annual Subscriptions** (shared across 100+ flats for priority ward coverage and scheduled maintenance audits).
- **Municipal / Smart-City Cooperative Grants** (digital skilling and local employment inclusion programs).
- **Transparent Micro-Membership Fee** capped as a flat monthly cooperative contribution rather than a percentage cut of every repair.
