# LUXORA – Vercel & Cloud Deployment Guide

This guide provides end-to-end instructions for deploying the **LUXORA Luxury Watch Booking & Management System** to production using **Vercel** for the high-performance React frontend and cloud infrastructure for the Node.js API and MySQL database.

---

## 1. Architectural Architecture for Production

```
                                      +--------------------------+
                                      |   End User Browser       |
                                      +-------------+------------+
                                                    |
                                      +-------------v------------+
                                      |    VERCEL EDGE NETWORK   |
                                      |  (React + Vite Frontend) |
                                      |  https://luxora.vercel.app
                                      +-------------+------------+
                                                    | HTTPS REST API Calls
                                                    | (VITE_API_URL)
                                      +-------------v------------+
                                      |     BACKEND API SERVER   |
                                      |  (Express + TypeScript)  |
                                      |  Hosted on Render/Railway|
                                      +-------------+------------+
                                                    | MySQL Protocol (SSL)
                                      +-------------v------------+
                                      |    CLOUD MYSQL DATABASE  |
                                      |   (TiDB / Aiven / RDS)   |
                                      |       Port 3306/4000     |
                                      +--------------------------+
```

> **Why separate frontend on Vercel and backend on Render/Railway?**
> Vercel is optimized for static edge delivery and serverless lambdas. Because MySQL relies on stateful connection pools and transaction row locks (`FOR UPDATE` during watch reservations), running the Express backend as a long-lived service on Render or Railway ensures reliable database connection pooling, zero cold starts, and seamless booking transactions.

---

## 2. Step 1: Provision a Cloud MySQL Database (Free)

Your local MySQL instance (`localhost:3306`) is only accessible to your machine. For production, provision a free managed MySQL database:

### Option A: TiDB Cloud Serverless (Recommended – 5 GB Free MySQL Compatible)
1. Sign up at [https://tidbcloud.com](https://tidbcloud.com).
2. Create a free **Serverless Cluster**.
3. Under **Connect**, select **General Client** to obtain:
   * Host (e.g., `gateway01.us-east-1.prod.aws.tidbcloud.com`)
   * Port (typically `4000`)
   * User (e.g., `xxxxxx.root`)
   * Password
   * Database name (`luxora_db`)
4. Download or copy the CA certificate (TiDB uses SSL encryption).

### Option B: Aiven for MySQL (Free Tier)
1. Sign up at [https://aiven.io](https://aiven.io).
2. Create a free **MySQL** instance.
3. Copy the Service URI or Host, Port, User, and Password.

### Import LUXORA Database Schema & Seeds:
Using your terminal, import the complete schema and seed data into the remote cloud database:
```bash
# 1. Run schema creation
mysql -h <CLOUD_HOST> -P <CLOUD_PORT> -u <CLOUD_USER> -p <CLOUD_DB_NAME> < database/schema.sql

# 2. Run seed data (Watches, Brands, Categories, Users, Inventory)
mysql -h <CLOUD_HOST> -P <CLOUD_PORT> -u <CLOUD_USER> -p <CLOUD_DB_NAME> < database/seed.sql
```

---

## 3. Step 2: Deploy the Backend API (Render / Railway)

### Deploying on Render (Free Web Service):
1. Create a free account at [https://render.com](https://render.com).
2. Click **New +** > **Web Service**.
3. Connect your GitHub repository (`WATCH-DBMS`).
4. Configure the service:
   * **Root Directory**: `backend`
   * **Runtime**: `Node`
   * **Build Command**: `npm install && npm run build`
   * **Start Command**: `npm run start` (or `node dist/server.js`)
5. Add the following **Environment Variables**:
   * `NODE_ENV`: `production`
   * `PORT`: `5001`
   * `DB_HOST`: `<your-cloud-db-host>`
   * `DB_PORT`: `<your-cloud-db-port>`
   * `DB_USER`: `<your-cloud-db-user>`
   * `DB_PASSWORD`: `<your-cloud-db-password>`
   * `DB_NAME`: `luxora_db`
   * `DB_SSL`: `true`
   * `JWT_SECRET`: `<your-generated-random-32-char-secret>`
   * `JWT_EXPIRES_IN`: `7d`
   * `CLIENT_URL`: `https://luxora-watch.vercel.app` (or `*`)
6. Click **Deploy Web Service**.
7. Once deployed, test your API:
   ```bash
   curl https://<your-render-service>.onrender.com/api/health
   ```
   *Expected response:* `{"status":"online","system":"LUXORA Luxury Watch Booking & Management API"}`

---

## 4. Step 3: Deploy the Frontend to Vercel

### Method A: Deploy via GitHub (Recommended)
1. Push your code to GitHub:
   ```bash
   git add .
   git commit -m "feat: prepare production deployment for Vercel"
   git branch -M main
   git remote add origin https://github.com/<your-username>/WATCH-DBMS.git
   git push -u origin main
   ```
2. Log in to [https://vercel.com](https://vercel.com).
3. Click **Add New...** > **Project**.
4. Import your `WATCH-DBMS` GitHub repository.
5. In the configuration screen:
   * **Framework Preset**: `Vite`
   * **Root Directory**: Click `Edit` and select `frontend` (or leave as root; LUXORA includes a root `vercel.json`)
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
6. Expand **Environment Variables** and add:
   * **Key**: `VITE_API_URL`
   * **Value**: `https://<your-render-service>.onrender.com/api`
7. Click **Deploy**.

---

### Method B: Deploy via Vercel CLI

If you prefer deploying directly from your terminal:

1. Install or run the Vercel CLI:
   ```bash
   npx vercel
   ```
2. Follow the interactive prompts:
   * **Set up and deploy?**: `y`
   * **Which scope?**: Select your Vercel account
   * **Link to existing project?**: `n`
   * **Project name?**: `luxora-luxury-watches`
   * **In which directory is your code located?**: `./frontend`
   * **Auto-detected Project Settings (Vite)**: Select `y`
3. Add your production environment variable:
   ```bash
   npx vercel env add VITE_API_URL production
   # Enter value: https://<your-backend-domain>.com/api
   ```
4. Deploy to production:
   ```bash
   npx vercel --prod
   ```

---

## 5. Pre-Configured Deployment Assets in LUXORA

The following configurations have been pre-installed in this repository to ensure hassle-free Vercel deployments:

1. **`frontend/vercel.json`**:
   Configured with SPA catch-all rewrites (`/(.*) -> /index.html`) so navigating directly to `/collections`, `/login`, or `/admin` routes never throws a 404 on page refresh.
2. **`vercel.json` (Root)**:
   Configured so that Vercel can also build from the monorepo root automatically:
   ```json
   {
     "buildCommand": "cd frontend && npm install && npm run build",
     "outputDirectory": "frontend/dist",
     "framework": "vite",
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```
3. **`frontend/src/services/api.ts`**:
   Configured with dynamic baseURL fallback:
   ```typescript
   baseURL: import.meta.env.VITE_API_URL || '/api'
   ```
4. **`backend/src/config/database.ts`**:
   Enriched with SSL auto-detection (`DB_SSL=true`) and connection URI parsing (`DATABASE_URL`).
5. **`backend/src/server.ts`**:
   Updated CORS whitelist to accept requests from all `*.vercel.app` staging and production domains.
