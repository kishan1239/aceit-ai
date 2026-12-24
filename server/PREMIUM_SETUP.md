# Premium AI & Free Direct UPI Payment Setup

AceIt.AI uses a **100% Free Direct UPI QR + UTR Verification** system (no Razorpay, no KYC, 0% commission):

- Students pick a credit pack (**Starter ₹49**, **Pro ₹99**, **Value ₹199**).
- The app generates a real scannable **NPCI UPI QR code** (`upi://pay?...`) and mobile UPI deep link (GPay, PhonePe, Paytm, BHIM).
- Money goes straight to your bank/UPI account with **0% fee**.
- After paying, the student submits their **12-digit UTR / Reference Number**.
- The **Admin** checks the UTR in their UPI/bank app and clicks **Approve & Add Credits** (or **Reject**) in **Admin → Payments**.
- Credits are granted atomically and idempotently (cannot be double-credited).
- Duplicate UTR numbers across active/paid orders are automatically blocked.

---

## 1. Environment Variables (`server/.env`)

Keep your existing database, JWT, Groq, Gemini, and Admin settings, and add these 2 lines:

```dotenv
# Direct UPI Payment Settings (0% fee, no KYC/gateway needed)
MERCHANT_UPI_ID=yourname@okaxis
MERCHANT_NAME=AceIt.AI

# Optional: Custom Plan Prices (in paise: 9900 = ₹99) and Credits
PREMIUM_STARTER_PRICE_PAISE=4900
PREMIUM_STARTER_CREDITS=20
PREMIUM_PRO_PRICE_PAISE=9900
PREMIUM_PRO_CREDITS=50
PREMIUM_VALUE_PRICE_PAISE=19900
PREMIUM_VALUE_CREDITS=120
```

Supported UPI handles include `@okaxis`, `@okicici`, `@okhdfcbank`, `@oksbi`, `@ybl`, `@ibl`, `@paytm`, `@upi`, etc.

---

## 2. How the Flow Works

1. Student signs in → opens **Premium** (or Home `#premium` section).
2. Student chooses **Starter (₹49 / 20 credits)**, **Pro (₹99 / 50 credits)**, or **Value (₹199 / 120 credits)**.
3. Student scans the QR code (or taps **Open UPI App** on mobile) and pays the exact amount.
4. Student enters the **12-digit UTR / UPI Ref No.** from their payment receipt and submits.
5. Admin logs in at `/admin/login` → opens **Payments** → filters **Pending Approval** → matches the UTR in GPay/PhonePe/Paytm/Bank statement → clicks **Approve & Add Credits** (or **Reject** with a reason).
6. Student receives the credits immediately after approval.

---

## 3. API Endpoints

| Endpoint | Auth | Purpose |
|---|---|---|
| `GET /api/premium/plan` | Public | Plan catalog (`plans`), default `plan`, and `upiConfigured` status |
| `GET /api/premium` | User | Balance, usage, AI provider status/modes, UPI config, and plans |
| `POST /api/premium/orders` | User | Creates a `pending_payment` order and generates the `upi://pay` URI |
| `POST /api/premium/orders/:id/utr` | User | Validates and submits unique UTR number (`pending_verification`) |
| `POST /api/premium/orders/:id/cancel` | User | Cancels an unpaid `pending_payment` order |
| `GET /api/premium/payments` | User | Student payment history |
| `GET /api/admin/payments` | Admin | All payment orders with optional `?status=` filter & summary |
| `POST /api/admin/payments/:id/approve` | Admin | Atomically marks paid & grants credits once |
| `POST /api/admin/payments/:id/reject` | Admin | Rejects a pending verification order with an optional note |

---

## 4. AI Providers (Groq + Google Gemini Free Tier)

- Free Groq analyses: **3 per account** (used first for Groq resume analysis).
- Paid credits: **1 credit** for Groq or Gemini; **2 credits** to compare both; **1 credit** for Resume Builder AI suggestions.
- Unused credits are returned if an analysis fails before saving results.
- **Google Gemini Free API Key (Google AI Studio):**
  1. Open [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey) and sign in with your Google account.
  2. Click **Create API key** and copy the key (`AQ.` / `AIza...`).
  3. Add `GEMINI_API_KEY=...` and `GEMINI_PAID_MODE=false` to `server/.env`.
  4. Restart `server/` (`npm run dev`).
  5. Note: On Google's free tier, submitted text may be used to improve Google products and rate limits apply. For production users with sensitive personal resumes, enable billing and set `GEMINI_PAID_MODE=true`.
