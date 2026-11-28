# EduSwap - Complete Startup Guide

This guide will help you run the entire EduSwap application locally.

## Prerequisites

Make sure you have these installed:
- **Node.js** (v18 or higher)
- **MongoDB** (Community Edition)
- **npm** or **yarn**

**Optional (can skip for now):**
- **Redis** (for token management - uses in-memory fallback if not available)
- **Python 3.8+** (for AI recommendation service)

## Step-by-Step Startup

### 1. Start MongoDB

Open a terminal and start MongoDB:

**Windows:**
```bash
# If MongoDB is installed as a service, it should already be running
# Otherwise, run:
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --dbpath="C:\data\db"
```

**Mac/Linux:**
```bash
mongod
```

**Alternative - MongoDB Atlas (Cloud):**
If you don't want to run MongoDB locally, use MongoDB Atlas:
1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get the connection string
4. Update `eduswap/server/.env` with your connection string:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/eduswap
   ```

### 2. Install Dependencies

Open **3 separate terminals** in the `eduswap` folder:

**Terminal 1 - Server:**
```bash
cd eduswap/server
npm install
```

**Terminal 2 - Client:**
```bash
cd eduswap/client
npm install
```

**Terminal 3 - AI Service (Optional):**
```bash
cd eduswap/ai-service
pip install -r requirements.txt
```

### 3. Configure Environment Variables

The server `.env` file is already configured for local development. If you want to enable optional features, edit `eduswap/server/.env`:

**Required (already set):**
- `MONGO_URI=mongodb://127.0.0.1:27017/eduswap`
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`
- `CLIENT_URL=http://localhost:5173`

**Optional (can be left empty for now):**
- Email (SMTP_USER, SMTP_PASS) - registration works without this
- Google OAuth (GOOGLE_CLIENT_ID)
- LiveKit (LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET)
- Cloudinary (for image uploads)

### 4. Start All Services

**Terminal 1 - Backend Server (Port 5000):**
```bash
cd eduswap/server
npm run dev
```
✅ Server should start at `http://localhost:5000`
✅ You should see: `MongoDB Connected` and `Server running on port 5000`

**Terminal 2 - Frontend Client (Port 5173):**
```bash
cd eduswap/client
npm run dev
```
✅ Client should start at `http://localhost:5173`
✅ Open your browser to http://localhost:5173

**Terminal 3 - AI Service (Port 8000) - Optional:**
```bash
cd eduswap/ai-service
uvicorn app.main:app --reload --port 8000
```
✅ AI service at `http://localhost:8000`

## Troubleshooting

### Problem: "ECONNREFUSED" error when registering

**Solution:** The backend server is not running.
- Check Terminal 1 - make sure `npm run dev` is running
- Verify MongoDB is running (mongod process)
- Check that port 5000 is not blocked

### Problem: "MongoDB connection error"

**Solution:** MongoDB is not running.
- Start MongoDB: `mongod` in a terminal
- Or update `.env` with MongoDB Atlas connection string

### Problem: "Redis connection failed" warnings

**Solution:** Redis is optional for development!
- The app works fine without Redis
- Redis is used for token management (blacklisting, rotation)
- Without Redis, tokens use an in-memory fallback
- To stop the warnings, you can:
  1. Ignore them (app still works)
  2. Install Redis: https://redis.io/download
  3. Or use Redis Cloud: https://redis.com/try-free/

### Problem: "Email sending failed" (in server logs)

**Solution:** This is normal! Email is optional for development.
- Registration will still work
- To enable emails, add Gmail credentials to `.env`

### Problem: Port already in use

**Solution:** Change the port in the configuration
- Server: Edit `eduswap/server/.env` - change `PORT=5000` to another port
- Client: Edit `eduswap/client/vite.config.ts` - change port and proxy URL

## Quick Test

Once everything is running:

1. Open http://localhost:5173
2. Click "Get started" or "Sign up"
3. Fill in the registration form:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
4. Click "Create account"
5. You should be redirected to the dashboard!

## Development URLs

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api
- **AI Service:** http://localhost:8000 (optional)
- **MongoDB:** mongodb://localhost:27017

## Useful Commands

### Server Commands
```bash
cd eduswap/server
npm run dev          # Start with auto-reload
npm start            # Start without auto-reload
npm run seed         # Seed database with sample data
```

### Client Commands
```bash
cd eduswap/client
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

### Check if services are running
```bash
# Check if MongoDB is running
mongosh

# Check if server is running
curl http://localhost:5000/api/health

# Check if client is running
curl http://localhost:5173
```

## Notes

- **First time setup:** The database will be empty. You can use the marketplace after creating an account.
- **Email verification:** Not required in development mode
- **File uploads:** Work without Cloudinary (stored locally)
- **Live video sessions:** Require LiveKit setup (optional)

## Production Deployment

For production deployment instructions, see `DEPLOYMENT.md` (to be created).

---

Need help? Check the README.md or create an issue on the repository.
