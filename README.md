# D3 — Quote Calculator, Configurator & Booking/Intake (demo)

Functional fictional demo for Mazen's review. **«بيت الخدمات» / Bayt Services is invented; all prices, customers, quotes, bookings and leads are fictional demo data.** No prospect branding/photos/prices, nobody contacted.

Live: https://d3-quote-demo.vercel.app

## Demo accounts (cheat-sheet for Mazen only — never leave with a prospect)

All passwords: `demo1234`

| Role | Email |
|---|---|
| Owner (edits price rules) | owner@demo.local |
| Staff (queues/status/calendar, no price-rule editing) | staff@demo.local |

Reset seed: Admin → Activity log → Reset demo seed. Tracking test: code `CFG-1001`, mobile `01012345678`.

## What works

Four modes, one shared core (records, codes, status flows, tracking, admin):

1. **Configurator** — made-to-order furniture (sofa/table/wardrobe/bed), width/depth/height, material multipliers (beech/oak/walnut), fabric/finish, options, live itemised price breakdown, deposit % + balance, production lead time, submit → tracking code, production status by code+phone.
2. **Estimator** — cleaning/service by area m², rooms, bathrooms, type (regular/deep/move-in), frequency discounts, add-ons, zone fee, ±10% price range, visit date + time slot booking, Egyptian-mobile validation.
3. **Rental calendar** — 4 fictional cars, 6-week availability calendar with booked + admin-blocked days crossed out, conflict detection blocks confirmation, daily rate × days, deposit %, pickup/delivery zone fee, confirmation code.
4. **Intake/qualifier** — project type, location, budget range, timeline, details → scored lead (hot/warm/cold) in admin queue.

Admin: KPIs, queues by type with per-type status flows, price-rule editing (configurator EGP/m², material multipliers, deposit %, cleaning EGP/m², deep multiplier, rental deposit %) reflected instantly in public calculators, calendar date blocking/unblocking reflected in rental, customers rollup, reports by type + lead-to-quote conversion, activity + notification log (demo-style, nothing actually sent), owner/staff roles, printable quote/booking (Print / PDF), seed of 10 historical records in mixed states + 1 maintenance block, resettable.

Validation + error states (Egyptian mobile, dimension/area ranges, past dates, unavailable rental days), empty states, price breakdown transparency in every mode. AR RTL default + EN toggle, phone-first.

## Stack honesty

One Next.js app on Vercel. State persists in browser `localStorage` — admin changes reflect in the public views **in the same browser**; this is not multi-user and not a server database. **Laravel/MySQL is not running in this demo.**

## Client-ready mapping (Laravel + Next.js + MySQL)

Per Phase 3 spec §D3-E/F: Laravel API-first (`/api/v1`, Sanctum cookie auth, policies with `tenant_id` row scoping), MySQL 8, Redis queue/cache, Next.js frontend, S3-compatible storage for attachments/PDFs, queued notifications (WhatsApp Business API / SMS as paid integrations), idempotency key on quote/booking submit, signed URLs for PDFs, daily backups. Price formulas, deposit %, lead times and packages come from the client in discovery — the demo proves the mechanism, never the prospect's real prices.

Core tables: `tenants`, `users`, `roles/permissions`, `customers`, `service_modes`, `price_rules` (per-m² rates, multipliers, deposit %, versioned), `configurator_items` + `materials` + `options`, `quotes` + `quote_items` (price snapshots), `bookings` (service visits), `resources` (cars/rooms/staff) + `resource_rates`, `availability_blocks`, `rental_bookings`, `leads` (budget/timeline/score), `status_history`, `notifications_log`, `audit_logs`.

Business rules carried from spec: quote price honoured until expiry; deposit due before production/pickup; availability = no overlapping confirmed booking or block (checked server-side in a transaction in production); rule changes apply to new quotes only, existing quotes keep snapshots; lead score from budget × timeline.
