# Specification

## Summary
**Goal:** Build the MVP of “Home Maker,” a Zepto-style quick delivery app for household essentials with browsing, cart, fast checkout, and order tracking, using Internet Identity for ordering and persistent order history.

**Planned changes:**
- Create frontend screens and navigation: Catalog/Home, category filter + search, (minimal) product details, Cart, Checkout, Order Confirmation, Orders/Tracking (history + details).
- Implement Internet Identity sign-in/out and gating: browse/cart while signed out; require sign-in to place orders and view cross-session order history/tracking.
- Implement backend (single Motoko actor) data models and persistence for catalog items and user orders, including status progression (Placed → Confirmed → Packing → Out for delivery → Delivered).
- Seed a realistic sample catalog (30–60 items) across at least 6 categories with price, unit/size, and image placeholder references.
- Apply a consistent “Home Maker” visual theme across the app (non-blue, non-purple primary color) including styled empty/loading/error states.
- Add generated static assets (logo, hero banner, category icons) and use them in the UI from `frontend/public/assets/generated`.

**User-visible outcome:** Users can browse and search household essentials by category, build a cart, sign in with Internet Identity to place an order via a simple checkout form, receive an order confirmation with an order ID, and view order status/tracking and past orders when signed in.
