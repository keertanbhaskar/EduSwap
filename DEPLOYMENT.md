# 🚀 EduSwap Deployment Guide

Complete guide for deploying EduSwap with working video calls, certificates, and all features.

## ✅ Prerequisites

- Node.js 18+ and npm
- MongoDB (local or MongoDB Atlas)
- LiveKit Cloud account (for video calls)
- Domain name (optional, for production)

---

## 📋 Pre-Deployment Checklist

### 1. Environment Variables Setup

Copy and configure `.env` file:

```bash
cd server
cp .env.example .env
```

**Required Environment Variables:**

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# Database (MongoDB Atlas for production)
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/eduswap

# JWT Secrets (CHANGE THESE!)
JWT_ACCESS_SECRET=your_random_access_secret_min_32_chars
JWT_REFRESH_SECRET=your_random_refresh_secret_min_32_chars
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

# Client URL (your production domain)
CLIENT_URL=https://yourdomain.com

# LiveKit (REQUIRED - Get from https://cloud.livekit.io)
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret

# AI Service (optional, for recommendations)
AI_SERVICE_URL=http://localhost:8000

# Email (optional, for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Cloudinary (optional, for profile pictures)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
```

### 2. LiveKit Cloud Setup (CRITICAL for Video Calls)

1. Go to [https://cloud.livekit.io](https://cloud.livekit.io)
2. Create a free account
3. Create a new project
4. Copy the credentials:
   - **WebSocket URL**: `wss://your-project.livekit.cloud`
   - **API Key**: `APIxxxxxxxxx`
   - **API Secret**: `long_secret_string`
5. Add them to your `.env` file

**Current LiveKit Config (from your setup):**
```env
LIVEKIT_URL=wss://eduswap-o6rpqvih.livekit.cloud
LIVEKIT_API_KEY=API3Eky3w38RBt9
LIVEKIT_API_SECRET=tDaeOfe2LSnqI8NQMFdx5dFPQsVFSFvhZU8rvMZnqsLA
```

---

## 🏗️ Build & Deploy

### Option 1: Docker Deployment (Recommended)

**Step 1:** Build and start all services

```bash
# From the eduswap directory
docker-compose up --build -d
```

This will start:
- MongoDB (port 27017)
- Redis (port 6379)
- AI Service (port 8000)
- Server API (port 5000)
- Client (port 5173)

**Step 2:** Create admin and test users

```bash
# Create super admin
docker exec -it eduswap-server node src/scripts/createSuperAdmin.js

# Create test users for video testing
docker exec -it eduswap-server node setup_video_test.js
```

**Step 3:** Access the application

- **Main App**: http://localhost:5173
- **Admin Panel**: http://localhost:3001
- **API**: http://localhost:5000

**Step 4:** Stop services

```bash
docker-compose down
```

---

### Option 2: Manual Deployment

**Step 1:** Install dependencies

```bash
# Server
cd server
npm install

# Client
cd ../client
npm install

# AI Service (Python)
cd ../ai-service
pip install -r requirements.txt
```

**Step 2:** Build client

```bash
cd client
npm run build
```

**Step 3:** Start services

```bash
# Terminal 1: MongoDB (if local)
mongod --dbpath /path/to/data

# Terminal 2: AI Service
cd ai-service
uvicorn app.main:app --host 0.0.0.0 --port 8000

# Terminal 3: Server
cd server
npm start

# Terminal 4: Client (dev mode)
cd client
npm run dev
```

---

## 🧪 Testing Video Calls (Two Parties)

### Local Testing (Same Computer, Different Browsers)

**Browser 1 (Chrome - Teacher):**
1. Go to http://localhost:5173
2. Login as: `teacher@test.com` / `test123`
3. Go to "Sessions" page
4. Click "Join Session" on the test session
5. Allow camera/microphone when prompted
6. Wait for student to join

**Browser 2 (Firefox/Edge - Student):**
1. Go to http://localhost:5173
2. Login as: `student@test.com` / `test123`
3. Go to "Sessions" page
4. Click "Join Session" on the same session
5. Allow camera/microphone when prompted
6. You should see BOTH videos! 🎥

### Testing with Two Different Computers/Phones

**Prerequisites:**
- Both devices on same network OR deploy to public server
- Use ngrok/localtunnel for local testing:

```bash
# Install ngrok
npm install -g ngrok

# Expose server
ngrok http 5000

# Update CLIENT_URL in .env to ngrok URL
# Update baseURL in client/src/api/axios.ts to ngrok URL
```

