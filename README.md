# 🎓 EduSwap - Peer-to-Peer Skill Exchange Platform

**Live video teaching/learning platform with AI recommendations and content moderation**

[![Video Calls](https://img.shields.io/badge/Video-LiveKit-blue)](https://livekit.io)
[![AI Powered](https://img.shields.io/badge/AI-5%20ML%20Models-green)](./ML_MODELS_DOCUMENTATION.md)
[![Moderation](https://img.shields.io/badge/Moderation-Active-red)](./CONTENT_MODERATION.md)
[![Deploy](https://img.shields.io/badge/Deploy-Ready-success)](./DEPLOY_NOW.md)

---

## ✨ Features

### 🎥 **Live Video Sessions**
- Zoom-like video calling with LiveKit
- Two-way audio and video
- Screen sharing capability  
- Session timer and controls
- Beautiful glassmorphism UI

### 🛡️ **Content Moderation**
- Auto-detect abusive language (50+ terms)
- Privacy protection (removes emails, phones, etc.)
- Auto-block severe violations
- User reporting system
- Admin moderation dashboard

### 🤖 **AI-Powered Recommendations**
- 5 ML models for intelligent matching
- Semantic skill matching with SBERT
- Mentor ranking with Random Forest
- Toxicity detection
- 85-90% accuracy

### 📜 **Digital Certificates**
- Auto-generated after session completion
- PDF download with QR code
- Certificate verification system
- Beautiful glassmorphism design

### 👥 **User Features**
- Skill marketplace
- Exchange requests
- Session scheduling
- Real-time chat
- Course diary
- User profiles with stats

### 🎛️ **Admin Dashboard**
- User management
- Session analytics
- Moderation reports
- Block/unblock users
- Real-time statistics

---

## 🚀 Quick Start

### **Deploy with Docker (1 Minute)**

```bash
git clone https://github.com/yourusername/eduswap.git
cd eduswap
docker-compose up --build -d
docker exec -it eduswap-server node src/scripts/createSuperAdmin.js
```

### **Access Application**

- **Main App:** http://localhost:5173
- **Admin Panel:** http://localhost:3001  
- **API:** http://localhost:5000

### **Test Accounts**

**Teacher:** `teacher@test.com` / `test123`  
**Student:** `student@test.com` / `test123`  
**Admin:** `admin@eduswap.com` / `admin123456`

---

## 🧪 Test Video Calling

**Browser 1 (Chrome):**
```
1. http://localhost:5173
2. Login: teacher@test.com / test123
3. Sessions → Join Session
4. Allow camera/mic ✅
```

**Browser 2 (Firefox):**
```
1. http://localhost:5173
2. Login: student@test.com / test123
3. Sessions → Join Session
4. Allow camera/mic ✅
```

**Result:** Both see each other's video! 🎥

---

## 🤖 ML Models

| Model | Purpose | Accuracy |
|-------|---------|----------|
| **SBERT** | Semantic skill matching | 85-90% |
| **Random Forest** | Mentor ranking | RMSE 0.03 |
| **Logistic Regression** | Toxicity detection | 75% |
| **TF-IDF** | Text similarity | 70% |

See: [ML_MODELS_DOCUMENTATION.md](./ML_MODELS_DOCUMENTATION.md)

---

## 🛡️ Content Moderation

**Features:**
- Real-time abusive content detection
- Auto-block critical violations
- Privacy protection (removes PII)
- User reporting system
- Admin review dashboard

**Example:**
```
User: "You're a fucking idiot"
System: ⛔ MESSAGE BLOCKED
Action: User auto-banned, report sent to admin
```

See: [CONTENT_MODERATION.md](./CONTENT_MODERATION.md)

---

## 🌐 Deployment

### **Free Tier (Recommended for Testing):**
- Frontend: Vercel (free)
- Backend: Railway (free 500 hrs/month)
- Database: MongoDB Atlas (free 512MB)
- Video: LiveKit Cloud (free 10K mins/month)

**Cost:** $0/month

### **Production Setup:**
- VPS (DigitalOcean $5/month)
- MongoDB Atlas ($25/month)
- LiveKit ($0.009/min)

**Total:** ~$30-50/month for 1000+ users

**📚 Docs:** [DEPLOY_NOW.md](./DEPLOY_NOW.md) · [DEPLOYMENT.md](./DEPLOYMENT.md)

---

## 📁 Project Structure

```
eduswap/
├── server/              # Node.js/Express backend
│   ├── src/
│   │   ├── controllers/ # API controllers
│   │   ├── models/      # MongoDB models
│   │   ├── routes/      # API routes
│   │   ├── middleware/  # Auth, moderation
│   │   └── utils/       # Content moderation logic
│   └── .env            # Environment variables
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── store/       # Redux state
│   │   └── api/         # Axios config
│   └── package.json
├── admin-client/        # Admin dashboard (React)
│   └── src/pages/       # Admin pages
├── ai-service/          # Python ML service
│   ├── app/
│   │   ├── recommender.py  # ML recommendation engine
│   │   ├── moderation.py   # Toxicity detection
│   │   └── train_ranker.py # Model training
│   └── requirements.txt
└── docker-compose.yml   # Docker orchestration
```

---

## 🎯 Tech Stack

**Frontend:**
- React 19 + TypeScript
- Redux Toolkit
- TailwindCSS + Glassmorphism
- LiveKit Components
- Socket.io Client

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- Socket.io
- JWT Authentication
- LiveKit Server SDK

**AI/ML:**
- Python + FastAPI
- SBERT (Sentence Transformers)
- scikit-learn (Random Forest, Logistic Regression)
- TF-IDF Vectorization

**DevOps:**
- Docker + Docker Compose
- Nginx (reverse proxy)
- PM2 (process manager)

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [DEPLOY_NOW.md](./DEPLOY_NOW.md) | **⭐ START HERE** - Deployment checklist |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Complete deployment guide |
| [QUICK_START.md](./QUICK_START.md) | Local testing guide |
| [LIVEKIT_SETUP.md](./LIVEKIT_SETUP.md) | Video calling configuration |
| [CONTENT_MODERATION.md](./CONTENT_MODERATION.md) | Moderation system |
| [ML_MODELS_DOCUMENTATION.md](./ML_MODELS_DOCUMENTATION.md) | AI models explained |
| [DEPLOYMENT_COMMANDS.md](./DEPLOYMENT_COMMANDS.md) | Command reference |
| [ADMIN_SYSTEM.md](./ADMIN_SYSTEM.md) | Admin dashboard docs |

---

## 🧪 Development

**Start Backend:**
```bash
cd server && npm install && npm run dev
```

**Start Frontend:**
```bash
cd client && npm install && npm run dev
```

**Start Admin Panel:**
```bash
cd admin-client && npm install && npm run dev
```

**Start AI Service:**
```bash
cd ai-service && pip install -r requirements.txt && uvicorn app.main:app --reload
```

---

## 🔧 Configuration

### **LiveKit Setup (Video Calling)**

Already configured for you:
```env
LIVEKIT_URL=wss://eduswap-o6rpqvih.livekit.cloud
LIVEKIT_API_KEY=API3Eky3w38RBt9
LIVEKIT_API_SECRET=tDaeOfe2LSnqI8NQMFdx5dFPQsVFSFvhZU8rvMZnqsLA
```

For production, create your own at [cloud.livekit.io](https://cloud.livekit.io)

### **Environment Variables**

Copy `.env.example` to `.env` and configure:
- MongoDB URI
- JWT secrets (generate with: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`)
- LiveKit credentials
- Client URL

---

## 📊 Key Metrics

After deployment, track:
- User registrations
- Sessions scheduled
- Video calls completed
- Average session duration
- Content moderation reports
- Certificate downloads

---

## 🆘 Support

**Common Issues:**
- **Video not working:** Ensure HTTPS, check LiveKit credentials
- **403 Forbidden:** Login as correct user (teacher/student)
- **CORS errors:** Update CLIENT_URL in server/.env

**Check logs:**
```bash
docker logs eduswap-server -f
```

**Test LiveKit:** https://cloud.livekit.io/projects

---

## ✨ What Makes EduSwap Special

1. **Real Video Calling** - Like Zoom, not fake video
2. **AI-Powered** - 5 ML models for smart recommendations
3. **Safe Platform** - Auto-blocks abusive users
4. **Beautiful UI** - Modern glassmorphism design
5. **Complete Solution** - Admin dashboard included
6. **Production Ready** - Clean code, full documentation

---

## 🎉 Ready to Deploy!

Your platform includes:
- ✅ Video calling (Zoom-like)
- ✅ AI recommendations (5 models)
- ✅ Content moderation (auto-block)
- ✅ Beautiful UI (glassmorphism)
- ✅ Admin dashboard
- ✅ Certificates (PDF)
- ✅ Mobile support
- ✅ Full documentation

**Run:** `docker-compose up -d` and you're live! 🚀

---

## 📄 License

This project is licensed under the MIT License.

---

**Made with ❤️ for peer-to-peer learning**
