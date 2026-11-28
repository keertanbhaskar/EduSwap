# 🆓 Deploy EduSwap 100% FREE — Step-by-Step

**Total cost: ₹0 / $0 forever**

| Service | Platform | Free Tier | Used For |
|---------|----------|-----------|----------|
| Database | MongoDB Atlas | 512MB | Users, sessions, chat |
| Backend | Render | Free (spins down after 15 min idle) | API + LiveKit tokens |
| AI Service | Render | Free | ML recommendations |
| Frontend | Vercel | Free (generous) | React app |
| Video | LiveKit Cloud (already configured) | 10K min/month | Video calls |

---

## ⚠️ IMPORTANT — Before You Start

**Free tier limitation:** Render free services sleep after 15 minutes of inactivity. First request after sleep takes ~30-60 seconds to wake. Video calls themselves are unaffected (LiveKit handles the media). If this bothers you later, upgrade to Render Starter ($7/mo) — but for testing/demo it's perfect.

**Your LiveKit is already configured** — no changes needed there.

---

# STEP 1 — Create MongoDB Atlas (Free Database)

1. Go to **https://cloud.mongodb.com** → Sign up free
2. Click **"Create"** / **"Build a Database"**
3. Choose **M0 FREE** (512MB — enough for thousands of users)
4. Provider: leave default (AWS), region closest to you
5. Name it `eduswap` → **Create Deployment**

### Create a database user
6. When prompted (or go to **Database Access**):
   - **Add New Database User**
   - Username: `eduswapadmin`
   - Password: click **Autogenerate** — **COPY THIS PASSWORD, you'll need it**
   - Database role: **Read and write to any database**
   - **Add User**

### Allow connections from anywhere
7. Go to **Network Access** → **+ ADD IP ADDRESS** → **ALLOW ACCESS FROM ANYWHERE** (0.0.0.0/0) → Confirm
   (Render's IP isn't fixed, so allow all. This is normal for PaaS deployments.)

### Get your connection string
8. Go to **Database** → click **Connect** → **Drivers**
9. Copy the connection string, it looks like:
   ```
   mongodb+srv://eduswapadmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
10. Replace `<password>` with your actual password (URL-encode it if it has special chars), and add `/eduswap` before the `?`:
   ```
   mongodb+srv://eduswapadmin:MyPass123@cluster0.xxxxx.mongodb.net/eduswap?retryWrites=true&w=majority
   ```
   **SAVE THIS — it's your `MONGO_URI`.**

---

# STEP 2 — Push Your Code to GitHub

The project isn't a git repo yet. Do this from `eduswap-livekit-updated/eduswap`:

```bash
cd eduswap
git init
git add .
git commit -m "EduSwap - production ready"
```

**Check before committing** — run:
```bash
git status
```
You should NOT see:
- `server/.env` (must show only `.env.example`)
- `node_modules/`
- `temp_*.js`, `test_*.js`

If `.env` appears, the updated `.gitignore` will handle it — but verify with `git status` anyway.

### Create the GitHub repo
1. Go to **https://github.com/new**
2. Repository name: `eduswap`
3. **Private** (recommended — it's your code)
4. Do NOT initialize with README
5. **Create repository**

### Push it
```bash
git branch -M main
git remote add origin https://github.com/YOURUSERNAME/eduswap.git
git push -u origin main
```

---

# STEP 3 — Deploy Backend on Render (Free)

1. Go to **https://render.com** → Sign up free (sign in with GitHub)
2. Dashboard → **New +** → **Blueprint**
3. Select your `eduswap` repo → Render reads `render.yaml` and creates two services:
   - `eduswap-server` (Node backend)
   - `eduswap-ai` (Python ML service)
4. Render will ask for the **sync: false** environment variables. Fill them:

   | Variable | Value |
   |----------|-------|
   | `MONGO_URI` | your Atlas string from Step 1 |
   | `JWT_ACCESS_SECRET` | run the generator below |
   | `JWT_REFRESH_SECRET` | run the generator below (different value!) |
   | `CLIENT_URL` | leave for now — we'll set it after Vercel (Step 4) |
   | `LIVEKIT_API_KEY` | `API3Eky3w38RBt9` |
   | `LIVEKIT_API_SECRET` | `tDaeOfe2LSnqI8NQMFdx5dFPQsVFSFvhZU8rvMZnqsLA` |

   Generate JWT secrets (run twice, use both values):
   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

5. **Apply** → wait for deploy (~3-5 minutes)

### Verify
When the deploy finishes, open:
```
https://eduswap-server.onrender.com/api/health
```
You should see: `{"status":"ok","uptime":...}`

**Your backend URL is:** `https://eduswap-server.onrender.com` (or whatever name Render gave — copy it from the service page)

