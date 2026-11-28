# 🚀 Deployment Commands Reference

Quick command reference for deploying EduSwap to various platforms.

---

## 📦 Docker Deployment

### Start All Services
```bash
cd eduswap
docker-compose up --build -d
```

### View Logs
```bash
docker-compose logs -f
```

### Stop All Services
```bash
docker-compose down
```

### Restart Single Service
```bash
docker-compose restart server
docker-compose restart client
```

### Create Admin User
```bash
docker exec -it eduswap-server node src/scripts/createSuperAdmin.js
```

### Create Test Users & Session
```bash
docker exec -it eduswap-server node setup_video_test.js
```

---

## 🌐 Vercel Deployment (Client)

### Install Vercel CLI
```bash
npm install -g vercel
```

### Deploy
```bash
cd eduswap/client
vercel --prod
```

### Set Environment Variables
```bash
vercel env add VITE_API_URL production
# Enter: https://your-api-domain.com
```

### Deploy with Custom Domain
```bash
vercel --prod --domains yourdomain.com
```

---

## 🚂 Railway Deployment (Server)

### Install Railway CLI
```bash
npm install -g @railway/cli
```

### Login
```bash
railway login
```

### Initialize Project
```bash
cd eduswap/server
railway init
```

### Add MongoDB Plugin
```bash
railway add mongodb
```

### Add Redis Plugin
```bash
railway add redis
```

### Set Environment Variables
```bash
railway variables set LIVEKIT_URL=wss://eduswap-o6rpqvih.livekit.cloud
railway variables set LIVEKIT_API_KEY=API3Eky3w38RBt9
railway variables set LIVEKIT_API_SECRET=tDaeOfe2LSnqI8NQMFdx5dFPQsVFSFvhZU8rvMZnqsLA
railway variables set JWT_ACCESS_SECRET=your_secret_here
railway variables set JWT_REFRESH_SECRET=your_secret_here
railway variables set CLIENT_URL=https://your-client-domain.com
```

### Deploy
```bash
railway up
```

---

## 📦 Heroku Deployment (Server)

### Install Heroku CLI
```bash
npm install -g heroku
```

### Login
```bash
heroku login
```

### Create App
```bash
cd eduswap/server
heroku create eduswap-api
```

### Add MongoDB
```bash
heroku addons:create mongolab:sandbox
```

### Add Redis
```bash
heroku addons:create heroku-redis:mini
```

### Set Environment Variables
```bash
heroku config:set LIVEKIT_URL=wss://eduswap-o6rpqvih.livekit.cloud
heroku config:set LIVEKIT_API_KEY=API3Eky3w38RBt9
heroku config:set LIVEKIT_API_SECRET=tDaeOfe2LSnqI8NQMFdx5dFPQsVFSFvhZU8rvMZnqsLA
heroku config:set JWT_ACCESS_SECRET=$(node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
heroku config:set JWT_REFRESH_SECRET=$(node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
heroku config:set CLIENT_URL=https://your-client-domain.com
heroku config:set NODE_ENV=production
```

### Deploy
```bash
git init
heroku git:remote -a eduswap-api
git add .
git commit -m "Initial deployment"
git push heroku main
```

### View Logs
```bash
heroku logs --tail
```

### Open App
```bash
heroku open
```

---

## 🖥️ VPS Deployment (DigitalOcean/AWS)

### SSH into Server
```bash
ssh root@your-server-ip
```

