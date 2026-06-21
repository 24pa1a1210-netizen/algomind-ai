// ======================== AUTH CHECK ======================== //
let currentUser = null;

async function checkAuth() {
    try {
        const res = await fetch('/api/auth/user', { credentials: 'include' });
        if (res.status === 401) {
            showLoginScreen();
            return false;
        }
        if (!res.ok) throw new Error('Auth check failed');
        currentUser = await res.json();
        renderUserBar();
        return true;
    } catch (e) {
        showLoginScreen();
        return false;
    }
}

function showLoginScreen() {
    document.body.innerHTML = `
    <div class="login-page">
        <div class="login-bg-nodes">
            <div class="login-node" style="top:15%;left:20%;width:180px;height:180px;animation-delay:0s;"></div>
            <div class="login-node" style="top:60%;left:70%;width:240px;height:240px;animation-delay:1.5s;"></div>
            <div class="login-node" style="top:40%;left:50%;width:120px;height:120px;animation-delay:0.7s;"></div>
            <div class="login-node" style="top:80%;left:10%;width:160px;height:160px;animation-delay:2s;"></div>
        </div>

        <div class="login-card-wrap">
            <div class="login-card">
                <div class="login-logo">
                    <svg viewBox="0 0 24 24" width="52" height="52" xmlns="http://www.w3.org/2000/svg"
                        style="filter: drop-shadow(0 0 12px rgba(255,161,22,0.5))">
                        <path fill="#FFA116"
                            d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.939 5.939 0 0 0 1.271 1.541l11.114 11.114c.54.54 1.414.54 1.954 0 .54-.54.54-1.415 0-1.954l-11.114-11.114a3.17 3.17 0 0 1-.689-.838 3.082 3.082 0 0 1-.225-.56c-.023-.082-.041-.167-.053-.255a3.111 3.111 0 0 1-.031-.264c-.005-.09-.01-.184 0-.276a3.158 3.158 0 0 1 .151-.715c.08-.22.18-.429.3-.62l3.854-4.126 5.406-5.788a1.374 1.374 0 0 0-.44-2.35 1.374 1.374 0 0 0-.916.038z" />
                    </svg>
                    <span class="login-app-name">AlgoMind</span>
                </div>

                <h1 class="login-headline">Master Any Coding Problem</h1>
                <p class="login-subtext">
                    AI-powered step-by-step breakdowns, hints, and multi-language solutions for every algorithm you face.
                </p>

                <div class="login-divider"></div>

                <a href="/api/login" class="login-btn">
                    <svg width="22" height="22" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                        <path fill="none" d="M0 0h48v48H0z"/>
                    </svg>
                    Continue with Google
                </a>

                <a href="/api/login" class="login-btn login-btn-secondary">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                    </svg>
                    Sign in with Email
                </a>

                <p class="login-footer-note">
                    By signing in you agree to our terms. Your history is saved securely to your account.
                </p>
            </div>

            <div class="login-features">
                <div class="login-feature-item">
                    <div class="login-feature-icon">⚡</div>
                    <div>
                        <div class="login-feature-title">Instant AI Explanations</div>
                        <div class="login-feature-desc">Powered by Gemini 2.5 Flash</div>
                    </div>
                </div>
                <div class="login-feature-item">
                    <div class="login-feature-icon">🧩</div>
                    <div>
                        <div class="login-feature-title">Multiple Approaches</div>
                        <div class="login-feature-desc">Brute force → Optimal solutions</div>
                    </div>
                </div>
                <div class="login-feature-item">
                    <div class="login-feature-icon">💾</div>
                    <div>
                        <div class="login-feature-title">Persistent History</div>
                        <div class="login-feature-desc">Synced to your account</div>
                    </div>
                </div>
                <div class="login-feature-item">
                    <div class="login-feature-icon">🌐</div>
                    <div>
                        <div class="login-feature-title">4 Languages</div>
                        <div class="login-feature-desc">Python, Java, C++, JavaScript</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `;
}

