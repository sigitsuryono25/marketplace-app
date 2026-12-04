# Marketplace

A Facebook-style local Marketplace web application built with **Next.js (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, and **Supabase** (Postgres + Storage).

## Features

- **Browse & Search**: Responsive marketplace grid (2–5 columns), real-time keyword search, category sidebar & mobile pills, and location filtering.
- **Create Listing (`/create` & `/create/item`)**: Listing type selection, drag-and-drop photo upload to Supabase Storage, form validation, and real-time live preview.
- **Listing Detail (`/item/[id]`)**: Full-size photo viewer, complete item details, seller contact email, share link, and `SOLD` status.
- **Stripe Connect & Buy Now (`/connect` & `/checkout/success`)**:
  - Sellers onboard via Stripe Express hosted onboarding (`/connect`) using their listing email.
  - Listings from onboarded sellers display a **Buy Now** button launching Stripe Checkout (Direct Charge with 10% platform fee).
  - Order confirmation page + Stripe webhook (`/api/stripe/webhook`) record paid orders in Supabase (`orders` table) and mark purchased items as `Sold`.
- **Message Seller**: Quick-reply presets and custom message form saved directly to Supabase (`messages` table) with no login required.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Lucide React
- **Backend**: Next.js Route Handlers + Supabase (PostgreSQL & Storage)
- **Deployment**: Vercel

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── listings/          # GET & POST listings
│   │   ├── listings/[id]/     # GET single listing
│   │   ├── messages/          # GET & POST buyer-to-seller messages
│   │   └── upload/            # POST image upload to Supabase Storage
│   ├── category/[slug]/       # Category-filtered marketplace view
│   ├── create/                # Listing type selection
│   ├── create/item/           # Create listing form + live preview
│   ├── item/[id]/             # Item detail + Message Seller
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx               # Main Marketplace homepage
├── components/
│   ├── layout/                # Header & Category Sidebar
│   ├── marketplace/           # ItemGrid & ItemCard
│   └── ui/                    # CategoryIcon
└── lib/
    ├── categories.ts          # Marketplace categories & slug helpers
    ├── marketplace-store.tsx  # Client state & API integration
    ├── supabase.ts            # Supabase client & server helpers
    ├── types.ts               # TypeScript interfaces
    └── utils.ts               # Formatting & className helpers
```

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=image
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

3. **Set up the database**:
   Run [`supabase-schema.sql`](./supabase-schema.sql) in your Supabase SQL Editor (or via `psql`) to create the `listings`, `messages`, `seller_accounts`, and `orders` tables, RLS policies, indexes, and storage policies.

4. **Register the Stripe Connect webhook (after deploying to Vercel)**:
   ```bash
   WEBHOOK_URL=https://your-app.vercel.app/api/stripe/webhook node --env-file=.env.local scripts/create-webhook.mjs
   ```
   Copy the printed `whsec_...` signing secret into `STRIPE_WEBHOOK_SECRET` in `.env.local` and Vercel Project Settings, then redeploy.

4. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run lint` — Run ESLint

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Add the environment variables from `.env.local` in **Project Settings → Environment Variables**.
4. Deploy and share your public `.vercel.app` URL.