### Install Docker
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
```

### Install Docker Compose
```bash
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose
```

### Clone Repository
```bash
git clone https://github.com/yourusername/eduswap.git
cd eduswap
```

### Configure Environment
```bash
nano server/.env
# Paste production config
# Save: Ctrl+X, Y, Enter
```

### Start Services
```bash
docker-compose up --build -d
```

### Install Nginx
```bash
apt update
apt install nginx
```

### Configure Nginx
```bash
nano /etc/nginx/sites-available/eduswap
```

```nginx
server {
    listen 80;
    server_name yourdomain.com;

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

### Enable Site
```bash
ln -s /etc/nginx/sites-available/eduswap /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### Install SSL (Let's Encrypt)
```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d yourdomain.com
```

### Auto-Renew SSL
```bash
certbot renew --dry-run
```

---

## 🔧 Database Commands

### MongoDB Atlas Setup
1. Go to https://cloud.mongodb.com
2. Create account
3. Create cluster (free tier)
4. Create database user
5. Whitelist IP: 0.0.0.0/0 (or specific IPs)
6. Get connection string
7. Replace in `.env`: `MONGO_URI=mongodb+srv://...`

### Local MongoDB Backup
```bash
mongodump --db eduswap --out ./backup
```

### Restore MongoDB
```bash
mongorestore --db eduswap ./backup/eduswap
```

---

## 📊 Monitoring Commands

### PM2 (Process Manager)

**Install:**
```bash
npm install -g pm2
```

**Start Server:**
```bash
cd eduswap/server
pm2 start src/index.js --name eduswap-server
```

**Start Client:**
```bash
cd eduswap/client
pm2 serve dist 5173 --name eduswap-client --spa
```

**View Logs:**
```bash
pm2 logs eduswap-server
pm2 logs eduswap-client
```

**Monitor:**
```bash
pm2 monit
```

**Restart:**
```bash
pm2 restart eduswap-server
```

**Auto-Start on Reboot:**
```bash
pm2 startup
pm2 save
```

---

## 🧪 Testing Commands

### Run Tests (if available)
```bash
# Server tests
cd eduswap/server
npm test

# Client tests
cd eduswap/client
npm test
```

### Build Client for Production
```bash
cd eduswap/client
npm run build
```

### Preview Production Build
```bash
cd eduswap/client
npm run preview
```

---

## 🔐 Security Commands

### Generate JWT Secrets
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Generate SSL Certificate (Let's Encrypt)
```bash
certbot certonly --standalone -d yourdomain.com
```

---

## 📝 Useful Commands

### Check Logs
```bash
# Docker logs
docker logs eduswap-server -f
docker logs eduswap-client -f

# Nginx logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# PM2 logs
pm2 logs
```

### Check Ports
```bash
# Linux/Mac
lsof -i :5000
lsof -i :5173

# Windows
netstat -ano | findstr :5000
netstat -ano | findstr :5173
```

### Kill Process on Port
```bash
# Linux/Mac
kill -9 $(lsof -t -i:5000)

# Windows
taskkill /PID <PID> /F
```

### Check Service Status
```bash
# Docker
docker-compose ps

# PM2
pm2 status

# Nginx
systemctl status nginx

# MongoDB
systemctl status mongod
```

---

## 🚀 Quick Deploy Checklist

**Before Deploy:**
```bash
# 1. Update .env with production values
nano server/.env

# 2. Build client
cd client && npm run build

# 3. Test locally
cd ../server && npm start
```

**Deploy with Docker:**
```bash
# 1. Start services
docker-compose up --build -d

# 2. Create admin
docker exec -it eduswap-server node src/scripts/createSuperAdmin.js

# 3. Check logs
docker-compose logs -f

# 4. Test: http://your-domain.com
```

**Deploy to Heroku:**
```bash
# 1. Create app
heroku create eduswap-api

# 2. Add addons
heroku addons:create mongolab:sandbox
heroku addons:create heroku-redis:mini

# 3. Set env vars
heroku config:set LIVEKIT_URL=wss://...
heroku config:set LIVEKIT_API_KEY=...
heroku config:set LIVEKIT_API_SECRET=...

# 4. Deploy
git push heroku main

# 5. Open app
heroku open
```

---

## 📞 Get Help

**Check Status:**
- Server: http://your-domain.com/api/health
- LiveKit: https://cloud.livekit.io
- MongoDB: Check Atlas dashboard

**Common Issues:**
- **Port in use:** Kill process or change port
- **Connection refused:** Check firewall rules
- **CORS error:** Update CLIENT_URL in .env
- **Camera not working:** Requires HTTPS in production

---

**🎉 That's it! You're ready to deploy!**
