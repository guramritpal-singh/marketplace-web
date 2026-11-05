# Marketplace – Next.js web app

Next.js 16 (App Router) + React 19 + TypeScript UI for a Spring Boot backend kept in a separate project (`<backend-dir>` below).

## Run

```bash
# 1. backend (terminal 1)
cd <backend-dir> && mvn spring-boot:run     # :8080

# 2. web (terminal 2)
npm install
npm run dev                                                   # http://localhost:3000
```

Production: `npm run build && npm start`.

| Env var | Default | Purpose |
|---|---|---|
| `API_URL` | `http://localhost:8080` | backend base URL (server components + the `/api` proxy) |
| `ALLOWED_DEV_ORIGINS` | *(none; `192.168.*.*` and `10.*.*.*` are always allowed)* | `next dev` only: extra hostnames you open the site by. Without this, a page opened by IP or hostname other than localhost is shown but its buttons do nothing (Next blocks the dev scripts). Restart `next dev` after changing it |

Copy `.env.example` to `.env.local` to change it.

## Code layout

```
app/                  routes only (one folder per page)
template/             the page frame used by every route (MainTemplate)
  header/ nav/ footer/    SiteHeader (logo, title, cart summary), MainNav (dark bar), SiteFooter
  panels/                 Panel plus the side panels: search, categories, cart, account, information
components/           reusable pieces, one folder per feature
  cart/ catalog/ cms/ reviews/ providers/
lib/                  API client and types, formatting
```

`MainTemplate` lays out three columns: search and categories on the left, the page in the
middle, cart summary / account / CMS pages on the right (stacked on narrow screens, page first).

## Plugin-aware UI

The backend can have drop-in plugins (see `<backend-dir>/PLUGINS.md`). The root layout reads
`GET /api/plugins` on every request and the UI adapts, with no web rebuild when a backend plugin is added or removed:

| Backend plugin | What appears in the web app |
|---|---|
| `reviews` | rating summary, review list and "write a review" form on product pages |
| `promotions` | promo code box in the cart; discount lines in cart, checkout and order detail |
| `search` | `/search` gets category and price facets with counts, in-stock filter, sorting and paging; the header box suggests product names as you type. Without it `/search` is a plain keyword search |
| `payments-sandbox` (any payment gateway) | checkout shows a payment method and token field from `GET /api/payment-methods`; declines show the gateway message; orders show Paid. With no gateway, orders stay unpaid |
| `cms` | announcement banner above the header, footer links to published pages, and `/pages/[slug]` (plain-text bodies; only `/…` and `https://…` links are rendered) |
| `pos` | Nothing here any more: the till (and the plugin and cashier admin screens) moved to the separate staff app (port 3002) |

Components check `usePlugin('<id>')` (client) or `loadedPluginIds()` (server). Discount lines render for any plugin
because the API returns generic `adjustments`.

## How it talks to the backend

- **Server components** (home, category, product, search) fetch the backend directly, so pages are server-rendered with real data and SEO-friendly metadata.
- **Browser code** (cart, checkout, login, account, orders) calls same-origin `/api/*`, which `next.config.mjs` proxies to the backend. No CORS setup is needed.
- **Cart** is kept in `localStorage` (product id + quantity only); `/cart` and `/checkout` ask `POST /api/cart/quote` for authoritative prices and stock.
- **Auth** token is kept in `localStorage` and sent as a bearer token. Simple, but readable by any script on the page (XSS). For production, move it to an httpOnly cookie set by a Next.js route handler / BFF.

## Pages

`/` · `/category/[id]` · `/product/[id]` · `/search?q=` · `/cart` · `/checkout` (guest or logged in) · `/login` · `/register` · `/account` · `/orders` · `/orders/[id]`
