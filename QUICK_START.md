# ⚡ Quick Start - Test Video Calls with 2 Parties

## 🎯 Goal
Test video calling between two people (like Zoom/Google Meet) on your deployed EduSwap.

---

## ✅ Your Current Setup

**LiveKit Credentials (Already Configured):**
```
LIVEKIT_URL=wss://eduswap-o6rpqvih.livekit.cloud
LIVEKIT_API_KEY=API3Eky3w38RBt9
LIVEKIT_API_SECRET=tDaeOfe2LSnqI8NQMFdx5dFPQsVFSFvhZU8rvMZnqsLA
```

**Test Accounts Created:**
- Teacher: `teacher@test.com` / `test123`
- Student: `student@test.com` / `test123`

**Test Session Created:**
- Session ID: `6b0a5516db27459c2eed5935`
- Title: "Video Test Session"
- Scheduled: Today

---

## 🚀 Test Locally (Same Computer, 2 Browsers)

### Step 1: Start the Application

**Terminal 1 - Server:**
```bash
cd eduswap/server
npm run dev
```

**Terminal 2 - Client:**
```bash
cd eduswap/client
npm run dev
```

Wait for both to start. You should see:
- Server: `[Server] EduSwap API running on port 5000`
- Client: `Local: http://localhost:5173`

---

### Step 2: Browser 1 (Teacher - Use Chrome)

1. Open **Chrome** browser
2. Go to: http://localhost:5173
3. Click **Login**
4. Enter:
   - Email: `teacher@test.com`
   - Password: `test123`
5. Click **Sign In**
6. Navigate to **Sessions** (in navbar)
7. You should see "Video Test Session"
8. Click **Join Session** button
9. **Camera permission popup will appear** ✅
10. Click **Allow**
11. You should see your own video feed!
12. **Keep this tab open and wait for student**

---

### Step 3: Browser 2 (Student - Use Firefox or Edge)

1. Open **Firefox** or **Edge** browser (NOT Chrome, different browser!)
2. Go to: http://localhost:5173
3. Click **Login**
4. Enter:
   - Email: `student@test.com`
   - Password: `test123`
5. Click **Sign In**
6. Navigate to **Sessions** (in navbar)
7. You should see "Video Test Session"
8. Click **Join Session** button
9. **Camera permission popup will appear** ✅
10. Click **Allow**
11. **YOU SHOULD NOW SEE BOTH VIDEOS!** 🎉
    - Your own video (student)
    - Teacher's video

---

### ✨ What You Should See

**Both browsers should show:**
- 2 video feeds (teacher + student)
- Audio controls (mute/unmute)
- Video controls (camera on/off)
- Screen share button
- Session timer at top
- Beautiful glassmorphism UI
- Leave Session button

**Try these features:**
- Talk to each other (audio should work)
- Wave at the camera (video should work)
- Click mute button (mic turns off)
- Click video off (camera turns off)
- Click "Leave Session" (exit room)

---

## 🌐 Test on Different Computers/Phones

### Option A: Use ngrok (Easiest for Testing)

**Step 1:** Install ngrok
```bash
npm install -g ngrok
```

**Step 2:** Expose your local server
```bash
ngrok http 5000
```

You'll get a URL like: `https://abc123.ngrok.io`

**Step 3:** Update client API URL

Edit `eduswap/client/src/api/axios.ts`:
```typescript
const api = axios.create({
  baseURL: "https://abc123.ngrok.io/api", // Change this!
  withCredentials: true,
});
```

**Step 4:** Restart client
```bash
cd eduswap/client
npm run dev
```

**Step 5:** Test from different devices

**Device 1 (Computer - Teacher):**
- Go to: http://localhost:5173
- Login as: teacher@test.com / test123
- Join session

**Device 2 (Phone - Student):**
- Go to: http://your-computer-ip:5173 (find IP with `ipconfig` or `ifconfig`)
- Login as: student@test.com / test123
- Join same session
- **Both should see each other! 📱💻**

---

### Option B: Deploy to Production

Follow the full `DEPLOYMENT.md` guide to deploy to:
- Vercel/Netlify (frontend)
- Heroku/Railway (backend)
- Or VPS (DigitalOcean, AWS, Azure)

Then share the production URL with your friend/client and test from anywhere!

---

## 🐛 Troubleshooting

### "No Sessions Found" on Sessions Page

**Problem:** Test session not showing
**Solution:**
```bash
cd eduswap/server
node setup_video_test.js
```
This creates fresh test users and session.

---

### "403 Forbidden" when joining session

**Problem:** Logged in as wrong user
**Solution:** 
- Logout (click profile icon → Log out)
- Login as `teacher@test.com` or `student@test.com`

---

### No Camera Permission Prompt

**Problem:** LiveKit credentials missing or wrong
**Solution:**
1. Check `eduswap/server/.env` has:
   ```
   LIVEKIT_URL=wss://eduswap-o6rpqvih.livekit.cloud
   LIVEKIT_API_KEY=API3Eky3w38RBt9
   LIVEKIT_API_SECRET=tDaeOfe2LSnqI8NQMFdx5dFPQsVFSFvhZU8rvMZnqsLA
   ```
2. Restart server: `npm run dev`
3. Clear browser cache
4. Try again

---

### Only One Video Shows

**Problem:** Both users not in same session
**Solution:**
- Both must join the **same session** (same title)
- Refresh both browsers
- Check session ID matches

---

### Network/CORS Errors

**Problem:** API requests blocked
**Solution:**
1. Check server is running on port 5000
2. Check client is running on port 5173
3. Check `CLIENT_URL=http://localhost:5173` in server `.env`
4. Restart both server and client

---

## ✅ Ready for Production Deployment?

If video calls work locally with 2 browsers, you're ready to deploy!

**Next Steps:**
1. Read `DEPLOYMENT.md` for full deployment guide
2. Choose hosting platform (Vercel, Heroku, AWS, etc.)
3. Deploy and share URL with users
4. Test with real users on different devices

---

## 📊 Features Checklist

Your EduSwap platform has:
- ✅ User authentication (register/login)
- ✅ Dashboard with glassmorphism UI
- ✅ Skill marketplace
- ✅ Exchange requests system
- ✅ Session scheduling
- ✅ **Live video calls with LiveKit** 🎥
- ✅ Audio controls (mute/unmute)
- ✅ Video controls (camera on/off)
- ✅ Screen sharing
- ✅ Session timer
- ✅ Feedback forms
- ✅ Certificate generation (PDF)
- ✅ Certificate verification
- ✅ Chat system
- ✅ Course diary
- ✅ Profile management
- ✅ Admin panel (port 3001)
- ✅ Beautiful UI across all pages

---

## 🎉 Congratulations!

Your EduSwap platform is **fully functional** and **ready for deployment**!

**Support:**
- Full deployment guide: `DEPLOYMENT.md`
- LiveKit docs: https://docs.livekit.io
- Video demo: Test with 2 browsers as shown above

**Have fun deploying! 🚀**
