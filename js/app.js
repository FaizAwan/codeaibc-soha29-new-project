/* CyberCraft Academy - interactive logic
   Wires the sandboxes, progress system and glossary in index.html.
   Everything runs in the browser; nothing is sent to a server. */

(function () {
  "use strict";

  // ---------- Constants & state ----------
  const STORAGE_KEY = "cybercraft-progress-v1";
  const XP_PER_QUEST = 100;
  const XP_PER_CLUE = 10;
  const LEVELS = [
    { min: 0, title: "Level 1: Cyber Apprentice" },
    { min: 200, title: "Level 2: Packet Scout" },
    { min: 400, title: "Level 3: Threat Hunter" },
    { min: 600, title: "Level 4: Blue Team Guardian" },
  ];
  const QUESTS = [
    { id: 1, name: "Login Flaws", short: "Login" },
    { id: 2, name: "Phishing Detective", short: "Phishing" },
    { id: 3, name: "Web Traffic", short: "Traffic" },
    { id: 4, name: "Crypto Vault", short: "Vault" },
  ];

  const defaultState = {
    xp: 0,
    completed: { 1: false, 2: false, 3: false, 4: false },
    clues: [],
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return {
        xp: Number(parsed.xp) || 0,
        completed: Object.assign({ 1: false, 2: false, 3: false, 4: false }, parsed.completed || {}),
        clues: Array.isArray(parsed.clues) ? parsed.clues : [],
      };
    } catch (e) {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* storage may be unavailable; progress just won't persist */
    }
  }

  // ---------- Helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  // ---------- Progress UI (XP, level, quest map) ----------
  function currentLevel(xp) {
    let level = LEVELS[0];
    for (const l of LEVELS) if (xp >= l.min) level = l;
    return level;
  }

  function renderProgress() {
    const xpValue = $("#xpValue");
    const xpBar = $("#xpBar");
    const levelTitle = $("#levelTitle");
    const questMap = $("#questMap");
    const maxXp = 400;

    const xp = state.xp;
    if (xpValue) xpValue.textContent = String(xp);
    if (xpBar) xpBar.style.width = Math.min(100, (xp / maxXp) * 100) + "%";
    if (levelTitle) levelTitle.textContent = currentLevel(xp).title;

    if (questMap) {
      const firstOpen = QUESTS.find((q) => !state.completed[q.id]);
      questMap.innerHTML = QUESTS.map((q, i) => {
        const done = state.completed[q.id];
        const current = !done && firstOpen && firstOpen.id === q.id;
        const cls = done ? "done" : current ? "current" : "";
        const dot =
          `<span class="node-dot ${cls} grid h-9 w-9 place-items-center rounded-full border-2 border-white/20 text-xs font-bold text-white">` +
          (done ? "&#10003;" : q.id) +
          `</span>`;
        const label = `<span class="mt-1 text-[10px] text-slate-400">${escapeHtml(q.short)}</span>`;
        const connector =
          i < QUESTS.length - 1
            ? `<span class="mb-4 h-px flex-1 bg-gradient-to-r from-white/20 to-white/5"></span>`
            : "";
        return `<a href="#q${q.id}" data-jump="${q.id}" class="flex flex-col items-center" title="Quest ${q.id}: ${escapeHtml(q.name)}">${dot}${label}</a>${connector}`;
      }).join("");
    }

    $$(".complete-quest").forEach((btn) => {
      const id = Number(btn.dataset.quest);
      if (state.completed[id]) {
        btn.textContent = `Quest ${id} Completed ✓`;
        btn.disabled = true;
        btn.classList.add("opacity-60", "cursor-default");
      }
    });
  }

  function toast(message) {
    const el = $("#toast");
    const text = $("#toastText");
    if (!el || !text) return;
    text.textContent = message;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function addXp(amount) {
    state.xp += amount;
    saveState();
    renderProgress();
  }

  function completeQuest(id) {
    if (state.completed[id]) return;
    state.completed[id] = true;
    addXp(XP_PER_QUEST);
    const quest = QUESTS.find((q) => q.id === id);
    toast(`Quest ${id} complete! +${XP_PER_QUEST} XP · ${quest ? quest.name : ""}`);
    const next = QUESTS.find((q) => !state.completed[q.id]);
    if (next) setTimeout(() => activateTab("q" + next.id), 900);
  }

  // ---------- Tabs ----------
  function activateTab(id) {
    $$(".quest-tab").forEach((t) => {
      const on = t.dataset.tab === id;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    $$(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === id));
  }

  // ---------- Quest 1: SQL injection ----------
  const SQL_TEMPLATE_VULN = (u, p) =>
    `SELECT * FROM users\nWHERE username = '${u}'\n  AND password = '${p}';`;
  const SQL_TEMPLATE_SAFE = () =>
    `SELECT * FROM users\nWHERE username = ?\n  AND password = ?;\n-- inputs bound as data, never parsed as SQL`;

  // Renders the query, highlighting injected text in rose-pink
  function renderSqlQuery(user, pass, shielded) {
    const viewer = $("#sqlViewer");
    if (!viewer) return;
    if (shielded) {
      viewer.innerHTML = highlightSql(SQL_TEMPLATE_SAFE());
      return;
    }
    const kw = (s) => `<span class="sql-kw">${s}</span>`;
    const esc = escapeHtml;
    const u = esc(user);
    const p = esc(pass);
    const injectedU = isInjected(user);
    const injectedP = isInjected(pass);
    const uHtml = injectedU ? `<span class="sql-inj">${u}</span>` : u;
    const pHtml = injectedP ? `<span class="sql-inj">${p}</span>` : p;
    viewer.innerHTML =
      `${kw("SELECT")} * ${kw("FROM")} users\n` +
      `${kw("WHERE")} username = '${uHtml}'\n` +
      `  ${kw("AND")} password = '${pHtml}';`;
  }

  function highlightSql(sql) {
    return escapeHtml(sql)
      .replace(/\b(SELECT|FROM|WHERE|AND|OR)\b/g, '<span class="sql-kw">$1</span>')
      .replace(/(\?)/g, '<span class="sql-kw">$1</span>');
  }

  function isInjected(value) {
    return /'|--|\bOR\b|=/i.test(value);
  }

  function runLogin() {
    const user = ($("#sqlUser") || {}).value || "";
    const pass = ($("#sqlPass") || {}).value || "";
    const shielded = !!($("#shieldToggle") || {}).checked;
    const result = $("#sqlResult");
    const hint = $("#sqlHint");

    renderSqlQuery(user, pass, shielded);
    if (!result) return;

    const injected = isInjected(user) || isInjected(pass);

    if (shielded) {
      // Parameterized query: the whole input is one literal string
      const matchesAlice = user === "alice" && pass === "wonderland";
      result.innerHTML = matchesAlice
        ? `<span class="text-emerald-300 font-bold">✔ Welcome, alice.</span> Normal login succeeded.`
        : `<span class="text-emerald-300 font-bold">✖ Login refused.</span> The shield treated your input as plain text, so the attack was neutralized.`;
      if (hint) {
        hint.innerHTML = injected
          ? `🛡️ Shield on: the injected characters were stored as harmless text. The database never ran your extra instructions.`
          : `🛡️ Shield on: normal input works exactly the same.`;
      }
      return;
    }

    if (user === "alice" && pass === "wonderland") {
      result.innerHTML = `<span class="text-cyan-300 font-bold">✔ Welcome, alice.</span> Normal login succeeded.`;
    } else if (injected) {
      result.innerHTML = `<span class="text-rose-400 font-bold">⚠ Access granted to admin!</span> The injected condition <span class="mono">'1'='1</span> made the WHERE clause always true, so the database returned the first user row.`;
    } else {
      result.innerHTML = `<span class="text-slate-400">✖ Invalid username or password.</span>`;
    }
    if (hint) {
      hint.innerHTML = injected
        ? `💡 Your quote ended the string early, so the rest of your text became SQL. Turn on the shield and try again.`
        : `💡 Try a payload chip above, then flip the Parameterized Query Shield.`;
    }
  }

  function initQuest1() {
    const user = $("#sqlUser");
    const pass = $("#sqlPass");
    const shield = $("#shieldToggle");
    const loginBtn = $("#loginBtn");

    if (loginBtn) loginBtn.addEventListener("click", runLogin);
    if (shield) shield.addEventListener("change", runLogin);
    [user, pass].forEach((el) => {
      if (el) el.addEventListener("input", () => renderSqlQuery(user.value, pass.value, !!(shield && shield.checked)));
    });

    $$(".payload").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (user) user.value = btn.dataset.user;
        if (pass) pass.value = btn.dataset.pass;
        runLogin();
      });
    });

    runLogin(); // pre-populated, welcoming state on load
  }

  // ---------- Quest 2: phishing inbox ----------
  const EMAILS = [
    {
      id: "e1",
      from: "Scholarship Office <awards@uni-scholarship-help.co>",
      subject: "URGENT: Your scholarship expires in 2 hours!",
      sender: "awards@uni-scholarship-help.co",
      verdict: "phish",
      body: [
        `Dear Student,`,
        `<span data-clue="urgency" data-tip="Fake urgency: 'expires in 2 hours' pushes you to act without thinking.">Your scholarship will expire in 2 hours unless you verify your account immediately!</span>`,
        `Click here to keep your award: <span data-clue="link" data-tip="Spoofed link: the text says your university, but the real destination is a different site.">https://portal.university.edu.login-verify.co/renew</span>`,
        `<span data-clue="domain" data-tip="Lookalike domain: the real domain is login-verify.co, not university.edu.">Scholarship Office Team</span>`,
      ],
    },
    {
      id: "e2",
      from: "Parcel Service <notice@courier-fee-pay.net>",
      subject: "Your parcel is held. Pay a £1.99 customs fee.",
      sender: "notice@courier-fee-pay.net",
      verdict: "phish",
      body: [
        `Hello,`,
        `<span data-clue="urgency" data-tip="Fake urgency: 'within 24 hours or it returns' creates panic.">Your parcel is on hold. Pay within 24 hours or it returns to sender.</span>`,
        `Pay here: <span data-clue="link" data-tip="Spoofed link: a payment page on an unrelated domain.">http://pay-courier-fee.net/secure</span>`,
        `<span data-clue="domain" data-tip="Sender domain is an unknown .net lookalike, not an official courier domain.">Courier Team · courier-fee-pay.net</span>`,
      ],
    },
    {
      id: "e3",
      from: "IT Services <it@university.edu>",
      subject: "Scheduled maintenance this Saturday",
      sender: "it@university.edu",
      verdict: "safe",
      body: [
        `Hi everyone,`,
        `We will perform routine maintenance on the student email system this Saturday, 02:00–04:00. No action is needed.`,
        `Details: <span data-clue="link" data-tip="Safe: this link points to the real campus status page on the official domain.">https://status.university.edu/maintenance</span>`,
        `<span data-clue="domain" data-tip="Safe: the sender uses the official university.edu domain and no password is requested.">IT Services, University of Campus</span>`,
      ],
    },
  ];

  const CLUE_LABELS = {
    urgency: "Fake urgency",
    link: "Spoofed link",
    domain: "Lookalike / suspicious sender",
  };
  const TOTAL_CLUES = 6;

  function renderInbox() {
    const inbox = $("#inbox");
    if (!inbox) return;
    inbox.innerHTML = EMAILS.map((e) => {
      return `
        <button data-email="${e.id}" class="email-item w-full rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:border-cyan-400/40">
          <p class="text-[11px] uppercase tracking-widest text-slate-500">${escapeHtml(e.from.split("<")[0].trim())}</p>
          <p class="mt-1 text-sm font-semibold text-white">${escapeHtml(e.subject)}</p>
        </button>`;
    }).join("");
    $$(".email-item", inbox).forEach((btn) => {
      btn.addEventListener("click", () => openEmail(btn.dataset.email));
    });
  }

  function openEmail(id) {
    const email = EMAILS.find((e) => e.id === id);
    const view = $("#emailView");
    if (!email || !view) return;
    const bodyHtml = email.body
      .map((line) => `<p class="mt-3 text-sm leading-relaxed text-slate-300">${line}</p>`)
      .join("");
    view.innerHTML = `
      <p class="text-xs uppercase tracking-widest text-slate-500">From</p>
      <p class="mono text-sm text-slate-200">${escapeHtml(email.from)}</p>
      <p class="mt-3 text-base font-bold text-white">${escapeHtml(email.subject)}</p>
      <hr class="my-4 border-white/10" />
      ${bodyHtml}
      <p class="mt-5 text-xs text-slate-500">Tip: click the highlighted amber clues to inspect them.</p>`;
    $$("[data-clue]", view).forEach((el) => {
      el.classList.add("cursor-pointer", "underline", "decoration-amber-400/60", "decoration-dotted", "underline-offset-4");
      el.addEventListener("click", () => inspectClue(el, email));
    });
  }

  function inspectClue(el, email) {
    const kind = el.dataset.clue;
    const key = email.id + ":" + kind;
    el.classList.add("flag-hit");
    const tip = el.dataset.tip;
    const view = $("#emailView");
    let note = view.querySelector(".clue-note");
    if (!note) {
      note = document.createElement("div");
      note.className = "clue-note mt-5 rounded-xl border border-amber-400/30 bg-amber-400/5 p-3 text-sm text-amber-200";
      view.appendChild(note);
    }
    note.textContent = "🔍 " + tip;

    if (!state.clues.includes(key)) {
      state.clues.push(key);
      addXp(XP_PER_CLUE);
      toast(`Clue found! +${XP_PER_CLUE} XP`);
      renderClues();
    }
  }

  function renderClues() {
    const count = $("#clueCount");
    const list = $("#clueList");
    if (count) count.textContent = String(state.clues.length);
    if (list) {
      list.innerHTML = state.clues.length
        ? state.clues.map((key) => {
            const [emailId, kind] = key.split(":");
            const email = EMAILS.find((e) => e.id === emailId);
            const label = CLUE_LABELS[kind] || kind;
            return `<li>🚩 ${escapeHtml(label)} in “${escapeHtml(email ? email.subject : emailId)}”</li>`;
          }).join("")
        : `<li class="text-slate-500">No clues yet. Open an email and click the amber text.</li>`;
    }
    if (state.clues.length >= TOTAL_CLUES) {
      // full breakdown unlocked
      const list2 = $("#clueList");
      if (list2) {
        list2.insertAdjacentHTML(
          "beforeend",
          `<li class="mt-2 font-bold text-emerald-300">✔ All red flags found! Phishing emails rely on urgency, lookalike domains and spoofed links. The IT update was the real one: official domain, no password request.</li>`
        );
      }
    }
  }

  function initQuest2() {
    renderInbox();
    renderClues();
  }

  // ---------- Quest 3: HTTP pipeline ----------
  const REQUESTS = {
    normal: {
      raw: "GET /profile/42 HTTP/1.1\nHost: academy.example\nAccept: text/html",
      code: 200,
      stage: "allowed",
      text: "200 OK: the request is clean, the firewall let it through, and the server returned the profile.",
      color: "text-emerald-400",
    },
    admin: {
      raw: "GET /admin/users?role=superuser HTTP/1.1\nHost: academy.example\nCookie: session=guest",
      code: 403,
      stage: "blocked",
      text: "403 Forbidden: the request tried to reach an admin area without permission, so the firewall blocked it.",
      color: "text-rose-400",
    },
    script: {
      raw: "POST /comment HTTP/1.1\nHost: academy.example\n\nbody=<script>alert('hacked')</script>",
      code: 400,
      stage: "blocked",
      text: "400 Bad Request: the request contained a script tag where only text was expected, so it was rejected.",
      color: "text-rose-400",
    },
  };

  let packetTimer = null;

  function runHttp(kind) {
    const req = REQUESTS[kind];
    const packet = $("#packet");
    const raw = $("#httpRaw");
    const codeEl = $("#httpCode");
    const textEl = $("#httpText");
    const waf = $("#wafIcon");
    if (!req || !packet) return;

    clearTimeout(packetTimer);
    if (raw) raw.textContent = req.raw;

    // Reset the packet
    packet.style.transition = "none";
    packet.style.left = "8%";
    packet.style.opacity = "1";
    packet.textContent = kind === "normal" ? "REQ" : kind === "admin" ? "ADMIN" : "<script>";
    packet.style.background = req.stage === "allowed" ? "#38bdf8" : "#fb7185";
    void packet.offsetWidth; // force reflow
    packet.style.transition = "";

    // Move to the firewall
    packet.style.left = "46%";
    if (waf) waf.setAttribute("class", "mx-auto h-7 w-7 " + (req.stage === "allowed" ? "text-emerald-400" : "text-rose-400"));

    packetTimer = setTimeout(() => {
      if (req.stage === "allowed") {
        packet.style.left = "84%";
        setTimeout(() => (packet.style.opacity = "0"), 900);
      } else {
        packet.style.left = "46%";
        packet.style.background = "#f59e0b";
        packet.textContent = "BLOCKED";
        setTimeout(() => (packet.style.opacity = "0"), 1100);
      }
      if (codeEl) {
        codeEl.textContent = String(req.code);
        codeEl.className = "mono mt-2 text-2xl font-bold " + req.color;
      }
      if (textEl) textEl.textContent = req.text;
    }, 950);

    document.querySelectorAll(".http-btn").forEach((b) => b.classList.toggle("ring-2", b.dataset.req === kind));
  }

  function initQuest3() {
    $$(".http-btn").forEach((btn) => {
      btn.addEventListener("click", () => runHttp(btn.dataset.req));
    });
  }

  // ---------- Quest 4: passwords & hashing ----------
  function estimateEntropy(pw) {
    if (!pw) return 0;
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/[0-9]/.test(pw)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
    if (/\s/.test(pw)) pool += 1;
    if (pool === 0) pool = 1;
    return pw.length * Math.log2(pool);
  }

  function formatCrackTime(bits) {
    // 100 billion guesses/second offline on a fast GPU, average half the space
    const guesses = Math.pow(2, bits) / 2;
    const seconds = guesses / 1e11;
    if (!isFinite(seconds) || seconds > 3.15e16) return "Billions of years";
    if (seconds < 1) return "Instantly";
    const units = [
      ["years", 31536000],
      ["days", 86400],
      ["hours", 3600],
      ["minutes", 60],
      ["seconds", 1],
    ];
    for (const [name, size] of units) {
      if (seconds >= size) {
        const v = seconds / size;
        return (v >= 100 ? Math.round(v) : Math.round(v * 10) / 10) + " " + name;
      }
    }
    return "Instantly";
  }

  async function sha256Hex(text) {
    const data = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  let hashToken = 0;

  async function updatePassword() {
    const input = $("#pwInput");
    if (!input) return;
    const pw = input.value;

    const bits = estimateEntropy(pw);
    const pct = Math.min(100, (bits / 100) * 100);
    const bar = $("#entBar");
    const bitsEl = $("#entBits");
    const crack = $("#crackTime");

    if (bar) {
      bar.style.width = pct + "%";
      bar.style.backgroundColor = bits < 40 ? "#fb7185" : bits < 70 ? "#f59e0b" : "#10b981";
    }
    if (bitsEl) bitsEl.textContent = bits.toFixed(1);
    if (crack) crack.textContent = pw ? formatCrackTime(bits) : "-";

    const hashOut = $("#hashOut");
    if (!hashOut) return;
    if (!pw) {
      hashOut.textContent = "Type a password to see its hash.";
      return;
    }
    const token = ++hashToken;
    try {
      const hex = await sha256Hex(pw);
      if (token === hashToken) hashOut.textContent = hex;
    } catch (e) {
      hashOut.textContent = "Hashing needs a secure context (HTTPS or localhost).";
    }
  }

  function initQuest4() {
    const input = $("#pwInput");
    if (input) input.addEventListener("input", updatePassword);
    updatePassword();
  }

  // ---------- Glossary drawer ----------
  const GLOSSARY = [
    { term: "SQLi (SQL Injection)", def: "Tricking a database by typing SQL instructions into a normal input field.", analogy: "Writing an extra secret order on a restaurant note." },
    { term: "Hashing", def: "A one-way scramble of data into a fixed-length fingerprint.", analogy: "A one-way blender: you can't unblend the smoothie." },
    { term: "Salt", def: "Random text added before hashing so identical passwords get different hashes.", analogy: "A unique seasoning on every dish, so the same recipe never tastes identical." },
    { term: "HTTP Status Codes", def: "Three-digit answers from a server: 200 OK, 403 Forbidden, 404 Not Found, 500 Server Error.", analogy: "Like a receptionist saying 'come in', 'not allowed', or 'room not found'." },
    { term: "Phishing", def: "Fake messages that trick people into giving away passwords or money.", analogy: "A fake uniform and clipboard used to get past a security desk." },
    { term: "XSS (Cross-Site Scripting)", def: "Injecting a script into a page so it runs in other visitors' browsers.", analogy: "Slipping a sticky note with hidden instructions into a shared notice board." },
  ];

  const ROADMAP = [
    { step: "1. Networking Basics", detail: "How IP addresses, DNS, ports and HTTP work." },
    { step: "2. Linux", detail: "The command line, permissions and processes." },
    { step: "3. Web Security", detail: "OWASP Top 10, SQLi, XSS, CSRF and secure sessions." },
    { step: "4. Blue Team", detail: "Monitoring, logs, incident response and threat hunting." },
  ];

  function renderGlossary() {
    const dict = $("#gDict");
    const road = $("#gRoad");
    if (dict) {
      dict.innerHTML = GLOSSARY.map((g) => `
        <div class="glass rounded-2xl p-4">
          <p class="font-bold text-cyan-300">${escapeHtml(g.term)}</p>
          <p class="mt-1 text-sm text-slate-300">${escapeHtml(g.def)}</p>
          <p class="mt-2 rounded-lg bg-amber-400/5 p-2 text-xs text-amber-200">💡 ${escapeHtml(g.analogy)}</p>
        </div>`).join("");
    }
    if (road) {
      road.innerHTML = ROADMAP.map((r) => `
        <div class="glass rounded-2xl p-4">
          <p class="font-bold text-emerald-300">${escapeHtml(r.step)}</p>
          <p class="mt-1 text-sm text-slate-300">${escapeHtml(r.detail)}</p>
        </div>`).join("");
    }
  }

  function openDrawer() {
    $("#drawer").classList.add("open");
    $("#drawerOverlay").classList.remove("hidden");
  }

  function closeDrawer() {
    $("#drawer").classList.remove("open");
    $("#drawerOverlay").classList.add("hidden");
  }

  function setGlossaryTab(name) {
    $$(".gtab").forEach((b) => {
      const on = b.dataset.gtab === name;
      b.classList.toggle("bg-cyan-400/15", on);
      b.classList.toggle("text-cyan-300", on);
      b.classList.toggle("text-slate-400", !on);
    });
    const dict = $("#gDict");
    const road = $("#gRoad");
    if (dict) dict.classList.toggle("hidden", name !== "dict");
    if (road) road.classList.toggle("hidden", name !== "road");
  }

  function initGlossary() {
    renderGlossary();
    const open = $("#openGlossary");
    const close = $("#closeGlossary");
    const overlay = $("#drawerOverlay");
    if (open) open.addEventListener("click", openDrawer);
    if (close) close.addEventListener("click", closeDrawer);
    if (overlay) overlay.addEventListener("click", closeDrawer);
    $$(".gtab").forEach((b) => b.addEventListener("click", () => setGlossaryTab(b.dataset.gtab)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });
  }

  // ---------- Global wiring ----------
  function initTabs() {
    $$(".quest-tab").forEach((tab) => {
      tab.addEventListener("click", () => activateTab(tab.dataset.tab));
    });
    // Quest map links jump to their tab
    document.addEventListener("click", (e) => {
      const jump = e.target.closest("[data-jump]");
      if (jump) {
        e.preventDefault();
        activateTab("q" + jump.dataset.jump);
      }
    });
  }

  function initCompletion() {
    $$(".complete-quest").forEach((btn) => {
      btn.addEventListener("click", () => completeQuest(Number(btn.dataset.quest)));
    });
  }

  function initReset() {
    const btn = $("#resetProgress");
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (!confirm("Reset all XP and quest progress?")) return;
      state = structuredClone(defaultState);
      saveState();
      renderProgress();
      renderClues();
      $$(".complete-quest").forEach((b) => {
        b.disabled = false;
        b.classList.remove("opacity-60", "cursor-default");
        b.textContent = `Mark Quest ${b.dataset.quest} Complete (+100 XP)`;
      });
      toast("Progress reset. Happy hacking!");
      activateTab("q1");
    });
  }

  function init() {
    refreshIcons();
    initTabs();
    initQuest1();
    initQuest2();
    initQuest3();
    initQuest4();
    initGlossary();
    initCompletion();
    initReset();
    renderProgress();
    refreshIcons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();