function renderUserBar() {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar || !currentUser) return;

    const existing = document.getElementById('userBar');
    if (existing) existing.remove();

    const name = [currentUser.first_name, currentUser.last_name].filter(Boolean).join(' ') || currentUser.email || 'User';
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const avatar = currentUser.profile_image_url;

    const bar = document.createElement('div');
    bar.id = 'userBar';
    bar.className = 'user-bar';
    bar.innerHTML = `
        <div class="user-bar-info">
            ${avatar
                ? `<img src="${avatar}" class="user-avatar" alt="${name}" />`
                : `<div class="user-avatar user-avatar-initials">${initials}</div>`
            }
            <div class="user-bar-name">${name}</div>
        </div>
        <a href="/api/logout" class="user-logout-btn" title="Sign out">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
        </a>
    `;
    sidebar.appendChild(bar);
}

// ======================== STATE ======================== //
let history = [];
let activeChatId = null;
let searchQuery = "";
let difficultyFilter = "All";
let isLoading = false;
let activeApprIdx = 0;
let activeLang = "Python";

// ======================= ELEMENTS ====================== //
const newChatBtn = document.getElementById('newChatBtn');
const leetcodeWidget = document.getElementById('leetcodeWidget');
const searchInput = document.getElementById('searchInput');
const historyListContainer = document.getElementById('historyListContainer');
const chatScrollArea = document.getElementById('chatScrollArea');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const submitBtn = document.getElementById('submitBtn');

// ======================= API HELPERS =================== //
async function apiLoadHistory() {
    try {
        const res = await fetch('/api/history', { credentials: 'include' });
        if (res.status === 401) { showLoginScreen(); return; }
        const data = await res.json();
        history = data;
        renderSidebar();
        renderMain();
    } catch (e) {
        console.error('Failed to load history', e);
    }
}

async function apiAsk(text) {
    const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ prompt: text })
    });
    if (res.status === 401) { showLoginScreen(); throw new Error('Unauthorized'); }
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    return data;
}

async function apiDelete(id) {
    const res = await fetch(`/api/history/${id}`, {
        method: 'DELETE',
        credentials: 'include'
    });
    if (res.status === 401) { showLoginScreen(); return; }
    if (!res.ok) throw new Error('Delete failed');
}

