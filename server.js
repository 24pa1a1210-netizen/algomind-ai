import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { fileURLToPath } from 'url';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import session from 'express-session';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

// ─── Environment Configuration ────────────────────────────────────────────────
const DEV_MODE = process.env.DEVELOPMENT_MODE === 'true';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const port = process.env.PORT || 3000;

// Mock user injected automatically in DEVELOPMENT_MODE
const DEV_USER = {
    id: 'dev-user-local',
    email: 'dev@localhost',
    first_name: 'Dev',
    last_name: 'User (Local)',
    profile_image_url: null,
};

// ─── Startup Env Validation ───────────────────────────────────────────────────
function validateEnv() {
    const warnings = [];
    const errors = [];

    if (!process.env.GEMINI_API_KEY) {
        warnings.push('  ⚠  GEMINI_API_KEY is not set — AI explanations will not work.');
    }
    if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === 'dev-secret-please-change-this') {
        warnings.push('  ⚠  SESSION_SECRET is using the default value — change it in production.');
    }

    if (IS_PRODUCTION) {
        if (!process.env.GOOGLE_CLIENT_ID)     errors.push('  ✖  GOOGLE_CLIENT_ID is required in production.');
        if (!process.env.GOOGLE_CLIENT_SECRET) errors.push('  ✖  GOOGLE_CLIENT_SECRET is required in production.');
        if (!process.env.CALLBACK_URL)         errors.push('  ✖  CALLBACK_URL is required in production.');
    } else if (!DEV_MODE) {
        if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
            warnings.push('  ⚠  GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET not set — set DEVELOPMENT_MODE=true in .env to bypass auth locally.');
        }
    }

    if (warnings.length) {
        console.warn('\n[AlgoMind] Startup warnings:\n' + warnings.join('\n') + '\n');
    }

    if (errors.length) {
        console.error('\n[AlgoMind] Fatal configuration errors:\n' + errors.join('\n'));
        console.error('\nCreate a .env file from .env.example and fill in the required values.\n');
        process.exit(1);
    }

    if (DEV_MODE) {
        console.log('[AlgoMind] 🛠  DEVELOPMENT_MODE is ON — auth bypassed, mock user injected automatically.');
    }
}

validateEnv();

// ─── Express Setup ────────────────────────────────────────────────────────────
const app = express();

app.set('trust proxy', 1);
app.use(cors({ credentials: true, origin: true }));
app.use(express.json());

// ─── Session ──────────────────────────────────────────────────────────────────
app.use(session({
    secret: process.env.SESSION_SECRET || 'dev-secret-please-change-this',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: IS_PRODUCTION,
        maxAge: 7 * 24 * 60 * 60 * 1000,
    },
}));

app.use(passport.initialize());
app.use(passport.session());

// ─── Passport Serialization ───────────────────────────────────────────────────
passport.serializeUser((user, cb) => cb(null, user.id));
passport.deserializeUser(async (id, cb) => {
    // Dev user never stored in DB — return the constant directly
    if (id === DEV_USER.id) return cb(null, DEV_USER);
    try {
        const user = await db.get('SELECT * FROM users WHERE id = ?', [id]);
        cb(null, user || null);
    } catch (e) {
        cb(e);
    }
});

// ─── Google OAuth Strategy (lazy init) ───────────────────────────────────────
let googleStrategyReady = false;

function ensureGoogleStrategy() {
    if (googleStrategyReady) return { ok: true };
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
        return {
            ok: false,
            error: 'Google OAuth credentials are not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your .env file, or enable DEVELOPMENT_MODE=true to bypass auth locally.',
        };
    }

    passport.use(new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.CALLBACK_URL || '/api/callback',
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                await upsertUser(profile);
                const user = await db.get('SELECT * FROM users WHERE id = ?', [profile.id]);
                done(null, user);
            } catch (e) {
                done(e);
            }
        }
    ));
    googleStrategyReady = true;
    return { ok: true };
}

// ─── Auth Middleware ──────────────────────────────────────────────────────────
const isAuthenticated = (req, res, next) => {
    // Development mode: skip all auth, inject mock user
    if (DEV_MODE) {
        req.user = DEV_USER;
        return next();
    }
    if (req.isAuthenticated()) return next();
    res.status(401).json({ message: 'Unauthorized' });
};

// ─── Auth Routes ──────────────────────────────────────────────────────────────
app.get('/api/login', (req, res, next) => {
    // Dev mode: auto-login the mock user and redirect home
    if (DEV_MODE) {
        req.login(DEV_USER, (err) => {
            if (err) return next(err);
            return res.redirect('/');
        });
        return;
    }

    const { ok, error } = ensureGoogleStrategy();
    if (!ok) {
        return res.status(503).json({
            error: 'OAuth not configured',
            message: error,
            hint: 'Add DEVELOPMENT_MODE=true to your .env to run without OAuth credentials.',
        });
    }

    passport.authenticate('google', {
        scope: ['openid', 'email', 'profile'],
        prompt: 'select_account',
    })(req, res, next);
});

