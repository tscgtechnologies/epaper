# Hostinger Deployment Guide for NewsPaper ePaper

This guide provides step-by-step instructions for deploying the **NewsPaper ePaper** application to Hostinger Node.js Web Hosting or Hostinger VPS.

---

## 1. Prerequisites

- A **Hostinger account** with Node.js support (Hostinger Business Web Hosting, Cloud Hosting, or Hostinger VPS).
- A **PostgreSQL Database** (Hostinger PostgreSQL, Supabase, Neon, or ElephantSQL).
- A **GitHub account** containing your repository.
- A **Custom Domain** pointed to Hostinger nameservers / A record.

---

## 2. GitHub Repository Workflow

1. Commit and push your complete project code to your private/public GitHub repository.
   ```bash
   git add .
   git commit -m "Initial commit for NewsPaper ePaper platform"
   git push origin main
   ```

---

## 3. Hostinger Node.js Application Setup

1. Log in to your **Hostinger hPanel**.
2. Navigate to **Websites** -> Select your domain -> Click **Manage**.
3. Under the **Advanced** section, click on **Node.js**.
4. Click **Create Application** and set the following parameters:
   - **Node.js Version**: 18.x or 20.x
   - **Application Mode**: Production
   - **Application Root**: `/public_html` (or your subfolder)
   - **Application Startup File**: `server.js` (for Standalone Next.js build) or `npm run start`

---

## 4. Setting Environment Variables in Hostinger

In Hostinger hPanel -> **Node.js** -> **Environment Variables**, add:

```env
NODE_ENV=production
NEXT_PUBLIC_APP_NAME="NewsPaper ePaper"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
DATABASE_URL="postgresql://user:password@host:5432/epaper_db?schema=public"
JWT_SECRET="your-super-strong-32-character-secret-key-here"
STORAGE_PROVIDER="LOCAL"
LOCAL_STORAGE_DIR="public/uploads"
```

> **Note for Cloud Storage (Optional)**:
> If using Supabase or AWS S3 / Cloudflare R2, change `STORAGE_PROVIDER` to `SUPABASE`, `R2`, or `S3`, and set the corresponding S3/Supabase credentials in Hostinger.

---

## 5. Build and Migration Commands

Via Hostinger SSH terminal or hPanel Deployment pipeline:

1. **Install Dependencies**:
   ```bash
   npm install --production=false
   ```

2. **Run Prisma Migration**:
   ```bash
   npx prisma migrate deploy
   ```

3. **Seed Database (Initial Setup Only)**:
   ```bash
   npm run db:seed
   ```

4. **Build Next.js Standalone Application**:
   ```bash
   npm run build
   ```

5. **Start / Restart Application**:
   ```bash
   npm run start
   ```

---

## 6. Connecting Custom Domain & SSL

1. Go to **Domains** in Hostinger hPanel.
2. Assign your custom domain (e.g. `epaper.yournewspaper.com`).
3. Enable **Free SSL Certificate (Let's Encrypt)** with one click in hPanel.
4. Verify HTTPS redirection is active.

---

## 7. Troubleshooting & Logs

- **502 Bad Gateway / Application Error**: Check Node.js logs in Hostinger hPanel -> Node.js -> **View Logs**. Ensure `DATABASE_URL` is accessible from Hostinger server.
- **File Permissions**: Ensure `public/uploads` folder has write permissions (`chmod 755 public/uploads`).