// ======================= UTILITIES ===================== //
function highlightCode(code) {
    return code
        .replace(/(def|class|function|var|let|const|public|private|int|vector|unordered_map|Map|Integer|return|for|if|in|while|bool|boolean)\b/g, '<span class="keyword">$1</span>')
        .replace(/#.*$/gm, match => `<span class="comment">${match}</span>`)
        .replace(/\/\/.*$/gm, match => `<span class="comment">${match}</span>`);
}

function syntaxHtml(code, lang) {
    const high = highlightCode(code || "// Select a language");
    return `
    <div class="code-window">
      <div class="code-header-bar">
        <div class="mac-dots">
          <div class="mac-dot mac-red"></div>
          <div class="mac-dot mac-yellow"></div>
          <div class="mac-dot mac-green"></div>
        </div>
        <span class="code-lang-label">${lang.toUpperCase()}</span>
      </div>
      <pre class="code-pre">${high}</pre>
    </div>
  `;
}

// Per-approach reveal state (persists across re-renders within same chat)
const revealedCode = new Set();
const revealedDryRun = new Set();
const langPerApproach = {};

window.setApprIdx = (idx) => { activeApprIdx = idx; renderMain(); };
window.setLang = (lang) => { activeLang = lang; renderMain(); };

window.toggleCode = (apprId) => {
    if (revealedCode.has(apprId)) revealedCode.delete(apprId);
    else revealedCode.add(apprId);
    renderMain();
};

window.toggleDryRun = (apprId) => {
    if (revealedDryRun.has(apprId)) revealedDryRun.delete(apprId);
    else revealedDryRun.add(apprId);
    renderMain();
};

window.setApprLang = (apprId, lang) => {
    langPerApproach[apprId] = lang;
    renderMain();
};

// ====================== RENDERING ====================== //
function renderSidebar() {
    historyListContainer.innerHTML = '';

    // sync active pill
    document.querySelectorAll('.diff-filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.diff === difficultyFilter);
    });

    if (history.length === 0) {
        historyListContainer.innerHTML = `<div style="text-align:center;padding:2rem;color:var(--border-hover);font-size:0.9rem;">No history yet. Ask a question!</div>`;
        lucide.createIcons();
        return;
    }

    const filtered = history.filter(chat => {
        const matchesSearch = chat.title.toLowerCase().includes(searchQuery.toLowerCase());
        const diff = chat.result?.difficulty || '';
        const matchesDiff = difficultyFilter === 'All' || diff.toLowerCase() === difficultyFilter.toLowerCase();
        return matchesSearch && matchesDiff;
    });

    if (filtered.length === 0) {
        historyListContainer.innerHTML = `<div style="text-align:center;padding:2rem;color:var(--border-hover);font-size:0.9rem;">No ${difficultyFilter.toLowerCase()} problems yet.</div>`;
        lucide.createIcons();
        return;
    }

    filtered.forEach(chat => {
        const diff = chat.result?.difficulty || '';
        const diffClass = diff ? `diff-badge-${diff.toLowerCase()}` : '';
        const diffBadge = diff ? `<span class="diff-badge ${diffClass}">${diff}</span>` : '';

        const item = document.createElement('div');
        item.className = `history-item ${activeChatId === chat.id ? 'active' : ''}`;
        item.innerHTML = `
            <i data-lucide="message-square" width="16" height="16" style="flex-shrink:0"></i>
            <span class="history-text">${chat.title}</span>
            ${diffBadge}
            <button class="history-delete" data-id="${chat.id}">
                <i data-lucide="trash-2" width="16" height="16"></i>
            </button>
        `;

        item.onclick = (e) => {
            if (e.target.closest('.history-delete')) return;
            activeChatId = chat.id;
            revealedCode.clear();
            revealedDryRun.clear();
            const activeChat = history.find(c => c.id === activeChatId);
            if (activeChat?.result?.approaches) {
                activeApprIdx = activeChat.result.approaches.length - 1;
                activeLang = "Python";
            }
            renderMain();
            renderSidebar();
        };

        item.querySelector('.history-delete').onclick = async (e) => {
            e.stopPropagation();
            await apiDelete(chat.id);
            history = history.filter(h => h.id !== chat.id);
            if (activeChatId === chat.id) activeChatId = null;
            renderSidebar();
            renderMain();
        };

        historyListContainer.appendChild(item);
    });
    lucide.createIcons();
}