**Device 1 (Teacher):**
1. Go to your deployed URL (e.g., https://eduswap.yourdomain.com)
2. Login as teacher
3. Join session

**Device 2 (Student):**
1. Go to same URL
2. Login as student
3. Join same session
4. Both parties see each other's video! ✅

---

## 🌐 Production Deployment

### Deploy to Vercel/Netlify (Client)

**Vercel:**
```bash
cd client
npm install -g vercel
vercel --prod
```

**Environment variables to set in Vercel:**
- `VITE_API_URL` = your server URL (e.g., https://api.eduswap.com)

### Deploy to Heroku/Railway (Server)

**Railway:**
1. Connect GitHub repo
2. Create new project
3. Add MongoDB plugin
4. Add Redis plugin
5. Set environment variables from `.env`
6. Deploy automatically

**Heroku:**
```bash
cd server
heroku create eduswap-api
heroku addons:create mongolab:sandbox
heroku addons:create heroku-redis:mini
heroku config:set LIVEKIT_URL=wss://...
heroku config:set LIVEKIT_API_KEY=...
heroku config:set LIVEKIT_API_SECRET=...
git push heroku main
```

### Deploy to VPS (DigitalOcean/AWS/Azure)

**Using Docker on VPS:**

```bash
# SSH into server
ssh user@your-server-ip

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Clone repo
git clone https://github.com/yourusername/eduswap.git
cd eduswap

# Configure .env
nano server/.env

# Start with docker-compose
docker-compose up -d

# Setup Nginx reverse proxy
# Point domain to server IP
# Configure SSL with Let's Encrypt
```

**Nginx Configuration:**
```nginx
server {
    listen 80;
    server_name eduswap.yourdomain.com;

    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🔐 Security Checklist

- [ ] Change all default JWT secrets
- [ ] Use strong MongoDB password
- [ ] Enable MongoDB authentication
- [ ] Set NODE_ENV=production
- [ ] Configure CORS properly (CLIENT_URL)
- [ ] Use HTTPS in production
- [ ] Enable rate limiting
- [ ] Set secure cookie flags
- [ ] Rotate LiveKit API keys periodically
- [ ] Enable MongoDB backups
- [ ] Set up monitoring (PM2, New Relic, etc.)

---

## 📊 Post-Deployment Testing

### Critical Features to Test:

1. **Authentication:**
   - [ ] User registration
   - [ ] User login
   - [ ] JWT token refresh
   - [ ] Logout

2. **Core Features:**
   - [ ] Dashboard loads
   - [ ] Marketplace shows skills
   - [ ] Send exchange request
   - [ ] Accept request
   - [ ] Schedule session

3. **Video Calls (MOST IMPORTANT):**
   - [ ] Join session as teacher
   - [ ] Join session as student
   - [ ] Camera/mic permission prompt
   - [ ] Video streams work both ways
   - [ ] Audio works both ways
   - [ ] Screen share works
   - [ ] Session timer displays
   - [ ] Leave session works
   - [ ] Feedback form submits

4. **Certificates:**
   - [ ] Complete session
   - [ ] Certificate appears
   - [ ] Download PDF works
   - [ ] Verify certificate works

5. **Admin Panel:**
   - [ ] Admin login
   - [ ] User management
   - [ ] Analytics display

---

## 🐛 Troubleshooting

### Video Calls Not Working

**Problem:** No camera/mic prompt
- **Solution:** Check LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET in `.env`
- **Solution:** Verify LiveKit Cloud project is active
- **Solution:** Check browser console for errors

**Problem:** 403 Forbidden on join
- **Solution:** Login as correct user (teacher or student of that session)
- **Solution:** Check session participants in MongoDB

**Problem:** Only one video shows
- **Solution:** Both users must join the same session
- **Solution:** Check LiveKit room name matches
- **Solution:** Refresh both browsers

### CORS Errors

**Problem:** API requests blocked
- **Solution:** Set correct CLIENT_URL in server `.env`
- **Solution:** Check CORS configuration in `server/src/index.js`

### Database Connection Failed

**Problem:** MongoDB connection error
- **Solution:** Check MONGO_URI format
- **Solution:** Verify MongoDB is running
- **Solution:** Check firewall/network access

---

## 📱 Mobile Testing

Video calls work on mobile browsers (iOS Safari, Android Chrome):

1. Deploy to public URL (not localhost)
2. Use HTTPS (required for camera access)
3. Test on actual devices
4. Grant camera/mic permissions when prompted

---

## 📈 Monitoring & Maintenance

**Recommended Tools:**
- **PM2**: Process management
- **MongoDB Atlas**: Managed database with backups
- **Sentry**: Error tracking
- **New Relic**: Performance monitoring
- **CloudWatch/DataDog**: Server monitoring

---

## 🎉 You're Ready to Deploy!

Your EduSwap platform includes:
- ✅ Beautiful glassmorphism UI across all pages
- ✅ Working video calls with LiveKit
- ✅ Session scheduling system
- ✅ Certificate generation with PDF download
- ✅ Admin panel with analytics
- ✅ Chat system
- ✅ Course diary
- ✅ Profile management
- ✅ AI-powered recommendations

**Current Test Credentials:**
- **Teacher**: teacher@test.com / test123
- **Student**: student@test.com / test123
- **Admin**: admin@eduswap.com / admin123456 (port 3001)

**Support:**
- Check server logs: `docker logs eduswap-server -f`
- Check client logs: Browser console
- LiveKit Dashboard: https://cloud.livekit.io/projects

Good luck with your deployment! 🚀
