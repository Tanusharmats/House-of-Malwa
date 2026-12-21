# House of Malwa

Online store for authentic Ratlami Sev, built on the PERN stack (PostgreSQL, Express, React, Node.js) with a microservices backend.

## What is here now

`apps/storefront` is the customer website: React, Vite and Tailwind CSS. It runs as a **demo**: products, cart, checkout, payment and order tracking work in the browser with sample data and `localStorage`. No real orders or payments are made.

Pages: home, shop (filter, search, sort), product (packet-size selector), cart drawer, checkout, order confirmation, order tracking, recipes, our story, find us, FAQ.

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