---

# STEP 4 — Deploy Frontend on Vercel (Free)

1. Go to **https://vercel.com** → Sign up free (sign in with GitHub)
2. **Add New** → **Project**
3. Import your `eduswap` repo
4. **IMPORTANT — Root Directory setting:**
   - Expand **Root Directory** → set it to **`client`**
   - Framework: **Vite** (auto-detected)
5. **Environment Variables** — add:
   | Name | Value |
   |------|-------|
   | `VITE_API_URL` | `https://eduswap-server.onrender.com` (your Render URL, no trailing slash) |
6. Click **Deploy**

When it finishes you get: **https://eduswap-xxxx.vercel.app** 🎉

---

# STEP 5 — Connect the Two (Final Configuration)

The backend needs to know the frontend URL for CORS:

1. Back in **Render** → `eduswap-server` → **Environment**
2. Edit `CLIENT_URL` → set it to your **exact Vercel URL**:
   ```
   https://eduswap-xxxx.vercel.app
   ```
   (or your team's, e.g. `https://eduswap.vercel.app`)
3. Save — Render auto-redeploys (~2 min)

> Note: the server also accepts ANY `*.vercel.app` origin by default, so even this step is a formality — but set it anyway for your custom domain later.

---

# STEP 6 — Create Your Admin & Test Users

The DB is empty. Open a terminal locally:

```bash
cd server
# Use the production API instead of localhost
# Create super admin:
node src/scripts/createSuperAdmin.js
```

If the script is hardcoded to localhost, run the same command with the production URL by temporarily setting:
```bash
MONGO_URI="your-atlas-string" node src/scripts/createSuperAdmin.js
```
(It writes directly to MongoDB, so point it at your Atlas URI — the same one from Step 1.)

Then create the test teacher/student for video testing the same way:
```bash
MONGO_URI="your-atlas-string" node setup_video_test.js
```

---

# STEP 7 — Test Everything ✅

### Test 1: Login
- Open your **Vercel URL**
- Login: `teacher@test.com` / `test123`

### Test 2: Two-party video (the real test)
- **Device 1 (your computer):** login as teacher, Sessions → Join, allow camera
- **Device 2 (phone or another browser):** login as student, Sessions → Join, allow camera
- You should see **both videos** 🎥

### Test 3: Content moderation
- As student, open Chat, try sending an abusive message → should be blocked ⛔

### Test 4: Admin
- Admin panel is part of the main app at your Vercel URL (login `admin@eduswap.com` / `admin123456`)

---

## 🔧 Troubleshooting

| Problem | Fix |
|---------|-----|
| Frontend loads but login fails | `VITE_API_URL` missing/wrong in Vercel — check Step 4.5 |
| CORS error in browser console | `CLIENT_URL` in Render doesn't match Vercel URL exactly (no trailing slash!) |
| `502` on Render backend | Check Render logs — most likely bad `MONGO_URI` (check password special chars are URL-encoded) |
| Video doesn't connect | LiveKit needs HTTPS — Vercel/Render provide it automatically. Check browser console for token errors; verify LIVEKIT keys in Render env |
| First request is slow (~60s) | Normal on Render free tier — service waking up. Subsequent requests are instant |
| Sessions page empty | Run setup_video_test.js against your **Atlas** URI (Step 6) |

---

## 🌐 Your Free URLs

After completing this guide:
- **Frontend:** https://your-app.vercel.app
- **API:** https://eduswap-server.onrender.com/api/health
- **AI Service:** https://eduswap-ai.onrender.com/health
- **Database:** MongoDB Atlas dashboard

**Total monthly cost: $0** ✅
