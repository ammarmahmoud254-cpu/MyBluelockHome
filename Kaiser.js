const KAISER_PROFILE = {
    rank: "NG11 // EXCLUSIVE SHRINE",
    name: "Michael Kaiser",
    role: "STRIKER",
    tier: "New Generation World XI",
    weapon: "Kaiser Impact · Magnus · Blue Rose Flow",
    quote: "I'm the emperor of the field. Watch the blue rose vanish before the net shakes.",
    bio: "Every frame here belongs to Michael Kaiser. World-record swing speed turns half-yards into rockets, while his theatrical pride bends every match around his throne.",
    stats: { shot: 99, speed: 96, ego: 99 }
};

const KAISER_MODULES = {
    weapons: [
        {
            tag: "WEAPON 01",
            label: "SHOT",
            title: "Kaiser Impact",
            sub: "Peerless Swing Speed",
            body: "Condenses wind-up and release into a blistering strike before keepers can track the ball."
        },
        {
            tag: "WEAPON 02",
            label: "CURVE",
            title: "Kaiser Impact: Magnus",
            sub: "Decelerating Spin Shot",
            body: "Applies extreme rotation so the ball snaps past coverage at the final second."
        },
        {
            tag: "WEAPON 03",
            label: "VISION",
            title: "Predator Eye",
            sub: "Keeper Blind-Spot Lock",
            body: "Waits for the exact micro-second the goalkeeper's sightline breaks."
        },
        {
            tag: "WEAPON 04",
            label: "CONTROL",
            title: "Emperor Tempo",
            sub: "Box Dominance",
            body: "Forces defenders to react to his shadow rather than the actual pass."
        }
    ],
    flow: [
        {
            tag: "FLOW 01",
            label: "ROSE MODE",
            title: "Blue Rose Dissolution",
            sub: "Cobalt Petal Burst",
            body: "Petals scatter into royal blue sparks as Kaiser claims the final touch."
        },
        {
            tag: "FLOW 02",
            label: "THRONE MODE",
            title: "Crown Shockwave",
            sub: "Absolute Authority",
            body: "Turns every penalty-box entry into a coronation."
        }
    ],
    mentality: [
        {
            tag: "EGO 01",
            label: "SUPREMACY",
            title: "I'm the Emperor of the Field",
            sub: "Zero Concession",
            body: "Refuses to share the spotlight—every rival is a challenger to break."
        },
        {
            tag: "EGO 02",
            label: "THEATRICS",
            title: "Impossible Beauty",
            sub: "Impossible Angles",
            body: "Finds satisfaction only when the shot looks absurd."
        }
    ],
    quotes: [
        {
            tag: "LOG 01",
            label: "MICHAEL KAISER",
            title: "On the Throne",
            sub: "Unlock Line",
            body: "\"I'm the emperor of the field. Even the roses bow before the impact.\""
        },
        {
            tag: "LOG 02",
            label: "MICHAEL KAISER",
            title: "On Rivals",
            sub: "Final Verdict",
            body: "\"Chase my back all you want—you'll only catch the breeze.\""
        }
    ]
};

const TERMINAL_RESPONSES = [
    {
        keys: ["emperor", "field", "king", "throne", "crown"],
        status: "LOCKED // EMPEROR OF THE FIELD",
        reply: "I'm the emperor of the field. Every lane bends to my crown.",
        section: "quotes",
        flow: "throne"
    },
    {
        keys: ["impact", "shot", "swing", "speed"],
        status: "LOCKED // KAISER IMPACT",
        reply: "Blink once and the ball is already tearing the net.",
        section: "weapons",
        flow: "impact"
    },
    {
        keys: ["rose", "blue rose", "petal", "vanish"],
        status: "LOCKED // BLUE ROSE",
        reply: "A blue rose doesn't stay still—it vanishes right before the goal.",
        section: "flow",
        flow: "thorns"
    },
    {
        keys: ["magnus", "curve", "spin"],
        status: "LOCKED // MAGNUS",
        reply: "Heavy spin, impossible drop—keepers guess wrong every time.",
        section: "weapons",
        flow: "impact"
    }
];

