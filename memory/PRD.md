# Product Requirements Document (PRD)

## Original Problem Statement Timeline
1. Initial request: virtual try-on garment widget for external websites.
2. Pivot #1: minimal silver jewellery e-commerce website.
3. Pivot #2 (active): build a culturally rich + minimal website inspired by Instagram page `@arcloomofficial`.
4. Pivot #3 (active): full ArcLoom e-commerce + admin CMS + built-in analytics dashboard, dark royal palette, palace parallax section.

## Active Scope (Current)
- Website type: **Full e-commerce storefront + admin CMS**
- Pages: **Home, Collections, Product Detail, Cart, Checkout, Order Success, Contact, Admin Login, Admin Dashboard**
- CTAs: **WhatsApp inquiry + Instagram DM + Contact form + Add-to-cart/checkout**
- Brand line: **“Inherited from dynasties, made for today”**
- Inspiration direction: **Divani-inspired ultra-rich royal heritage aesthetic** (not copied)
- Theme direction: **Dark maroon + gold + black**
- Palace hero requirement: **large parallax palace section on scroll**
- Payment status: **Razorpay intentionally skipped in this phase**

## Architecture Decisions
- **Frontend:** React + React Router
- **Backend:** FastAPI with public commerce APIs + protected admin APIs
- **Database:** MongoDB via Motor
- **Design System:** Dark royal design language (maroon/gold/black), editorial couture layouts, palace parallax visuals
- **Admin Auth:** JWT-based admin login (seeded default credentials)
- **Analytics Strategy:** In-app event tracking (`page_view`, `add_to_cart`, `checkout_start`, `order_placed`) stored in MongoDB

## User Personas
- **Heritage Fashion Buyer:** Wants regal Indian drapes with premium storytelling
- **Event Shopper:** Browses by occasion (wedding/reception/festive) and inquires quickly
- **Instagram-led Visitor:** Lands from social profile and expects visual continuity

## Core Requirements (Static)
- Cultural storytelling + luxury storefront experience
- Collection browsing with category + occasion filters
- Full cart + checkout + order confirmation flow
- Admin CMS for products, pricing, discount, collections (no code changes needed)
- Admin metrics dashboard for footfall/revenue/orders/inquiries/subscribers
- Fully responsive UI and consistent testability with `data-testid`

## What’s Been Implemented (with dates)
### 2026-03-16 — Silver Jewellery Build (previous phase)
- Built full e-commerce flow and API suite (products/cart/checkout).

### 2026-03-16 — ArcLoom Rebrand & Scope Pivot (current phase)
- Reworked frontend into ArcLoom catalog inquiry experience:
  - Routes: `/`, `/collections`, `/product/:productId`, `/contact`
  - New navbar/footer with WhatsApp + Instagram CTA links
  - Hero section with brand statement and regal visual direction
  - Dynasty-Heritage-Craft marquee + storytelling + Instagram-reference section
- Reworked product cards and product detail pages for **inquiry-first conversion**.
- Updated contact page to concierge style with form + direct action buttons.
- Updated backend catalog seed to ArcLoom fashion inventory and auto-reseed logic when legacy dataset is present.
- Maintained API stability; testing now includes product detail endpoint coverage.
- Completed lint, curl checks, screenshot walkthroughs, and testing-agent validation (frontend/backend 100%).

### 2026-03-16 — Ultra-Rich Storefront Uplift (Divani-inspired)
- Upgraded ArcLoom UI to a more premium editorial experience with:
  - rotating palace hero, heritage top strip, richer typography hierarchy
  - manifesto section, couture banner cards, runway bracket, and extended storytelling blocks
  - improved collection page composition (mobile chips + desktop sidebar + richer grid rhythm)
  - enhanced product detail panel (gallery strip + styling note + luxury panel treatments)
  - elevated footer with newsletter capture interaction
- Preserved storefront-only flow and inquiry-first conversion.
- Completed self QA screenshots and testing-agent regression (`iteration_3.json`): frontend success rate 100%.

### 2026-03-17 — Full E-commerce + Admin CMS + Analytics Build
- Implemented full commerce-enabled frontend routes:
  - `/cart`, `/checkout`, `/order-success`
- Checkout now supports current phase modes: `cod` and `razorpay_pending` with clear UX notice for disabled payment integration.
- Implemented protected admin suite:
  - `/admin/login` (default seeded credentials)
  - `/admin` dashboard with tabs: Overview, Products, Collections, Discounts, Orders, Users
- Implemented admin backend APIs for:
  - Products CRUD (create/update price-stock-discount/delete)
  - Collections CRUD
  - Discounts CRUD
  - Orders + user-data retrieval
  - Metrics aggregation (revenue, orders, visits, sessions, inquiries, subscribers)
- Implemented data capture + analytics:
  - Contact inquiries persisted to DB
  - Newsletter subscriptions persisted to DB
  - Route/event tracking persisted to DB (`page_view`, `add_to_cart`, `checkout_start`, `order_placed`)
- Added dark royal visual overhaul and palace parallax section on Home.
- QA status:
  - Lint clean (backend + frontend)
  - Manual curl + screenshot flows passed
  - Testing agent regression passed (`iteration_4.json`) with minor issues fixed afterward.

## Prioritized Backlog
### P0 (Critical)
- Integrate real Razorpay payment order creation + signature verification + webhook handling
- Add role-based admin access (owner vs catalog manager)

### P1 (Important)
- Add product variant matrix (size/color/customization) and inventory per variant
- Add order status update workflow (processing, shipped, delivered)

### P2 (Enhancement)
- Add appointment booking for bridal consultations
- Add multilingual content (English/Hindi)
- Add editorial blog (“Dynasty Diaries”) for SEO and storytelling

## Features Remaining & Next Tasks List
1. Activate Razorpay live integration (currently intentionally disabled per user choice)
2. Add media upload pipeline (direct image/video upload instead of URL-only)
3. Add advanced analytics cards (conversion rate, top products by revenue, repeat customer signal)
4. Improve image/video optimization and lazy-loading strategy for performance
5. Add structured SEO metadata + social share cards for collection pages