function buildApproachCard(approach, index, total) {
    const apprId = approach.id || `appr-${index}`;
    const codeShown = revealedCode.has(apprId);
    const dryRunShown = revealedDryRun.has(apprId);
    const lang = langPerApproach[apprId] || 'Python';
    const langs = approach.implementations ? Object.keys(approach.implementations) : [];
    const isOptimal = index === total - 1;

    const difficultyLabel = ['Easy', 'Medium', 'Hard'];
    const complexityColor = {
        brute: '#ef4444',
        better: '#f59e0b',
        optimal: '#10b981',
    };
    const cardAccent = isOptimal ? '#10b981' : (index === 0 ? '#ef4444' : '#f59e0b');

    return `
    <div class="appr-card" style="--card-accent: ${cardAccent};">
        <div class="appr-card-header">
            <div class="appr-card-title">
                <span class="appr-number">${index + 1}</span>
                <span class="appr-name">${approach.name}</span>
                ${isOptimal ? '<span class="appr-badge-optimal">★ Optimal</span>' : ''}
            </div>
            <div class="appr-complexities">
                <span class="complexity-pill complexity-time">⏱ ${approach.timeComplexity}</span>
                <span class="complexity-pill complexity-space">💾 ${approach.spaceComplexity}</span>
            </div>
        </div>

        <div class="appr-intuition">${approach.intuition || ''}</div>

        ${approach.steps?.length ? `
        <div class="appr-steps">
            <div class="appr-section-label">Algorithm Steps</div>
            ${approach.steps.map((s, i) => `
                <div class="step-item">
                    <span class="step-num">${i + 1}</span>
                    <span>${s}</span>
                </div>
            `).join('')}
        </div>` : ''}

        ${approach.dryRun ? `
        <div class="dry-run-section">
            <button class="toggle-btn ${dryRunShown ? 'open' : ''}" onclick="toggleDryRun('${apprId}')">
                <span class="toggle-icon">▶</span>
                ${dryRunShown ? 'Hide Dry Run' : 'Run Through Example'}
            </button>
            ${dryRunShown ? `
            <div class="dry-run-body">
                <div class="dry-run-input">
                    <span class="dr-label">Input:</span>
                    <code>${approach.dryRun.input || ''}</code>
                </div>
                <div class="dry-run-trace">
                    ${(approach.dryRun.trace || []).map((step, i) => `
                        <div class="trace-step">
                            <span class="trace-idx">${i + 1}</span>
                            <span class="trace-text">${step}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="dry-run-output">
                    <span class="dr-label">Output:</span>
                    <code class="output-code">${approach.dryRun.output || ''}</code>
                </div>
            </div>` : ''}
        </div>` : ''}

        <div class="code-reveal-section">
            <button class="reveal-code-btn ${codeShown ? 'revealed' : ''}" onclick="toggleCode('${apprId}')">
                ${codeShown
                    ? `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg> Hide Code`
                    : `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg> Reveal Code`
                }
            </button>

            ${codeShown && langs.length ? `
            <div class="code-panel">
                <div class="lang-tabs">
                    ${langs.map(l => `
                        <button onclick="setApprLang('${apprId}', '${l}')" class="lang-tab ${lang === l ? 'active' : ''}">
                            ${l}
                        </button>
                    `).join('')}
                </div>
                ${syntaxHtml(approach.implementations[lang] || approach.implementations[langs[0]] || '', lang)}
            </div>` : ''}
        </div>
    </div>`;
}

function renderMain() {
    const area = chatScrollArea;

    if (isLoading) {
        area.innerHTML = `
            <div class="loading-overlay">
                <div class="loader"></div>
                <div>AlgoMind is thinking...</div>
            </div>
        `;
        return;
    }

    const activeChat = history.find(c => c.id === activeChatId);

    if (!activeChat) {
        area.innerHTML = `
            <div class="welcome-screen">
                <h1 class="app-brand" style="display:flex;align-items:center;justify-content:center;gap:1rem;flex-wrap:wrap;">
                    <svg viewBox="0 0 24 24" width="64" height="64" xmlns="http://www.w3.org/2000/svg"
                        style="filter:drop-shadow(0 0 8px rgba(255,161,22,0.4))">
                        <path fill="#FFA116" d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.939 5.939 0 0 0 1.271 1.541l11.114 11.114c.54.54 1.414.54 1.954 0 .54-.54.54-1.415 0-1.954l-11.114-11.114a3.17 3.17 0 0 1-.689-.838 3.082 3.082 0 0 1-.225-.56c-.023-.082-.041-.167-.053-.255a3.111 3.111 0 0 1-.031-.264c-.005-.09-.01-.184 0-.276a3.158 3.158 0 0 1 .151-.715c.08-.22.18-.429.3-.62l3.854-4.126 5.406-5.788a1.374 1.374 0 0 0-.44-2.35 1.374 1.374 0 0 0-.916.038z"/>
                    </svg>
                    <span>AlgoMind</span>
                </h1>
                <p class="motivational-quote">
                    "Code is like humor. When you have to explain it, it's bad.<br />But every master was once a beginner learning the ropes."<br />
                    <span style="font-size:0.9rem;margin-top:1rem;display:block;color:var(--accent-secondary);">— Start asking any Data Structure question below</span>
                </p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    const res = activeChat.result;
    const approaches = res?.approaches || [];

    area.innerHTML = `
    <div class="chat-response-card">

        <!-- ── HEADER ── -->
        <div class="problem-header">
            <div class="problem-title">${activeChat.prompt}</div>
            <div class="meta-row">
                <span class="badge badge-diff badge-diff-${(res?.difficulty||'').toLowerCase()}">${res?.difficulty || 'N/A'}</span>
                ${res?.striverReference ? `<span class="badge badge-ref">${res.striverReference}</span>` : ''}
            </div>
        </div>

        <!-- ── CONTEXT ── -->
        ${res?.problemContext ? `
        <div class="section-block">
            <div class="section-title">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                Context
            </div>
            <p class="section-text">${res.problemContext}</p>
        </div>` : ''}

        <!-- ── EXAMPLES ── -->
        ${res?.examples?.length ? `
        <div class="section-block">
            <div class="section-title">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"/></svg>
                Examples
            </div>
            <div class="examples-grid">
                ${res.examples.map(ex => `
                    <div class="example-card">
                        <div class="ex-row"><span class="ex-label">Input</span><code>${ex.input}</code></div>
                        <div class="ex-row"><span class="ex-label">Output</span><code>${ex.output}</code></div>
                        ${ex.explanation ? `<div class="ex-row"><span class="ex-label">Why</span><span style="color:var(--text-muted)">${ex.explanation}</span></div>` : ''}
                    </div>
                `).join('')}
            </div>
        </div>` : ''}

        <!-- ── HINTS (prominent) ── -->
        <div class="hints-section">
            <div class="hint-card hint-card-1">
                <div class="hint-icon">💡</div>
                <div>
                    <div class="hint-label">Hint</div>
                    <div class="hint-text">${res?.hint || 'Think about how you would solve this manually on paper first.'}</div>
                </div>
            </div>
            ${res?.secondHint ? `
            <div class="hint-card hint-card-2">
                <div class="hint-icon">🔍</div>
                <div>
                    <div class="hint-label">Stronger Hint</div>
                    <div class="hint-text">${res.secondHint}</div>
                </div>
            </div>` : ''}
            ${res?.tips ? `
            <div class="hint-card hint-card-3">
                <div class="hint-icon">⚡</div>
                <div>
                    <div class="hint-label">Pro Tip</div>
                    <div class="hint-text">${res.tips}</div>
                </div>
            </div>` : ''}
        </div>

        <!-- ── APPROACHES ── -->
        ${approaches.length ? `
        <div class="approaches-section">
            <div class="section-title" style="margin-bottom:1rem;">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 22 22 7 12 2"/></svg>
                Approaches (${approaches.length})
            </div>
            ${approaches.map((a, i) => buildApproachCard(a, i, approaches.length)).join('')}
        </div>` : ''}

    </div>`;

    lucide.createIcons();
}

