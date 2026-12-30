const HIORI_PROFILE = {
    rank: "EGO 24 // EXCLUSIVE SHRINE",
    name: "Yo Hiori",
    role: "MIDFIELDER / WINGBACK",
    tier: "Cold Reflex Playmaker",
    weapon: "One-Touch Reflex Pass · Metavision · Tempo Control",
    quote: "I only move for players who can keep up with the pass I see.",
    bio: "Every frame here belongs to Yo Hiori. Quiet on the surface and razor-sharp in transition, he reads the pitch like falling snow and threads passes through impossible gaps.",
    stats: { passing: 98, vision: 94, composure: 96 }
};

const HIORI_MODULES = {
    weapons: [
        {
            tag: "WEAPON 01",
            label: "PASS",
            title: "Cold Reflex Pass",
            sub: "Zero-Hesitation Release",
            body: "Redirects pressure in a single touch before defenders can reset their lines."
        },
        {
            tag: "WEAPON 02",
            label: "VISION",
            title: "Metavision Scan",
            sub: "360° Pitch Mapping",
            body: "Tracks late runs and blind-spot pockets across the final third."
        },
        {
            tag: "WEAPON 03",
            label: "TEMPO",
            title: "Frost Switch",
            sub: "Weak-Side Relief",
            body: "Flips the attack from crowded lanes to open space with surgical weight."
        },
        {
            tag: "WEAPON 04",
            label: "LINK",
            title: "Ego Sync",
            sub: "Striker Calibration",
            body: "Adapts ball speed to match the exact timing of the finisher."
        }
    ],
    flow: [
        {
            tag: "FLOW 01",
            label: "ICE MODE",
            title: "Snow Crystal Field",
            sub: "Calm Overdrive",
            body: "Lowers heart rate under heavy pressing so every angle stays clear."
        },
        {
            tag: "FLOW 02",
            label: "REFLEX MODE",
            title: "Split-Second Thread",
            sub: "Needle Lanes",
            body: "Finds the one-frame opening between center-backs."
        }
    ],
    mentality: [
        {
            tag: "EGO 01",
            label: "DETACHMENT",
            title: "Unbothered by Noise",
            sub: "Kyoto Composure",
            body: "Never chases cheap hype—waits for football that actually excites him."
        },
        {
            tag: "EGO 02",
            label: "STANDARDS",
            title: "Demand the Run",
            sub: "Mutual Ego",
            body: "Rewards strikers who think one step ahead of the ball."
        }
    ],
    quotes: [
        {
            tag: "LOG 01",
            label: "YO HIORI",
            title: "On Reflex",
            sub: "Unlock Line",
            body: "\"Cold reflex, one-touch pass—if you're ready, I'm already there.\""
        },
        {
            tag: "LOG 02",
            label: "YO HIORI",
            title: "On Tempo",
            sub: "Final Verdict",
            body: "\"Noisy crowds don't win matches. Clean decisions do.\""
        }
    ]
};

const TERMINAL_RESPONSES = [
    {
        keys: ["reflex", "cold", "ice", "snow"],
        status: "LOCKED // COLD REFLEX",
        reply: "Cold reflex, one-touch pass. Stay calm and watch the lane open.",
        section: "flow",
        flow: "ice"
    },
    {
        keys: ["pass", "assist", "thread", "touch"],
        status: "LOCKED // ONE-TOUCH PASS",
        reply: "You don't need extra touches when the angle is already solved.",
        section: "weapons",
        flow: "reflex"
    },
    {
        keys: ["vision", "meta", "scan"],
        status: "LOCKED // METAVISION",
        reply: "I scan the backline before the first-time ball even leaves my boot.",
        section: "weapons",
        flow: "tempo"
    },
    {
        keys: ["kyoto", "calm", "ego", "24"],
        status: "LOCKED // COMPOSURE",
        reply: "Number 24 doesn't panic—he dictates the rhythm.",
        section: "mentality",
        flow: "tempo"
    }
];

