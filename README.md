# 🎮 PUBG Store — Premium PUBG Mobile Digital Marketplace

A modern, high-converting eCommerce front-end for selling PUBG Mobile digital
products: **UC top-ups, Royale Pass, game accounts, upgrades, gift cards & services**.
Dark futuristic gaming aesthetic, fully bilingual (**English / العربية** with RTL),
and a **day / night** theme toggle. Pure HTML/CSS/JS — no build step, no dependencies.

## ✨ Features

| Area | What's included |
|------|-----------------|
| **Storefront** | Animated hero, category grid, promo banner, featured & best-seller rails |
| **Shop** | Category filters, price-range slider, sorting, live search (debounced) |
| **Products** | Quick-view modal, quantity selector, related products, badges (Instant/Popular/Sale) |
| **Cart** | Slide-out drawer, quantity controls, promo codes, live totals — persisted in `localStorage` |
| **Checkout** | PUBG Player ID capture, 3 payment methods, order summary, success screen with order ID |
| **Auth** | Login / register modal, account page with order history |
| **Admin** | Dashboard with KPIs, 7-day sales chart, top products, orders table, product CRUD |
| **Trust/UX** | Customer reviews, FAQ accordion, newsletter, live-chat widget, toasts |
| **i18n** | Full EN/AR translation of every string + RTL layout mirroring |
| **Theme** | Light / dark mode, saved between visits |
| **Responsive** | Optimized for mobile, tablet & desktop |

## ▶️ Run it

Just open `index.html` in a browser — or serve the folder over HTTP for full
script execution (recommended):

```bash
powershell -ExecutionPolicy Bypass -File server.ps1 -Port 5177
```

Then visit **http://localhost:5177**.

> A tiny dependency-free static server (`server.ps1`) is included because this
> machine has no Node/Python. Any static server works too.

## 🔐 Demo admin access

Open the account icon → **Login** and use:

- **Email:** `admin@pubgstore.gg`
- **Password:** `admin`

You'll be redirected to the **Admin Dashboard**. Any other email/password logs in
as a regular customer (demo mode — no real backend).

## 💳 Demo promo codes

`PUBG10` (10% off) · `WELCOME` (15% off) · `UCBOOST` (20% off)

## 📁 Structure

```
pubg-store/
├── index.html        # App shell (header, footer, drawer, chat, modals)
├── css/styles.css    # Theme tokens, components, RTL & responsive rules
├── js/i18n.js        # EN/AR dictionary + t() helper
├── js/data.js        # Catalog, reviews, FAQ, promo codes (seed "database")
├── js/app.js         # SPA router, cart, auth, checkout, admin, chat
└── server.ps1        # Optional zero-dependency local static server
```

## 🔌 Going to production

This is a complete front-end. To make it a live store, wire these to a backend:
payment processing (Stripe/PayPal), a real auth service, an orders/products
database, and a UC-delivery API. All data currently lives in `localStorage`.
