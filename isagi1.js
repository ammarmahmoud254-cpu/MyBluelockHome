const ISAGI_PROFILE = {
    rank: "EGO 01 // EXCLUSIVE SHRINE",
    name: "Yoichi Isagi",
    role: "STRIKER",
    tier: "Blue Lock Ace",
    weapon: "Metavision · Two-Gun Volley · Egocentrism",
    quote: "I fooled you, genius. Every piece on the pitch was already in my head.",
    bio: "Every frame here belongs to Yoichi Isagi. Spatial awareness turns chaotic presses into open lanes, two-footed volleys hijack the final shot, and his adaptability rewrites the match in real time.",
    stats: { vision: 99, technique: 91, ego: 99 }
};

const ISAGI_MODULES = {
    weapons: [
        {
            tag: "WEAPON 01",
            label: "VISION",
            title: "Metavision",
            sub: "360° Field Reconstruction",
            body: "Tracks gazes, pressing angles, and off-ball runs simultaneously so Isagi arrives where the defense isn't."
        },
        {
            tag: "WEAPON 02",
            label: "FINISH",
            title: "Two-Gun Volley",
            sub: "Ambidextrous Direct Strike",
            body: "Eliminates first-touch hesitation by firing cleanly off either foot from unpredictable angles."
        },
        {
            tag: "WEAPON 03",
            label: "READ",
            title: "Egocentrism",
            sub: "Rival Motivation Mapping",
            body: "Predicts what selfish stars will do next under pressure—and steals the rebound or lane."
        },
        {
            tag: "WEAPON 04",
            label: "EVOLUTION",
            title: "Puzzle Devouring",
            sub: "Live Formula Rewrite",
            body: "Breaks down a rival's winning play mid-match and absorbs it into his own goal route."
        }
    ],
    flow: [
        {
            tag: "FLOW 01",
            label: "METAVISION MODE",
            title: "Electric Blue Grid",
            sub: "Vectorized Lanes",
            body: "Intersecting spatial lines and puzzle fragments showing every live pass option."
        },
        {
            tag: "FLOW 02",
            label: "DEVOUR MODE",
            title: "Final-Third Lock",
            sub: "Zero-Margin Timing",
            body: "Compresses the penalty box until only one direct shot remains."
        }
    ],
    mentality: [
        {
            tag: "EGO 01",
            label: "ADAPTABILITY",
            title: "0 → 1 From Nothing",
            sub: "Relentless Rebuilds",
            body: "Even when outmatched physically, Isagi rebuilds his logic every single possession."
        },
        {
            tag: "EGO 02",
            label: "HUNGER",
            title: "Refusal to Be an Assist",
            sub: "Striker's Verdict",
            body: "Uses teammates' setups as stepping stones—never settling for second billing."
        }
    ],
    quotes: [
        {
            tag: "LOG 01",
            label: "YOICHI ISAGI",
            title: "On the Trap",
            sub: "Mind Game",
            body: "\"I fooled you, genius. You saw the ball—I saw the goal.\""
        },
        {
            tag: "LOG 02",
            label: "YOICHI ISAGI",
            title: "On Devouring",
            sub: "Final Verdict",
            body: "\"If the pieces don't fit your plan, I'll take the whole board.\""
        }
    ]
};

const TERMINAL_RESPONSES = [
    {
        keys: ["genius", "fool", "fooled", "trap"],
        status: "LOCKED // I FOOLED YOU GENIUS",
        reply: "I fooled you, genius. You were watching the star—I already claimed the box.",
        section: "quotes",
        flow: "devour"
    },
    {
        keys: ["metavision", "vision", "eyes", "mv"],
        status: "LOCKED // METAVISION",
        reply: "Scan, align, pivot. Once the whole board is mapped, the shot is already decided.",
        section: "weapons",
        flow: "metavision"
    },
    {
        keys: ["volley", "two-gun", "two gun", "shot", "finish"],
        status: "LOCKED // TWO-GUN VOLLEY",
        reply: "Left or right—direct contact before the keeper even sets their stance.",
        section: "weapons",
        flow: "grid"
    },
    {
        keys: ["egocentrism", "puzzle", "ego", "devour"],
        status: "LOCKED // EGOCENTRISM",
        reply: "Every rival's ego is a puzzle piece. I assemble it and strike last.",
        section: "mentality",
        flow: "devour"
    }
];

