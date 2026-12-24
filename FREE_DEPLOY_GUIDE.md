# AceIt.AI — 100% FREE Live Deployment Guide

You can deploy the entire AceIt.AI MERN app live on the internet for **₹0 / Free** using:

| Layer | Free Service | Free Tier Notes |
|---|---|---|
| **Database** | **MongoDB Atlas (M0)** | 512 MB free forever, no credit card |
| **Backend API** | **Render (Web Service)** | Free Node.js hosting (`*.onrender.com`) — sleeps after 15 min idle (~30s wake-up) |
| **Frontend UI** | **Vercel** | Fast global CDN (`*.vercel.app`), automatic HTTPS, zero sleep |
| **AI (Free)** | **Groq + Gemini Free Tier** | Free API keys (`GROQ_MODEL=openai/gpt-oss-120b`, `GEMINI_PAID_MODE=false`) |
| **Payments (Free)** | **Direct UPI QR + UTR** | 0% fee, works with FamPay `@fam` / GPay / PhonePe / Paytm |

---

## Step 1: Push Code to GitHub (DO NOT push `.env`!)
1. Make sure `server/.env` and `node_modules/` are inside `.gitignore`!
   **Never commit your API keys, `MONGO_URI`, `JWT_SECRET`, or `ADMIN_PASSWORD` to GitHub.**
2. Create a GitHub repository and push `d:\Aceit.ai`.

---

## Step 2: Free MongoDB Atlas Database
1. Sign up at [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) → create a **Free M0 Cluster**.
2. Create a Database User (save username & password).
3. Under **Network Access**, click **Add IP Address → Allow Access From Anywhere (`0.0.0.0/0`)**.
4. Copy the connection string:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/aceit_ai?retryWrites=true&w=majority
   ```

---

## Step 3: Deploy Backend on Render (Free)
1. Sign up at [https://render.com](https://render.com) with GitHub.
2. Click **New → Web Service** → select your AceIt.AI repo.
3. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
4. Add **Environment Variables** in Render:
   ```dotenv
   NODE_ENV=production
   PORT=5000
   MONGO_URI=mongodb+srv://...
   JWT_SECRET=a_long_random_secret_string_change_this
   JWT_EXPIRES_IN=7d
   GROQ_API_KEY=your_groq_key
   GROQ_MODEL=openai/gpt-oss-120b
   GEMINI_API_KEY=your_gemini_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   GEMINI_PAID_MODE=false
   MERCHANT_UPI_ID=your_id@fam
   MERCHANT_NAME=AceIt.AI
   ADMIN_EMAIL=your_admin_email@gmail.com
   ADMIN_PASSWORD=your_strong_admin_password
   CLIENT_URL=https://your-app.vercel.app
   MAX_UPLOAD_SIZE=5242880
   ```
5. Deploy & copy your Render URL (e.g. `https://aceit-ai-api.onrender.com`).
6. Test `https://aceit-ai-api.onrender.com/api/health` — it should return `{"success":true,...}`.

---

## Step 4: Deploy Frontend on Vercel (Free)
1. Sign up at [https://vercel.com](https://vercel.com) with GitHub.
2. Click **Add New → Project** → import your AceIt.AI repo.
3. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add **Environment Variable** in Vercel:
   ```dotenv
   VITE_API_URL=https://aceit-ai-api.onrender.com
   ```
   *(No trailing slash `/` at the end!)*
5. Click **Deploy**. Copy your live Vercel URL (e.g. `https://aceit-ai.vercel.app`).
6. **Important:** Go back to **Render → Environment Variables**, update `CLIENT_URL` to your exact Vercel URL (`https://aceit-ai.vercel.app`), and **Save / Redeploy**!

---

## Step 5: Final Checks
- Open your Vercel URL → Register / Login → verify session stays logged in on refresh!
- Open `/admin/login` → log in with your Render `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- Test Upload Resume (Groq Free), Mock/Voice Interview, Aptitude Test, Analytics, and UPI QR modal.
- **Note about Render Free Tier:** Uploaded PDF files on Render's free ephemeral disk reset when the server restarts/sleeps, and the first request after 15 minutes idle takes ~30 seconds. All MongoDB data (users, scores, resumes text, interviews, payments, placements) stays safe forever in MongoDB Atlas!
- **Optional:** Set up a free ping monitor (like UptimeRobot) on `https://aceit-ai-api.onrender.com/api/health` every 14 minutes to keep Render awake!