// ====================== EVENTS ========================= //
newChatBtn.onclick = () => {
    activeChatId = null;
    activeApprIdx = 0;
    activeLang = "Python";
    renderSidebar();
    renderMain();
};

leetcodeWidget.onclick = newChatBtn.onclick;

searchInput.oninput = (e) => {
    searchQuery = e.target.value;
    renderSidebar();
};

document.getElementById('diffFilterBar').addEventListener('click', (e) => {
    const btn = e.target.closest('.diff-filter-btn');
    if (!btn) return;
    difficultyFilter = btn.dataset.diff;
    renderSidebar();
});

chatInput.oninput = (e) => {
    submitBtn.disabled = e.target.value.trim().length === 0 || isLoading;
};

chatInput.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        chatForm.dispatchEvent(new Event('submit'));
    }
};

chatForm.onsubmit = async (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text || isLoading) return;

    chatInput.value = "";
    submitBtn.disabled = true;
    isLoading = true;
    renderMain();

    try {
        const data = await apiAsk(text);
        activeChatId = data.id;
        history.unshift(data);
        activeApprIdx = data.result?.approaches ? data.result.approaches.length - 1 : 0;
        activeLang = "Python";
    } catch (err) {
        console.error("API Error:", err);
        if (err.message !== 'Unauthorized') {
            alert('Failed to connect to AI. Please check your console.');
        }
    } finally {
        isLoading = false;
        renderSidebar();
        renderMain();
    }
};

// =================== INIT ============================= //
(async () => {
    const authed = await checkAuth();
    if (authed) {
        await apiLoadHistory();
    }
})();
