# AceIt.AI (MERN Stack Version)

### Score Your Resume. Master Every Interview. Get Hired.

A full-stack AI-powered resume ATS scoring platform, built using the MERN stack (MongoDB, Express.js, React.js, Node.js) as a BCA Semester 5 Mini Project.

---

## 📋 Project Overview

AceIt.AI allows users to upload their resume (PDF) and paste a target job description. The platform uses AI (Groq - `llama-3.3-70b-versatile`) to analyze the resume against the job description and returns an ATS Score, Strengths, Weaknesses, Missing Keywords, Suggestions, and Overall Feedback.

This is the **MERN stack version** of the original PHP/MySQL AceIt.AI project — rebuilt with the same features and UI, using a modern JavaScript full-stack architecture.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router, Bootstrap 5 |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT (httpOnly cookies) + bcryptjs |
| AI Engine | Groq API (`llama-3.3-70b-versatile`) |
| PDF Parsing | `pdf-parse` |
| File Upload | Multer |

---

## 📁 Project Structure
Aceit.ai/
├── client/ # React frontend
│ └── src/
│ ├── api/ # Axios API call wrappers
│ ├── context/ # Global auth state (Context API)
│ ├── components/ # Reusable UI components
│ ├── pages/ # User-facing pages
│ ├── admin/ # Admin panel pages
│ ├── styles/ # Global CSS
│ └── utils/ # Helper functions
│
└── server/ # Node.js backend
├── config/ # DB + Groq config
├── models/ # Mongoose schemas
├── controllers/ # Business logic
├── routes/ # API endpoints
├── middleware/ # Auth guards, file upload
├── utils/ # PDF extraction, Groq API calls
└── uploads/resumes/ # Uploaded PDF storage
---

## ⚙️ Installation & Setup

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (local install or MongoDB Atlas)
- A free Groq API key ([console.groq.com/keys](https://console.groq.com/keys))

### 2. Backend Setup
```bash
cd server
npm install
```
Create a `.env` file in `server/` (see `.env.example` structure) with your MongoDB URI, JWT secret, and Groq API key.

```bash
npm run dev
```
Server runs on `http://localhost:5000`

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`

---

## 🔐 Default Admin Credentials

| Field | Value |
|---|---|
| Email | admin1020@gmail.com |
| Password | admin@1020 |

Admin credentials are stored in `server/.env` (not in the database) for simplicity, matching the design of the original PHP version.

---

## ✨ Key Features

- ✅ Secure JWT-based authentication (httpOnly cookies)
- ✅ Resume PDF upload with drag & drop
- ✅ AI-powered ATS scoring via Groq API
- ✅ Detailed strengths / weaknesses / missing keywords / suggestions
- ✅ Resume history with delete capability
- ✅ User dashboard with performance stats
- ✅ Admin panel: manage users & resumes platform-wide with live search
- ✅ Fully responsive, modern SaaS-style UI

### Premium AI access

Premium users can choose Groq, Google Gemini, or compare both on a resume analysis. The project includes one-time credit purchases through Razorpay Payment Links. See [Premium setup](server/PREMIUM_SETUP.md) for configuration and the payment flow.

Students can submit feature ratings and suggestions. The admin panel shows feedback summaries, review status, and premium payment records.

---

## 🔒 Security Practices

- Passwords hashed with **bcryptjs**
- JWT stored in **httpOnly, sameSite=strict cookies** (XSS + CSRF protection)
- **IDOR protection** via ownership checks on every resume route
- File upload validation (MIME type + extension + size limit)
- Mongoose schema-level validation on all models

---

## 👨‍🎓 Academic Project Info

- **Project Type:** BCA Semester 5 Mini Project (MERN Stack Version)
- **Developer:** Keval Kalsariya

---

## 📄 License

Built for academic purposes as part of a BCA Semester 5 curriculum.