// Blue Rose -> Vanish & Shatter -> "I'M THE EMPEROR OF THE FIELD" Unlock Sequence
const overlayEl = document.getElementById("kaiser-unlock-overlay");
const roseStageEl = document.getElementById("rose-stage");
const emperorLineEl = document.getElementById("emperor-line");
const emperorSubEl = document.getElementById("emperor-sub");
const burstCanvasEl = document.getElementById("rose-burst-canvas");
const burstCtx = burstCanvasEl ? burstCanvasEl.getContext("2d") : null;
const shellEl = document.getElementById("terminal-shell");
const replayUnlockBtnEl = document.getElementById("replay-unlock-btn");

let unlockTimers = [];
let burstRafId = null;
let burstPetals = [];

function clearUnlockTimers() {
    unlockTimers.forEach((id) => clearTimeout(id));
    unlockTimers = [];
    if (burstRafId) {
        cancelAnimationFrame(burstRafId);
        burstRafId = null;
    }
    burstPetals = [];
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

function spawnRoseVanishBurst() {
    resizeBurstCanvas();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const colors = ["#e0f2fe", "#60a5fa", "#2563eb", "#93c5fd"];

    burstPetals = Array.from({ length: 46 }, (_, i) => {
        const angle = (i / 46) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const speed = 3.5 + Math.random() * 11;
        return {
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            rx: 5 + Math.random() * 6,
            ry: 9 + Math.random() * 9,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.24,
            alpha: 1,
            color: colors[i % colors.length]
        };
    });

    const stepBurst = () => {
        if (!burstCtx || !burstCanvasEl) return;
        burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        let alive = 0;

        for (const p of burstPetals) {
            if (p.alpha <= 0.02) continue;
            alive++;
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.95;
            p.vy *= 0.95;
            p.rot += p.vRot;
            p.alpha *= 0.94;

            burstCtx.save();
            burstCtx.globalAlpha = p.alpha;
            burstCtx.translate(p.x, p.y);
            burstCtx.rotate(p.rot);
            burstCtx.fillStyle = p.color;
            burstCtx.beginPath();
            burstCtx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
            burstCtx.fill();
            burstCtx.restore();
        }

        if (alive > 0) {
            burstRafId = requestAnimationFrame(stepBurst);
        }
    };

    burstRafId = requestAnimationFrame(stepBurst);
}

function runKaiserUnlockSequence() {
    clearUnlockTimers();

    if (overlayEl) {
        overlayEl.classList.remove("fade-out");
        overlayEl.style.display = "grid";
    }
    if (roseStageEl) roseStageEl.classList.remove("vanished");
    if (emperorLineEl) emperorLineEl.textContent = "I'M THE EMPEROR OF THE FIELD";
    if (emperorSubEl) emperorSubEl.textContent = "BLUE ROSE DISSOLVING...";
    if (shellEl) shellEl.classList.remove("revealed");

    unlockTimers.push(
        setTimeout(() => {
            if (roseStageEl) roseStageEl.classList.add("vanished");
            if (emperorLineEl) emperorLineEl.textContent = "I'M THE EMPEROR OF THE FIELD";
            if (emperorSubEl) emperorSubEl.textContent = "ROSE VANISHED // THRONE UNLOCKED";
            spawnRoseVanishBurst();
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
const cardsEl = document.getElementById("kaiser-cards");
const searchInputEl = document.getElementById("ego-search");
const clearBtnEl = document.getElementById("ego-clear");
const replayBtnEl = document.getElementById("replay-anim-btn");
const overrideTextEl = document.getElementById("kaiser-override-text");
const tabChips = Array.from(document.querySelectorAll("#kaiser-tabs .chip"));

const terminalFormEl = document.getElementById("kaiser-terminal-form");
const terminalInputEl = document.getElementById("kaiser-terminal-input");
const terminalReplyEl = document.getElementById("kaiser-terminal-reply");
const terminalStatusEl = document.getElementById("kaiser-terminal-status");
const quickPromptBtns = Array.from(document.querySelectorAll("#kaiser-quick-prompts .chip"));

let activeSection = "weapons";
let revealInterval = null;

function renderSpotlight() {
    if (!spotlightEl) return;
    spotlightEl.innerHTML = `
        <div class="spotlight-rank">${KAISER_PROFILE.rank} · ${KAISER_PROFILE.tier}</div>
        <h2 class="spotlight-name">${KAISER_PROFILE.name}</h2>
        <div class="spotlight-tags">
            <span class="tag-chip">${KAISER_PROFILE.role}</span>
            <span class="tag-chip">${KAISER_PROFILE.weapon}</span>
        </div>
        <blockquote class="spotlight-quote">"${KAISER_PROFILE.quote}"</blockquote>
        <p class="kaiser-animated-copy" id="kaiser-letter-stage"></p>
        <div class="meter-grid">
            <div class="meter-box">
                <div class="meter-label"><span>SHOT</span><span>${KAISER_PROFILE.stats.shot}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${KAISER_PROFILE.stats.shot}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>SPEED</span><span>${KAISER_PROFILE.stats.speed}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${KAISER_PROFILE.stats.speed}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>EGO</span><span>${KAISER_PROFILE.stats.ego}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${KAISER_PROFILE.stats.ego}%"></div></div>
            </div>
        </div>
    `;
    animateKaiserBio();
}

function animateKaiserBio() {
    const stage = document.getElementById("kaiser-letter-stage");
    if (!stage) return;
    if (revealInterval) clearInterval(revealInterval);

    stage.innerHTML = "";
    const spans = [];
    for (const ch of KAISER_PROFILE.bio) {
        if (ch === " ") {
            stage.appendChild(document.createTextNode(" "));
            continue;
        }
        const span = document.createElement("span");
        span.className = "kaiser-char";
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
    document.body.setAttribute("data-flow", flow || "impact");
    tabChips.forEach((c) => c.classList.toggle("active", c.dataset.section === activeSection));
}

function renderCards(query = "") {
    if (!cardsEl) return;
    const q = query.trim().toLowerCase();
    const all = Object.values(KAISER_MODULES).flat();
    const base = KAISER_MODULES[activeSection] || KAISER_MODULES.weapons;

    const list = q
        ? all.filter(
              (m) =>
                  "michael kaiser".includes(q) ||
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
            ? `EGO LOCK // "${query.trim()}" -> MICHAEL KAISER ONLY`
            : `EGO LOCK // MICHAEL KAISER (${activeSection.toUpperCase()})`;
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
        setActiveTab("weapons", "impact");
        if (terminalStatusEl) terminalStatusEl.textContent = "LOCKED // MICHAEL KAISER";
        if (terminalReplyEl) {
            terminalReplyEl.textContent = `I'm the emperor of the field—"${rawQuery.trim()}" answers to my shot.`;
        }
    }

    if (searchInputEl) searchInputEl.value = rawQuery.trim();
    renderCards(rawQuery.trim());
}

tabChips.forEach((chip) => {
    chip.addEventListener("click", () => {
        setActiveTab(chip.dataset.section || "weapons", chip.dataset.flow || "impact");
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
        runTerminalQuery(btn.dataset.q || "emperor");
    });
});

searchInputEl?.addEventListener("input", (e) => renderCards(e.target.value || ""));
replayBtnEl?.addEventListener("click", animateKaiserBio);
replayUnlockBtnEl?.addEventListener("click", runKaiserUnlockSequence);
clearBtnEl?.addEventListener("click", () => {
    if (searchInputEl) searchInputEl.value = "";
    setActiveTab("weapons", "impact");
    if (terminalStatusEl) terminalStatusEl.textContent = "THRONE LOCKED";
    if (terminalReplyEl) {
        terminalReplyEl.textContent = "I'm the emperor of the field. Kneel to the swing speed—or test Kaiser Impact.";
    }
    renderCards("");
});

// Kaiser Blue Rose Flow Canvas
const canvas = document.getElementById("kaiser-flow-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const glyphs = ["🌹", "♔", "✦", "💎"];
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
        vx: 1.1 + Math.random() * 1.4,
        vy: 0.9 + Math.random() * 1.9,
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
        if (p.x > w + 40) p.x = -30;
        if (p.y > h + 40) {
            p.y = -30;
            p.x = Math.random() * w;
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = "#60a5fa";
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
runKaiserUnlockSequence();

window.addEventListener("resize", () => {
    resizeCanvas();
    resizeBurstCanvas();
    initParticles();
});
requestAnimationFrame(drawFlow);