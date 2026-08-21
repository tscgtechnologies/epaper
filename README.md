# NewsPaper ePaper Platform

A complete, production-ready, Hostinger-compatible digital newspaper ePaper platform built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma ORM, PostgreSQL, and PDF.js.

---

## Features

- **Public ePaper Portal**:
  - Today's ePaper showcase with cover page thumbnails.
  - Main & District Edition categorizations.
  - Date selector navigation (Previous Day, Today, Next Day, Calendar dropdown).
  - Searchable digital archive (`/archive`) with state, district, date, and edition filtering.
  - Friendly empty states with "View Latest Edition" CTA fallback.

- **Custom PDF.js ePaper Reader**:
  - Full replica page rendering with smooth zooming (Zoom In/Out, Fit Width).
  - Single page vs 2-Page spread mode toggle.
  - Thumbnails drawer sidebar.
  - Fulltext page search with instant jump-to-page snippet results.
  - Keyboard shortcuts (`ArrowLeft`, `ArrowRight`, `+`, `-`, `F`).
  - Mobile responsive swipe touch gestures.
  - Share modal & configurable PDF download permission.

- **Admin Management Dashboard**:
  - Secure JWT cookie authentication & protected routes (`/admin`).
  - Statistics overview (Today's Publications, Active Editions, Processing Jobs, Failed Jobs).
  - Newspaper brand CRUD & custom primary colors.
  - Edition CRUD (State, District, City, Display order).
  - Drag-and-drop PDF upload form with duplicate edition/date protection.
  - Standalone Node.js background PDF processing (page dimension detection, text extraction, page thumbnail rendering).

- **Hostinger Portability**:
  - Zero Vercel-specific API dependencies.
  - Abstracted File Storage Provider (`LOCAL`, `SUPABASE`, `R2`, `S3`).
  - Fully deployable from GitHub to Hostinger Node.js hosting.

---

## Technology Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS & Lucide Icons
- **Database**: PostgreSQL & Prisma ORM
- **Authentication**: `jose` (JWT) & `bcryptjs`
- **PDF Engine**: `pdfjs-dist` & `@napi-rs/canvas`

---

## Local Development Setup

1. **Clone & Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Set your PostgreSQL database string:
   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/epaper_db?schema=public"
   ```

3. **Run Prisma Migrations & Seed Data**:
   ```bash
   npx prisma db push
   npm run db:seed
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Admin Credentials

- **Login URL**: `/admin/login`
- **Email**: `admin@epaper.com`
- **Password**: `admin123`

---

## Building and Verification

Verify the application builds cleanly using:

```bash
npm install
npm run build
npm run start
```

---

## Hostinger Deployment

See [HOSTINGER_DEPLOYMENT.md](HOSTINGER_DEPLOYMENT.md) for full step-by-step instructions.