// Snow Crystal -> Shatter -> "COLD REFLEX // ONE TOUCH PASS" Unlock Sequence
const overlayEl = document.getElementById("hiori-unlock-overlay");
const frostStageEl = document.getElementById("frost-stage");
const reflexLineEl = document.getElementById("reflex-line");
const reflexSubEl = document.getElementById("reflex-sub");
const burstCanvasEl = document.getElementById("frost-burst-canvas");
const burstCtx = burstCanvasEl ? burstCanvasEl.getContext("2d") : null;
const shellEl = document.getElementById("terminal-shell");
const replayUnlockBtnEl = document.getElementById("replay-unlock-btn");

let unlockTimers = [];
let burstRafId = null;
let burstShards = [];

function clearUnlockTimers() {
    unlockTimers.forEach((id) => clearTimeout(id));
    unlockTimers = [];
    if (burstRafId) {
        cancelAnimationFrame(burstRafId);
        burstRafId = null;
    }
    burstShards = [];
    if (burstCtx && burstCanvasEl) {
        burstCtx.clearRect(0, 0, burstCanvasEl.width, burstCanvasEl.height);
    }
}

function resizeBurstCanvas() {
    if (!burstCanvasEl || !burstCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    burstCanvasEl.width = Math.floor(window.innerWidth * dpr);
    burstCanvasEl.height = Math.floor(window.innerHeight * dpr);
    burstCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function spawnFrostBurst() {
    resizeBurstCanvas();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const colors = ["#ffffff", "#bae6fd", "#7dd3fc", "#38bdf8"];

    burstShards = Array.from({ length: 44 }, (_, i) => {
        const angle = (i / 44) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const speed = 3.5 + Math.random() * 10.5;
        return {
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 5 + Math.random() * 8,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.22,
            alpha: 1,
            color: colors[i % colors.length]
        };
    });

    const stepBurst = () => {
        if (!burstCtx || !burstCanvasEl) return;
        burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        let alive = 0;

        for (const s of burstShards) {
            if (s.alpha <= 0.02) continue;
            alive++;
            s.x += s.vx;
            s.y += s.vy;
            s.vx *= 0.95;
            s.vy *= 0.95;
            s.rot += s.vRot;
            s.alpha *= 0.94;

            burstCtx.save();
            burstCtx.globalAlpha = s.alpha;
            burstCtx.translate(s.x, s.y);
            burstCtx.rotate(s.rot);
            burstCtx.fillStyle = s.color;
            burstCtx.beginPath();
            burstCtx.moveTo(0, -s.size);
            burstCtx.lineTo(s.size * 0.7, 0);
            burstCtx.lineTo(0, s.size);
            burstCtx.lineTo(-s.size * 0.7, 0);
            burstCtx.closePath();
            burstCtx.fill();
            burstCtx.restore();
        }

        if (alive > 0) {
            burstRafId = requestAnimationFrame(stepBurst);
        }
    };

    burstRafId = requestAnimationFrame(stepBurst);
}

function runHioriUnlockSequence() {
    clearUnlockTimers();

    if (overlayEl) {
        overlayEl.classList.remove("fade-out");
        overlayEl.style.display = "grid";
    }
    if (frostStageEl) frostStageEl.classList.remove("shattered");
    if (reflexLineEl) reflexLineEl.textContent = "COLD REFLEX // ONE TOUCH PASS";
    if (reflexSubEl) reflexSubEl.textContent = "SNOW CRYSTAL LOCKING...";
    if (shellEl) shellEl.classList.remove("revealed");

    unlockTimers.push(
        setTimeout(() => {
            if (frostStageEl) frostStageEl.classList.add("shattered");
            if (reflexLineEl) reflexLineEl.textContent = "COLD REFLEX // ONE TOUCH PASS";
            if (reflexSubEl) reflexSubEl.textContent = "CRYSTAL SHATTERED // SHRINE UNLOCKED";
            spawnFrostBurst();
        }, 920),
        setTimeout(() => {
            if (overlayEl) overlayEl.classList.add("fade-out");
            if (shellEl) shellEl.classList.add("revealed");
        }, 1820),
        setTimeout(() => {
            if (overlayEl && overlayEl.classList.contains("fade-out")) {
                overlayEl.style.display = "none";
            }
        }, 2440)
    );
}

// Spotlight + Forward Letter Reveal
const spotlightEl = document.getElementById("spotlight-card");
const cardsEl = document.getElementById("hiori-cards");
const searchInputEl = document.getElementById("ego-search");
const clearBtnEl = document.getElementById("ego-clear");
const replayBtnEl = document.getElementById("replay-anim-btn");
const overrideTextEl = document.getElementById("hiori-override-text");
const tabChips = Array.from(document.querySelectorAll("#hiori-tabs .chip"));

const terminalFormEl = document.getElementById("hiori-terminal-form");
const terminalInputEl = document.getElementById("hiori-terminal-input");
const terminalReplyEl = document.getElementById("hiori-terminal-reply");
const terminalStatusEl = document.getElementById("hiori-terminal-status");
const quickPromptBtns = Array.from(document.querySelectorAll("#hiori-quick-prompts .chip"));

let activeSection = "weapons";
let revealInterval = null;

function renderSpotlight() {
    if (!spotlightEl) return;
    spotlightEl.innerHTML = `
        <div class="spotlight-rank">${HIORI_PROFILE.rank} · ${HIORI_PROFILE.tier}</div>
        <h2 class="spotlight-name">${HIORI_PROFILE.name}</h2>
        <div class="spotlight-tags">
            <span class="tag-chip">${HIORI_PROFILE.role}</span>
            <span class="tag-chip">${HIORI_PROFILE.weapon}</span>
        </div>
        <blockquote class="spotlight-quote">"${HIORI_PROFILE.quote}"</blockquote>
        <p class="hiori-animated-copy" id="hiori-letter-stage"></p>
        <div class="meter-grid">
            <div class="meter-box">
                <div class="meter-label"><span>PASSING</span><span>${HIORI_PROFILE.stats.passing}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${HIORI_PROFILE.stats.passing}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>VISION</span><span>${HIORI_PROFILE.stats.vision}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${HIORI_PROFILE.stats.vision}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>COMPOSURE</span><span>${HIORI_PROFILE.stats.composure}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${HIORI_PROFILE.stats.composure}%"></div></div>
            </div>
        </div>
    `;
    animateHioriBio();
}

function animateHioriBio() {
    const stage = document.getElementById("hiori-letter-stage");
    if (!stage) return;
    if (revealInterval) clearInterval(revealInterval);

    stage.innerHTML = "";
    const spans = [];
    for (const ch of HIORI_PROFILE.bio) {
        if (ch === " ") {
            stage.appendChild(document.createTextNode(" "));
            continue;
        }
        const span = document.createElement("span");
        span.className = "hiori-char";
        span.textContent = ch;
        stage.appendChild(span);
        spans.push(span);
    }

    let i = 0;
    revealInterval = setInterval(() => {
        if (i >= spans.length) {
            clearInterval(revealInterval);
            revealInterval = null;
            return;
        }
        spans[i].classList.add("lit");
        i++;
    }, 18);
}

function setActiveTab(section, flow) {
    activeSection = section || "weapons";
    document.body.setAttribute("data-flow", flow || "reflex");
    tabChips.forEach((c) => c.classList.toggle("active", c.dataset.section === activeSection));
}

function renderCards(query = "") {
    if (!cardsEl) return;
    const q = query.trim().toLowerCase();
    const all = Object.values(HIORI_MODULES).flat();
    const base = HIORI_MODULES[activeSection] || HIORI_MODULES.weapons;

    const list = q
        ? all.filter(
              (m) =>
                  "yo hiori".includes(q) ||
                  m.title.toLowerCase().includes(q) ||
                  m.sub.toLowerCase().includes(q) ||
                  m.body.toLowerCase().includes(q) ||
                  m.tag.toLowerCase().includes(q)
          )
        : base;

    const finalList = list.length ? list : base;
    cardsEl.innerHTML = finalList
        .map(
            (m, idx) => `
        <article class="ego-card" style="animation-delay:${idx * 65}ms">
            <div class="ego-head">
                <span>${m.tag}</span>
                <span>${m.label}</span>
            </div>
            <h3 class="ego-name">${m.title}</h3>
            <div class="ego-weapon">${m.sub}</div>
            <p class="ego-desc">${m.body}</p>
        </article>
    `
        )
        .join("");

    if (overrideTextEl) {
        overrideTextEl.textContent = q
            ? `EGO LOCK // "${query.trim()}" -> YO HIORI ONLY`
            : `EGO LOCK // YO HIORI (${activeSection.toUpperCase()})`;
    }
}

function runTerminalQuery(rawQuery) {
    const q = (rawQuery || "").trim().toLowerCase();
    if (!q) return;

    const matched = TERMINAL_RESPONSES.find((entry) =>
        entry.keys.some((k) => q.includes(k))
    );

    if (matched) {
        setActiveTab(matched.section, matched.flow);
        if (terminalStatusEl) terminalStatusEl.textContent = matched.status;
        if (terminalReplyEl) terminalReplyEl.textContent = matched.reply;
    } else {
        setActiveTab("weapons", "reflex");
        if (terminalStatusEl) terminalStatusEl.textContent = "LOCKED // YO HIORI";
        if (terminalReplyEl) {
            terminalReplyEl.textContent = `Cold reflex—"${rawQuery.trim()}" is already on the radar.`;
        }
    }

    if (searchInputEl) searchInputEl.value = rawQuery.trim();
    renderCards(rawQuery.trim());
}

tabChips.forEach((chip) => {
    chip.addEventListener("click", () => {
        setActiveTab(chip.dataset.section || "weapons", chip.dataset.flow || "reflex");
        if (searchInputEl) searchInputEl.value = "";
        renderCards("");
    });
});

terminalFormEl?.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = terminalInputEl?.value || "";
    if (!val.trim()) return;
    runTerminalQuery(val);
    if (terminalInputEl) terminalInputEl.value = "";
});

quickPromptBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        runTerminalQuery(btn.dataset.q || "reflex");
    });
});

searchInputEl?.addEventListener("input", (e) => renderCards(e.target.value || ""));
replayBtnEl?.addEventListener("click", animateHioriBio);
replayUnlockBtnEl?.addEventListener("click", runHioriUnlockSequence);
clearBtnEl?.addEventListener("click", () => {
    if (searchInputEl) searchInputEl.value = "";
    setActiveTab("weapons", "reflex");
    if (terminalStatusEl) terminalStatusEl.textContent = "COLD REFLEX READY";
    if (terminalReplyEl) {
        terminalReplyEl.textContent = "Keep your head up. If you've got the vision to match my tempo, I'll thread it right to your foot.";
    }
    renderCards("");
});

// Hiori Frost Flow Canvas
const canvas = document.getElementById("hiori-flow-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const glyphs = ["❄", "✦", "24", "◈"];
let particles = [];

function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function initParticles() {
    const count = window.innerWidth < 700 ? 18 : 30;
    particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 1.1,
        vy: 1.1 + Math.random() * 2.1,
        size: 13 + Math.random() * 14,
        alpha: 0.25 + Math.random() * 0.5,
        glyph: glyphs[i % glyphs.length]
    }));
}

function drawFlow() {
    if (!ctx || !canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > h + 30) {
            p.y = -26;
            p.x = Math.random() * w;
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = "#7dd3fc";
        ctx.font = `800 ${Math.round(p.size)}px "Chakra Petch", sans-serif`;
        ctx.fillText(p.glyph, p.x, p.y);
    }
    ctx.restore();

    requestAnimationFrame(drawFlow);
}

const params = new URLSearchParams(window.location.search);
const initialQuery = params.get("q") || "";

renderSpotlight();
if (initialQuery) {
    runTerminalQuery(initialQuery);
} else {
    renderCards("");
}
resizeCanvas();
initParticles();
runHioriUnlockSequence();

window.addEventListener("resize", () => {
    resizeCanvas();
    resizeBurstCanvas();
    initParticles();
});
requestAnimationFrame(drawFlow);