app.get('/api/callback', (req, res, next) => {
    if (DEV_MODE) return res.redirect('/');

    const { ok } = ensureGoogleStrategy();
    if (!ok) return res.redirect('/');

    passport.authenticate('google', {
        successReturnToOrRedirect: 'http://localhost:5173',
        failureRedirect: '/?error=auth_failed',
    })(req, res, next);
});

app.get('/api/logout', (req, res) => {
    req.logout(() => res.redirect('/'));
});

app.get('/api/auth/user', isAuthenticated, async (req, res) => {
    // Dev mode: return the mock user directly
    if (DEV_MODE) {
        return res.json({ ...DEV_USER, dev_mode: true });
    }
    try {
        const user = await db.get('SELECT * FROM users WHERE id = ?', [req.user.id]);
        res.json(user || req.user);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// ─── Env Status Endpoint (dev only) ──────────────────────────────────────────
app.get('/api/env-status', (req, res) => {
    if (IS_PRODUCTION) return res.status(404).json({ error: 'Not found' });
    res.json({
        dev_mode: DEV_MODE,
        node_env: process.env.NODE_ENV || 'development',
        gemini_configured: !!process.env.GEMINI_API_KEY,
        google_oauth_configured: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
        session_secret_set: !!process.env.SESSION_SECRET,
        callback_url: process.env.CALLBACK_URL || '/api/callback (default)',
    });
});

// ─── SQLite DB ────────────────────────────────────────────────────────────────
let db;

const upsertUser = async (profile) => {
    if (!db) return;
    const email = profile.emails?.[0]?.value || null;
    const firstName = profile.name?.givenName || null;
    const lastName = profile.name?.familyName || null;
    const photo = profile.photos?.[0]?.value || null;

    await db.run(`
        INSERT INTO users (id, email, first_name, last_name, profile_image_url, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            email = excluded.email,
            first_name = excluded.first_name,
            last_name = excluded.last_name,
            profile_image_url = excluded.profile_image_url,
            updated_at = excluded.updated_at
    `, [
        profile.id,
        email,
        firstName,
        lastName,
        photo,
        new Date().toISOString(),
    ]);
};

(async () => {
    db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database,
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS history (
            id TEXT PRIMARY KEY,
            title TEXT,
            prompt TEXT,
            result TEXT,
            timestamp TEXT
        );

        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE,
            first_name TEXT,
            last_name TEXT,
            profile_image_url TEXT,
            created_at TEXT DEFAULT (datetime('now')),
            updated_at TEXT DEFAULT (datetime('now'))
        );
    `);

    const histCols = await db.all("PRAGMA table_info(history)");
    if (!histCols.find(c => c.name === 'user_id')) {
        await db.exec("ALTER TABLE history ADD COLUMN user_id TEXT");
    }

    console.log('[AlgoMind] Connected to SQLite database.');
})();

// ─── Google Gemini ────────────────────────────────────────────────────────────
let genAI = null;
if (process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

const fetchLiveExplanation = async (problemText) => {
    if (!genAI) {
        throw new Error('GEMINI_API_KEY is not configured. Add it to your .env file.');
    }
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `
You are an expert Coding Tutor for beginners.
Analyze the following coding problem and produce a structured, pedagogical breakdown.
Format your response EXACTLY as a JSON object matching this structure. Output ONLY raw valid JSON — NO markdown, NO \`\`\`json wrapper, NO extra text.

{
  "difficulty": "Easy | Medium | Hard",
  "striverReference": "e.g. A2Z DSA Course - Step X",
  "problemContext": "1-2 sentences on why this problem matters and where it appears.",
  "hint": "A gentle nudge — enough to point the direction without giving away the approach.",
  "secondHint": "A slightly stronger hint about the key data structure or technique needed.",
  "tips": "A pro tip about the optimal time/space tradeoff to aim for.",
  "examples": [
    { "input": "exact input values", "output": "exact output", "explanation": "why this is the answer" }
  ],
  "approaches": [
    {
      "id": "brute-force",
      "name": "1. Brute Force",
      "intuition": "Clear explanation of the idea behind this approach, in plain English.",
      "timeComplexity": "O(n^2)",
      "spaceComplexity": "O(1)",
      "steps": ["Step 1: ...", "Step 2: ...", "Step 3: ..."],
      "dryRun": {
        "input": "Concrete example input, e.g. nums = [2,7,11,15], target = 9",
        "trace": [
          "Iteration 1: i=0, val=2 → check j=1..n ...",
          "Iteration 2: i=0, j=1, val=7 → 2+7=9 == target ✓",
          "Found answer at indices [0,1]"
        ],
        "output": "Result: [0, 1]"
      },
      "implementations": {
        "Python": "# clean Python code",
        "Java": "// clean Java code",
        "C++": "// clean C++ code",
        "JavaScript": "// clean JS code"
      }
    },
    {
      "id": "optimal",
      "name": "2. Optimal Approach",
      "intuition": "Explain the key insight that makes this faster.",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(n)",
      "steps": ["Step 1", "Step 2"],
      "dryRun": {
        "input": "Same concrete example input",
        "trace": [
          "i=0: val=2 → complement=7, not in map → store {2:0}",
          "i=1: val=7 → complement=2, found in map at index 0 → return [0,1]"
        ],
        "output": "Result: [0, 1]"
      },
      "implementations": {
        "Python": "# clean Python code",
        "Java": "// clean Java code",
        "C++": "// clean C++ code",
        "JavaScript": "// clean JS code"
      }
    }
  ]
}

Rules:
- Always include at least 2 approaches: a simple/brute-force one and an optimal one.
- The dryRun trace must be step-by-step with actual values from the example.
- Keep code clean, readable, and correctly formatted for each language.
- Do NOT wrap anything in markdown.

The problem:
"${problemText}"
`;

    const result = await model.generateContent(prompt);
    let text = result.response.text();
    if (text.startsWith('```json')) text = text.substring(7);
    else if (text.startsWith('```')) text = text.substring(3);
    if (text.endsWith('```')) text = text.slice(0, -3);
    return JSON.parse(text.trim());
};

// ─── API Endpoints ─────────────────────────────────────────────────────────────
app.get('/api/history', isAuthenticated, async (req, res) => {
    try {
        const userId = req.user.id;
        const history = await db.all(
            'SELECT * FROM history WHERE user_id = ? ORDER BY timestamp DESC',
            [userId]
        );
        res.json(history.map(row => ({ ...row, result: JSON.parse(row.result) })));
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/ask', isAuthenticated, async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

    const userId = req.user.id;

    try {
        let result;
        try {
            result = await fetchLiveExplanation(prompt);
        } catch (apiError) {
            console.error('[AlgoMind] AI API Error:', apiError.message);
            result = {
                difficulty: 'Unknown',
                striverReference: 'Fallback Mode',
                problemContext: 'The AI API encountered an error. Check the server console.',
                hint: apiError.message.includes('GEMINI_API_KEY')
                    ? 'Add your GEMINI_API_KEY to the .env file.'
                    : 'Check the backend console for the precise API error.',
                secondHint: '',
                tips: 'Ensure your GEMINI_API_KEY is valid and has quota remaining.',
                examples: [{ input: prompt.substring(0, 30) + '...', output: 'Error', explanation: 'AI request failed.' }],
                approaches: [{
                    id: 'fallback',
                    name: '1. Fallback — API Unavailable',
                    intuition: 'The Gemini API is not reachable. Resolve the API key issue and try again.',
                    timeComplexity: 'N/A',
                    spaceComplexity: 'N/A',
                    steps: ['Check GEMINI_API_KEY in your .env file.', 'Verify the key has quota at aistudio.google.com.'],
                    dryRun: { input: 'N/A', trace: ['API call failed.'], output: 'N/A' },
                    implementations: {
                        Python: '# Set GEMINI_API_KEY in your .env file.',
                        Java: '// Set GEMINI_API_KEY in your .env file.',
                        'C++': '// Set GEMINI_API_KEY in your .env file.',
                        JavaScript: '// Set GEMINI_API_KEY in your .env file.',
                    },
                }],
            };
        }

        const newChat = {
            id: uuidv4(),
            title: prompt.length > 30 ? prompt.substring(0, 30) + '...' : prompt,
            prompt,
            result: JSON.stringify(result),
            timestamp: new Date().toISOString(),
            user_id: userId,
        };

        await db.run(
            'INSERT INTO history (id, title, prompt, result, timestamp, user_id) VALUES (?, ?, ?, ?, ?, ?)',
            [newChat.id, newChat.title, newChat.prompt, newChat.result, newChat.timestamp, newChat.user_id]
        );

        res.json({ ...newChat, result });
    } catch (e) {
        console.error('[AlgoMind] Database error:', e);
        res.status(500).json({ error: 'Failed to save to database.' });
    }
});

app.delete('/api/history/:id', isAuthenticated, async (req, res) => {
    try {
        const userId = req.user.id;
        await db.run('DELETE FROM history WHERE id = ? AND user_id = ?', [req.params.id, userId]);
        res.json({ success: true, id: req.params.id });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// ─── Serve built frontend in production ───────────────────────────────────────
if (IS_PRODUCTION) {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('/*', (req, res) => {
        res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
}

app.listen(port, () => {
    console.log(`[AlgoMind] Backend running on http://localhost:${port}`);
    if (DEV_MODE) {
        console.log(`[AlgoMind] 🛠  Dev mode active — visit http://localhost:5000 and you are auto-logged in as "${DEV_USER.first_name} ${DEV_USER.last_name}"`);
    }
});
