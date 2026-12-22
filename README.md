# House of Malwa

Online store for authentic Ratlami Sev, built on the PERN stack (PostgreSQL, Express, React, Node.js) with a microservices backend.

## What is here now

`apps/storefront` is the customer website: React, Vite and Tailwind CSS. It runs as a **demo**: products, cart, checkout, payment and order tracking work in the browser with sample data and `localStorage`. No real orders or payments are made.

Pages: home, shop (filter, search, sort), product (packet-size selector and 3D packet), cart drawer, checkout, order confirmation, order tracking, recipes, our story, find us, FAQ.

### Admin panel (`/admin`)

Sign in with a demo account (shown on the sign-in page): `admin@houseofmalwa.in` / `admin123` (super admin), `manager@houseofmalwa.in` / `manager123`, `support@houseofmalwa.in` / `support123`.

- Dynamic dashboard: date range, revenue, orders, average order, customers, packs sold, revenue per day against the previous period, orders by status, top products, sales by packet size and state, low stock, recent orders. Each user can show, hide and reorder the sections.
- Orders: filter, search, bulk status updates, order detail with timeline, cancel and refund (stock returns). Status changes appear on the customer's Track order page.
- Products and packet sizes (prices, MRP, stock, live or draft, pack colours), categories, inventory adjustments.
- Customers, review moderation, homepage and announcement text, FAQ, store settings (shipping, GST, FSSAI, GSTIN).
- Users and roles with a permissions matrix, plus an audit log of every change. CSV export.

All data lives in `src/lib/db.js` in the browser's `localStorage`, so the admin login is **not real security**. In production these screens call the Auth, Product, Order, Inventory, CMS, Review and Admin services, with permissions checked on the server.

## Run it locally

```bash
cd apps/storefront
npm install
npm run dev
```

## Deploy on Netlify

`netlify.toml` at the repo root holds the settings. In Netlify, choose **Add new site → Import an existing project → GitHub → House-of-Malwa**. Netlify reads the build settings from `netlify.toml`.

## Planned backend

13 Express + Prisma services behind an NGINX gateway: Authentication, User, Product, Category, Cart, Order, Payment, Inventory, CMS, Search, Notification, Review and Admin, with Redis, RabbitMQ and S3. The demo data in `apps/storefront/src/data` and `src/lib` mirrors what those services will return, so the storefront can switch to the real APIs later.

```
apps/        storefront (now), admin (planned)
services/    the 13 microservices (planned)
packages/    shared code (planned)
infra/       nginx, docker-compose, k8s, monitoring (planned)
```
