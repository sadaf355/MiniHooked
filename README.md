# MiniHooked

A handmade-crochet online store with two sides:

- **Customer site** (React + Vite + Tailwind): browse, wishlist, cart, checkout with UPI QR payment, custom orders, reviews, account.
- **Admin panel** (`/admin`): products, categories, orders and payment verification, custom orders, returns, reviews, customers, analytics and every piece of storefront content under **Settings**.
- **Backend** (`backend/`): Express + Prisma + PostgreSQL, Cloudinary for images, optional Resend email and Telegram alerts.

Nothing on the storefront is hardcoded. Store name, hero, highlights, About text, policies, FAQs, contact details, UPI ID, Instagram handle and shipping/tax all come from **Admin → Settings**.

## Run it locally

You need Node.js 18+ and a PostgreSQL database (a free Neon or Supabase one works).

```bash
# 1. Backend
cd backend
cp .env.example .env        # fill in DATABASE_URL, two different JWT secrets, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npx prisma migrate deploy   # creates the tables
npm run seed                # creates your admin account and empty settings
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal, project root)
cp .env.example .env        # VITE_API_URL=http://localhost:5000
npm install                 # use npm install, not npm ci (a dependency was added)
npm run dev                 # http://localhost:5173
```

Log in with the admin email and password from `backend/.env`, then open **Admin → Settings** and fill in your store.

Generate secrets with:
`node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

## Deploy (free tier)

1. **Neon**: create a database. Use the *direct* connection string for migrations.
2. **Render** (backend): root `backend`, build `npm install`, start `npm start`. Set `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL` (your Vercel address, no trailing slash), `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12+ characters), Cloudinary keys, and optionally `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_ALERT_EMAIL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. Run `npm run migrate:deploy` once, then `npm run seed`.
3. **Vercel** (frontend): build `npm run build`, output `dist`, set `VITE_API_URL` to the Render address. `vercel.json` already makes page refreshes work.
4. Point a free uptime pinger (UptimeRobot or cron-job.org) at `https://<your-render-address>/health` every 10 minutes to reduce cold starts.

## Payments

Customers pay by UPI QR, enter their UTR (and optionally a screenshot), and you confirm the payment in **Admin → Orders**. Cash on delivery is also supported. The order is only confirmed, and stock only reduced, once you mark it paid (or immediately for COD).

## Scripts

| Where | Command | What it does |
|---|---|---|
| root | `npm run dev` / `build` / `lint` | frontend dev server, production build, lint |
| `backend` | `npm run dev` / `start` | backend with reload / production start |
| `backend` | `npm run migrate:deploy` | apply database migrations |
| `backend` | `npm run seed` | create admin account and empty settings |
