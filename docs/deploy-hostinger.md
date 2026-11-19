# Publish on Hostinger (managed Node.js hosting)

This app runs on Hostinger's **Node.js web app hosting** (Business or Cloud plans) with the plan's **MySQL** database. Hostinger builds the app, applies database changes and starts it for you.

Facts this guide relies on (Hostinger docs, read 2026-11-19): Node.js 18–24 are offered; Next.js apps are always built as a standalone server with output directory `.next`; environment variables are set in the app's dashboard; the app connects to MySQL at `127.0.0.1`; apps stopped when idle start again on the next visit.

## 1. Create the production database

hPanel → **Databases → MySQL Databases**: create a database and a user with a strong password (e.g. `u123456789_site` / `u123456789_site`). Write down the database name, user and password. Do **not** allow it in Remote MySQL: only the app on the same server needs it.

## 2. Put the code where Hostinger can deploy it

Either:
- **GitHub (recommended)**: push this repository to a private GitHub repo. Every push can redeploy.
- **Archive**: zip the project **without** `node_modules`, `.next`, `.env`, `uploads`, `src/generated`.

## 3. Create the Node.js app

hPanel → **Websites → Add website → Node.js app**:
- Source: your GitHub repo (or upload the archive)
- Node.js version: **24**
- Framework / application type: **Next.js**
- Build script: **build** (runs `prisma migrate deploy && next build`, so the tables are created and kept up to date on every deployment)
- Output directory: **.next**

## 4. Environment variables

In the app's **Environment Variables** section:

| Name | Value |
|------|-------|
| `DATABASE_URL` | `mysql://USER:PASSWORD@127.0.0.1:3306/DATABASE` (from step 1; %-encode `@ : / ? #` in the password) |
| `AUTH_SECRET` | a new random value of 32+ characters (`node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`) — never reuse the local one |
| `SITE_URL` | `https://your-domain.com` |
| `UPLOAD_DIR` | an **absolute** folder outside the app, e.g. `/home/u123456789/site-uploads` (create it in File Manager) |
| `PACKAGES_DIR` | an **absolute** folder outside the app for saved site packages, e.g. `/home/u123456789/site-packages` |
| `SETUP_KEY` | 12+ random characters; you type it once on `/setup` to create the first admin |
| `PRUNE_AFTER_BUILD` | `1` — after building, removes development-only packages and the build cache, so the site uses far fewer files (inodes) and less disk. The build log prints the file counts before and after. |

## 5. Deploy

Start the deployment. In the build log you should see `prisma migrate deploy` applying the migrations, then the Next.js build. When it shows **Running**, open your domain.

## 6. First admin and your site

Open `https://your-domain.com/setup`, enter the `SETUP_KEY`, then create your admin account. Choose "An empty site", or first upload a site package (a `.zip` saved from **Site tools** on your computer, e.g. the Starbucks site) and pick it. Setup closes itself once an admin exists.

Later, **Admin → Site tools** lets you save the site as a package, download it, install another package, or remove everything and start over (you return to `/setup`).

## 7. Check that uploaded images survive a redeploy

Hostinger doesn't document whether files written by the app survive a redeploy. After the first admin exists: upload an image in the admin, redeploy (push or "Redeploy"), and open the image again. If it is gone, tell the developer: media then moves to object storage (e.g. Cloudflare R2).

## Updating the site

Push to GitHub (or upload a new archive) and redeploy. Database changes are applied automatically by the build. Logs and the **Restart** button are on the app's dashboard.

## Local development

Local development uses the official **MariaDB** server (mariadb.org) on this PC: database `nocode_dev`, `DATABASE_URL="mysql://root:PASSWORD@127.0.0.1:3306/nocode_dev"` in `.env`. Then `npm run db:migrate`, `npm run db:seed`, and for the Starbucks site `npm run import:starbucks -- "C:\Users\Muham\starbucksmenuusa.com"`. Never point `.env` at the production database.
