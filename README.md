# AlgoMind

> AI-powered coding problem explainer — hints, multiple approaches, dry runs, and multi-language code. Powered by Gemini 2.5 Flash.

Fully portable. Runs on VS Code, Windows, macOS, Linux, Docker, Render, Railway, and Vercel.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and fill in values
cp .env.example .env

# 3. Run in development mode (auto-login, no OAuth needed)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Environment Variables

Copy `.env.example` to `.env` and fill in values:

```env
# ── Development bypass (set true to skip Google OAuth) ──
DEVELOPMENT_MODE=true

# ── Server ──────────────────────────────────────────────
PORT=3000
VITE_PORT=5173

# ── Session ─────────────────────────────────────────────
SESSION_SECRET=any-long-random-string

# ── Google OAuth (required when DEVELOPMENT_MODE=false) ─
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
CALLBACK_URL=http://localhost:3000/api/callback

# ── Gemini AI ────────────────────────────────────────────
GEMINI_API_KEY=
```

---

## Scripts

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start Vite (frontend) + Express (API) together — for local development |
| `npm run build` | Build frontend to `/dist` |
| `npm start` | Production — Express serves the built `/dist` |

---

## Getting Google OAuth Credentials

> Skip this step in development — set `DEVELOPMENT_MODE=true` to use a mock user.

1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials)
2. **Create Credentials → OAuth 2.0 Client ID**
3. Application type: **Web application**
4. Add Authorized redirect URIs:
   - Local: `http://localhost:3000/api/callback`
   - Production: `https://yourdomain.com/api/callback`
5. Copy **Client ID** and **Client Secret** into your `.env`

---

## Getting a Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Click **Create API key**
3. Paste into `GEMINI_API_KEY` in your `.env`

---

## Deployment

### Render / Railway

1. Push code to GitHub
2. Create a new **Web Service**
3. Build command: `npm install && npm run build`
4. Start command: `npm start`
5. Add all `.env` variables in the dashboard
6. Set `NODE_ENV=production`, `DEVELOPMENT_MODE=false`
7. Set `CALLBACK_URL=https://your-app-url.com/api/callback`
8. Add your production callback URL to Google OAuth **Authorized redirect URIs**

### Docker

```bash
docker build -t algomind .
docker run -p 3000:3000 --env-file .env algomind
```

Open [http://localhost:3000](http://localhost:3000)

### Vercel

Vercel is for static sites — this app has a Node.js backend. Use **Render** or **Railway** instead.

---

## Project Structure

```
algomind/
├── server.js          # Express API — auth, Gemini, SQLite
├── script.js          # Vanilla JS frontend logic
├── style.css          # All styles
├── index.html         # HTML shell
├── vite.config.js     # Vite config (dev server + API proxy)
├── package.json       # Scripts and dependencies
├── Dockerfile         # Docker container definition
├── .env.example       # Environment variable template
└── database.sqlite    # Auto-created SQLite database
```

---

## How DEVELOPMENT_MODE Works

When `DEVELOPMENT_MODE=true`:
- Google OAuth is completely bypassed
- A mock **"Dev User (Local)"** is auto-logged in on every request
- `GET /api/login` immediately redirects to `/` — no Google prompt
- All API endpoints work normally with the mock user's history
- Safe to use with or without `GEMINI_API_KEY`

When `DEVELOPMENT_MODE=false` (or unset):
- Google OAuth is required for login
- If `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` are missing, `/api/login` returns a JSON error
- The server still starts — only login is blocked

---

## API Reference

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| `GET` | `/api/auth/user` | ✓ | Get current logged-in user |
| `GET` | `/api/login` | — | Redirect to Google OAuth (or auto-login in dev) |
| `GET` | `/api/callback` | — | Google OAuth callback |
| `GET` | `/api/logout` | — | Log out and redirect to `/` |
| `GET` | `/api/history` | ✓ | Get user's chat history |
| `POST` | `/api/ask` | ✓ | Submit a coding problem |
| `DELETE` | `/api/history/:id` | ✓ | Delete a history entry |
| `GET` | `/api/env-status` | — | Dev-only: check env configuration |
