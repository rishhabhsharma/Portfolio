# Product Requirements Document (PRD)

## Original Problem Statement Timeline
1. Initial request: virtual try-on garment widget for external websites.
2. Pivot #1: minimal silver jewellery e-commerce website.
3. Pivot #2 (active): build a culturally rich + minimal website inspired by Instagram page `@arcloomofficial`.

## Active Scope (Current)
- Website type: **Catalog with inquiry** (no checkout requirement in active scope)
- Pages: **Home, Collections, Product Detail, Contact**
- CTAs: **WhatsApp inquiry + Instagram DM + Contact form**
- Brand line: **“Inherited from dynasties, made for today”**
- Inspiration direction: **Divani-inspired ultra-rich royal heritage aesthetic** (not copied)

## Architecture Decisions
- **Frontend:** React + React Router
- **Backend:** FastAPI (`/api/products`, `/api/filters`, `/api/products/{id}` used actively)
- **Database:** MongoDB via Motor
- **Design System:** “Royal Sandstone” light theme, maroon-gold palette, Playfair + Lato, minimal-but-regal composition
- **Data Source Strategy:** curated seed catalog + user-provided Instagram screenshot references

## User Personas
- **Heritage Fashion Buyer:** Wants regal Indian drapes with premium storytelling
- **Event Shopper:** Browses by occasion (wedding/reception/festive) and inquires quickly
- **Instagram-led Visitor:** Lands from social profile and expects visual continuity

## Core Requirements (Static)
- Cultural storytelling with minimalist layout
- Collection browsing with category + occasion filters
- Detailed product page with inquiry-first conversion
- Contact page with concierge positioning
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

## Prioritized Backlog
### P0 (Critical)
- Add CMS/admin controls for easy product and image updates by non-technical team
- Persist contact inquiries to backend (currently toast-only on frontend)

### P1 (Important)
- Add lookbook/reel embedding section tied to Instagram posting cadence
- Add product variant support (size, color, blouse customization notes)

### P2 (Enhancement)
- Add appointment booking for bridal consultations
- Add multilingual content (English/Hindi)
- Add editorial blog (“Dynasty Diaries”) for SEO and storytelling

## Features Remaining & Next Tasks List
1. Wire contact form submissions to backend + database
2. Add lightweight admin editing for catalog records
3. Add curated “by event” landing modules (Mehendi, Sangeet, Reception)
4. Improve image pipeline (optimized assets, optional CDN)
5. Add structured SEO metadata for social sharing and search visibility
6. Optional next phase: enable full ecommerce (cart + checkout + payments) when user re-confirms