// Puzzle Assemble -> Explode -> "I FOOLED YOU GENIUS" Unlock Sequence
const overlayEl = document.getElementById("isagi-unlock-overlay");
const puzzleStageEl = document.getElementById("puzzle-stage");
const puzzleLineEl = document.getElementById("puzzle-line");
const puzzleSubEl = document.getElementById("puzzle-sub");
const burstCanvasEl = document.getElementById("puzzle-burst-canvas");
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

function spawnPuzzleExplosion() {
    resizeBurstCanvas();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    burstShards = Array.from({ length: 44 }, (_, i) => {
        const angle = (i / 44) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const speed = 4 + Math.random() * 11;
        return {
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 8 + Math.random() * 11,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.28,
            alpha: 1,
            color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#38bdf8" : "#7dd3fc"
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
            const half = s.size / 2;
            burstCtx.moveTo(-half, -half);
            burstCtx.lineTo(0, -half);
            burstCtx.arc(half * 0.25, -half, half * 0.35, Math.PI, 0, false);
            burstCtx.lineTo(half, -half);
            burstCtx.lineTo(half, half);
            burstCtx.lineTo(-half, half);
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

function buildPuzzlePieces() {
    // Interlocking SVG jigsaw pieces are rendered directly in isagi1.html
}

function runPuzzleUnlockSequence() {
    clearUnlockTimers();
    buildPuzzlePieces();

    if (overlayEl) {
        overlayEl.classList.remove("fade-out");
        overlayEl.style.display = "grid";
    }
    if (puzzleStageEl) puzzleStageEl.classList.remove("assembled", "exploded");
    if (puzzleLineEl) puzzleLineEl.textContent = "ASSEMBLING PIECES...";
    if (puzzleSubEl) puzzleSubEl.textContent = "METAVISION // 0 → 1";
    if (shellEl) shellEl.classList.remove("revealed");

    unlockTimers.push(
        setTimeout(() => {
            if (puzzleStageEl) puzzleStageEl.classList.add("assembled");
            if (puzzleSubEl) puzzleSubEl.textContent = "PIECES LOCKED IN PLACE";
        }, 120),
        setTimeout(() => {
            if (puzzleStageEl) puzzleStageEl.classList.add("exploded");
            if (puzzleLineEl) puzzleLineEl.textContent = "I FOOLED YOU GENIUS";
            if (puzzleSubEl) puzzleSubEl.textContent = "PUZZLE SHATTERED // EGO UNLOCKED";
            spawnPuzzleExplosion();
        }, 980),
        setTimeout(() => {
            if (overlayEl) overlayEl.classList.add("fade-out");
            if (shellEl) shellEl.classList.add("revealed");
        }, 1780),
        setTimeout(() => {
            if (overlayEl && overlayEl.classList.contains("fade-out")) {
                overlayEl.style.display = "none";
            }
        }, 2400)
    );
}

// Spotlight + Forward Letter Reveal
const spotlightEl = document.getElementById("spotlight-card");
const cardsEl = document.getElementById("isagi-cards");
const searchInputEl = document.getElementById("ego-search");
const clearBtnEl = document.getElementById("ego-clear");
const replayBtnEl = document.getElementById("replay-anim-btn");
const overrideTextEl = document.getElementById("isagi-override-text");
const tabChips = Array.from(document.querySelectorAll("#isagi-tabs .chip"));

const terminalFormEl = document.getElementById("isagi-terminal-form");
const terminalInputEl = document.getElementById("isagi-terminal-input");
const terminalReplyEl = document.getElementById("isagi-terminal-reply");
const terminalStatusEl = document.getElementById("isagi-terminal-status");
const quickPromptBtns = Array.from(document.querySelectorAll("#isagi-quick-prompts .chip"));

let activeSection = "weapons";
let revealInterval = null;

function renderSpotlight() {
    if (!spotlightEl) return;
    spotlightEl.innerHTML = `
        <div class="spotlight-rank">${ISAGI_PROFILE.rank} · ${ISAGI_PROFILE.tier}</div>
        <h2 class="spotlight-name">${ISAGI_PROFILE.name}</h2>
        <div class="spotlight-tags">
            <span class="tag-chip">${ISAGI_PROFILE.role}</span>
            <span class="tag-chip">${ISAGI_PROFILE.weapon}</span>
        </div>
        <blockquote class="spotlight-quote">"${ISAGI_PROFILE.quote}"</blockquote>
        <p class="isagi-animated-copy" id="isagi-letter-stage"></p>
        <div class="meter-grid">
            <div class="meter-box">
                <div class="meter-label"><span>VISION</span><span>${ISAGI_PROFILE.stats.vision}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${ISAGI_PROFILE.stats.vision}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>TECHNIQUE</span><span>${ISAGI_PROFILE.stats.technique}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${ISAGI_PROFILE.stats.technique}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>EGO</span><span>${ISAGI_PROFILE.stats.ego}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${ISAGI_PROFILE.stats.ego}%"></div></div>
            </div>
        </div>
    `;
    animateIsagiBio();
}

function animateIsagiBio() {
    const stage = document.getElementById("isagi-letter-stage");
    if (!stage) return;
    if (revealInterval) clearInterval(revealInterval);

    stage.innerHTML = "";
    const spans = [];
    for (const ch of ISAGI_PROFILE.bio) {
        if (ch === " ") {
            stage.appendChild(document.createTextNode(" "));
            continue;
        }
        const span = document.createElement("span");
        span.className = "isagi-char";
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
    document.body.setAttribute("data-flow", flow || "metavision");
    tabChips.forEach((c) => c.classList.toggle("active", c.dataset.section === activeSection));
}

function renderCards(query = "") {
    if (!cardsEl) return;
    const q = query.trim().toLowerCase();
    const all = Object.values(ISAGI_MODULES).flat();
    const base = ISAGI_MODULES[activeSection] || ISAGI_MODULES.weapons;

    const list = q
        ? all.filter(
              (m) =>
                  "yoichi isagi".includes(q) ||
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
            ? `EGO LOCK // "${query.trim()}" -> YOICHI ISAGI ONLY`
            : `EGO LOCK // YOICHI ISAGI (${activeSection.toUpperCase()})`;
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
        setActiveTab("weapons", "metavision");
        if (terminalStatusEl) terminalStatusEl.textContent = "LOCKED // YOICHI ISAGI";
        if (terminalReplyEl) {
            terminalReplyEl.textContent = `Isagi only: "${rawQuery.trim()}" feeds straight into Metavision and my final volley.`;
        }
    }

    if (searchInputEl) searchInputEl.value = rawQuery.trim();
    renderCards(rawQuery.trim());
}

tabChips.forEach((chip) => {
    chip.addEventListener("click", () => {
        setActiveTab(chip.dataset.section || "weapons", chip.dataset.flow || "metavision");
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
        runTerminalQuery(btn.dataset.q || "metavision");
    });
});

searchInputEl?.addEventListener("input", (e) => renderCards(e.target.value || ""));
replayBtnEl?.addEventListener("click", animateIsagiBio);
replayUnlockBtnEl?.addEventListener("click", runPuzzleUnlockSequence);
clearBtnEl?.addEventListener("click", () => {
    if (searchInputEl) searchInputEl.value = "";
    setActiveTab("weapons", "metavision");
    if (terminalStatusEl) terminalStatusEl.textContent = "BOARD ONLINE";
    if (terminalReplyEl) {
        terminalReplyEl.textContent = "I fooled you, genius. Pick a piece—Metavision, Two-Gun Volley, or Egocentrism.";
    }
    renderCards("");
});

// Isagi Metavision Puzzle Flow Canvas
const canvas = document.getElementById("isagi-flow-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const glyphs = ["🧩", "MV", "0→1", "✦", "◈"];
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
        vy: 0.9 + Math.random() * 2.1,
        size: 13 + Math.random() * 14,
        alpha: 0.22 + Math.random() * 0.48,
        glyph: glyphs[i % glyphs.length],
        isPiece: i % 2 === 0
    }));
}

function drawFlow() {
    if (!ctx || !canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const mode = document.body.getAttribute("data-flow") || "metavision";

    ctx.clearRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle =
        mode === "devour"
            ? "rgba(125, 211, 252, 0.14)"
            : mode === "grid"
            ? "rgba(56, 189, 248, 0.16)"
            : "rgba(96, 165, 250, 0.15)";
    ctx.lineWidth = 1;
    const step = 68;
    for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    }

    for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > h + 30) {
            p.y = -24;
            p.x = Math.random() * w;
        }
        if (p.x > w + 40) p.x = -20;
        if (p.x < -40) p.x = w + 20;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.isPiece ? "#7dd3fc" : "#38bdf8";
        ctx.font = `800 ${Math.round(p.size)}px "Chakra Petch", monospace`;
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
runPuzzleUnlockSequence();

window.addEventListener("resize", () => {
    resizeCanvas();
    resizeBurstCanvas();
    initParticles();
});
requestAnimationFrame(drawFlow);