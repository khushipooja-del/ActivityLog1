# 🚀 Activity Monitor - Deployment Guide

Your project is ready for cloud deployment! Here's how to go live in **10 minutes**:

## **Step 1: Push to GitHub (2 minutes)**

1. Go to [GitHub.com](https://github.com) and sign in
2. Click **+** → **New Repository**
3. Name it `ActivityLog` (or any name you prefer)
4. **Don't** initialize with README (we already have one)
5. Click **Create Repository**
6. Copy the commands under "push an existing repository"
7. Run in your terminal:
```bash
cd /Users/ashutoshsrivastava/ActivityLog
git remote add origin https://github.com/YOUR_USERNAME/ActivityLog.git
git branch -M main
git push -u origin main
```

---

## **Step 2: Deploy Backend to Railway (3 minutes)**

1. Go to [railway.app](https://railway.app)
2. Click **Sign Up** → Sign in with GitHub
3. Click **New Project** → **Deploy from GitHub**
4. Select your `ActivityLog` repository
5. Railway will auto-detect it as Node.js
6. Click **Deploy**
7. Go to **Settings** tab and add Environment Variables:
   - `PORT`: `5000`
   - `MONGO_URI`: Your MongoDB connection string (keep your local one or create on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) for free)
   - `NODE_ENV`: `production`

**After deployment:**
- Copy the **Railway URL** (looks like `https://activitylog-prod-xyz.up.railway.app`)
- Save it for Step 3

---

## **Step 3: Deploy Frontend to Vercel (3 minutes)**

1. Go to [vercel.com](https://vercel.com)
2. Click **Sign Up** → Sign in with GitHub
3. Click **Add New Project** → **Import Git Repository**
4. Select your `ActivityLog` repository
5. **Framework Preset**: Select "Vite"
6. Under **Environment Variables**, add:
   - Key: `VITE_API_URL`
   - Value: Your Railway backend URL from Step 2 (e.g., `https://activitylog-prod-xyz.up.railway.app`)
7. Click **Deploy**

**Done!** Vercel will give you a public URL like `https://activitylog-xyz.vercel.app` 🎉

---

## **Step 4: Test Your Deployment**

- Open your Vercel frontend URL in browser
- Try creating/deleting activities
- Check if API calls reach your Railway backend

---

## **Troubleshooting**

**Backend not responding?**
- Check Railway logs for errors
- Verify `MONGO_URI` is correct
- Ensure MongoDB is accessible from Railway

**Frontend shows 404 on API calls?**
- Verify `VITE_API_URL` is set correctly in Vercel
- Backend URL should NOT have trailing `/`
- Example: ✅ `https://activitylog-xyz.up.railway.app` ❌ `https://activitylog-xyz.up.railway.app/`

**Need to update backend code?**
- Push to GitHub → Railway auto-deploys
- Frontend deploys automatically from Vercel's GitHub integration

---

## **Keep Both Local & Cloud Running**

You can run locally while cloud is live:
```bash
# Terminal 1: Backend
cd backend && node server.js

# Terminal 2: Frontend  
npm run dev
```

Access locally at `http://localhost:5175` while your team uses cloud URL!

---

**Questions?** Let me know! 🚀
