# Product Requirements Document (PRD)

## Original Problem Statement
1. Initial request: "Build a widget that can be integrated with any website as an extension or hyperlink that makes the end user input pictures & later try on garments on their own body virtually."
2. Updated user direction (active scope): "Make a website for a silver jewellery store that deals in Indian-inspired jewellery, keep it minimalistic" with explicit choices:
   - Full e-commerce (add to cart + checkout online)
   - Both category and occasion filters

## Architecture Decisions
- **Frontend:** React + React Router (multi-page storefront experience)
- **Backend:** FastAPI with REST endpoints under `/api`
- **Database:** MongoDB via Motor (`MONGO_URL` from backend `.env`)
- **State Management:** React Context for cart state (`StoreContext`)
- **Design System:** Minimalist light theme based on generated design guidelines (`Playfair Display` + `Lato`, stone palette, generous whitespace)
- **Notifications:** Sonner toast for cart/contact feedback

## User Personas
- **Primary Shopper:** Style-conscious buyer seeking Indian-inspired silver jewellery for wedding/festive/daily use
- **Gift Buyer:** Visitor browsing by occasion and making quick purchases
- **Mobile-First Customer:** User browsing catalog and completing checkout from phone

## Core Requirements (Static)
- Minimalistic brand-forward storefront
- Product browsing and detail pages
- Filtering by both **category** and **occasion**
- Add-to-cart and cart quantity management
- Checkout flow and order confirmation page
- Responsive layout, clear typography, and strong visual hierarchy

## What’s Been Implemented (with dates)
### 2026-03-16
- Built full backend commerce API in `backend/server.py`:
  - `GET /api/products`
  - `GET /api/products/{product_id}`
  - `GET /api/filters`
  - `GET /api/cart/{cart_id}`
  - `POST /api/cart/{cart_id}/items`
  - `PUT /api/cart/{cart_id}/items/{product_id}`
  - `DELETE /api/cart/{cart_id}/items/{product_id}`
  - `POST /api/checkout`
- Added product seed data for Indian-inspired silver jewellery catalog.
- Built complete frontend with routes/pages:
  - Home, Shop, Product Detail, Cart, Checkout, Order Success, About, Contact
- Implemented cart persistence via local storage cart ID + backend cart APIs.
- Implemented category and occasion filters on Shop page.
- Implemented checkout form and order placement flow.
- Added loading/error states for Home, Shop, and Product pages (post-testing fix).
- Added extensive `data-testid` attributes for interactive and critical elements.
- Completed backend lint + frontend lint + manual curl/screenshot flow verification.

## Prioritized Backlog
### P0 (Critical)
- Integrate real payment gateway (Stripe/Razorpay) for production-grade transaction flow
- Add inventory validation at checkout to prevent overselling in concurrent orders

### P1 (Important)
- Add authentication for customer accounts and order history
- Add search, sort, and pagination on Shop page
- Add shipping fee/tax calculation and invoice-style order summary

### P2 (Enhancement)
- Wishlist and save-for-later
- Product reviews and ratings
- CMS-style admin panel for products, collections, and banners

## Features Remaining & Next Tasks List
1. Payment integration (secure and real, with transaction status callback)
2. Checkout hardening (coupon codes, tax logic, shipping zones)
3. Order management dashboard for store owner
4. SEO pass (metadata, OG tags, semantic enhancements)
5. Performance pass (image optimization and lazy-loading refinements)

