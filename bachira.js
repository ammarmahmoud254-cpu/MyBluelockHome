const BACHIRA_PROFILE = {
    rank: "EGO 08 // EXCLUSIVE SHRINE",
    name: "Meguru Bachira",
    role: "WINGER",
    tier: "Monster Dribbler",
    weapon: "Bee Dribble · Monster Flow · Ginger Cross",
    quote: "Don't be scared. Let's go somewhere wild with the ball.",
    bio: "Every frame here belongs to Meguru Bachira. Rhythm-breaking footwork, instinctual one-twos, and the monster inside him turn tight defenders into spectators.",
    stats: { dribble: 98, creativity: 97, ego: 95 }
};

const BACHIRA_MODULES = {
    weapons: [
        {
            tag: "WEAPON 01",
            label: "DRIBBLE",
            title: "Bee Dribble",
            sub: "Tempo-Shifting Footwork",
            body: "Rapid feints and elastic touches that dart past defenders before their weight transfers."
        },
        {
            tag: "WEAPON 02",
            label: "MONSTER",
            title: "Inner Monster Surge",
            sub: "Unpredictable Solo Runs",
            body: "Unlocks hyper-instinctive cuts when Bachira stops overthinking and plays pure flow."
        },
        {
            tag: "WEAPON 03",
            label: "SERVICE",
            title: "Ginger Cross",
            sub: "Whipped Final-Third Delivery",
            body: "Curled balls threaded through crowded boxes right onto a striker's shooting foot."
        },
        {
            tag: "WEAPON 04",
            label: "LINK",
            title: "Imaginary One-Two",
            sub: "Blind-Spot Wall Passes",
            body: "Uses space and teammates as bounce boards to break compact blocks."
        }
    ],
    flow: [
        {
            tag: "FLOW 01",
            label: "SWARM MODE",
            title: "Golden Bee Orbit",
            sub: "Kinetic Trails",
            body: "Orbiting bees and amber sparks tracing every feint across the pitch."
        },
        {
            tag: "FLOW 02",
            label: "CHAOS MODE",
            title: "Monster Core Impact",
            sub: "Zero-Fear Ignition",
            body: "Turns a single ball impact into a full-field breakout."
        }
    ],
    mentality: [
        {
            tag: "EGO 01",
            label: "COURAGE",
            title: "Don't Be Scared",
            sub: "First-Step Freedom",
            body: "Solitude stops hurting the moment you trust your own monster."
        },
        {
            tag: "EGO 02",
            label: "PLAYFULNESS",
            title: "Joy Over Pressure",
            sub: "High-Stakes Smile",
            body: "Treats finals and packed stadiums like a street match."
        }
    ],
    quotes: [
        {
            tag: "LOG 01",
            label: "MEGURU BACHIRA",
            title: "On the Monster",
            sub: "Unlock Line",
            body: "\"Don't be scared. The monster's right there with you.\""
        },
        {
            tag: "LOG 02",
            label: "MEGURU BACHIRA",
            title: "On Football",
            sub: "Final Verdict",
            body: "\"If nobody matches my rhythm, I'll drag them into it.\""
        }
    ]
};

const TERMINAL_RESPONSES = [
    {
        keys: ["scared", "fear", "afraid", "don't be scared", "dont be scared"],
        status: "LOCKED // DON'T BE SCARED",
        reply: "Don't be scared! Shoot the ball in and let the monster wake up.",
        section: "quotes",
        flow: "monster"
    },
    {
        keys: ["monster", "bee", "swarm", "eyes"],
        status: "LOCKED // MONSTER FLOW",
        reply: "The monster isn't a curse—it's the only one who can keep up with me.",
        section: "flow",
        flow: "swarm"
    },
    {
        keys: ["dribble", "footwork", "feint", "wings"],
        status: "LOCKED // BEE DRIBBLE",
        reply: "One step left, two flicks right—watch their ankles lose the beat.",
        section: "weapons",
        flow: "chaos"
    },
    {
        keys: ["pass", "cross", "assist", "ginger"],
        status: "LOCKED // GINGER CROSS",
        reply: "If you're in the box, I'll put it on a platter before you blink.",
        section: "weapons",
        flow: "monster"
    }
];

// Ball Shot -> Monster Impact -> Bees Burst -> "DON'T BE SCARED" Unlock Sequence
const overlayEl = document.getElementById("bachira-unlock-overlay");
const monsterStageEl = document.getElementById("monster-stage");
const monsterLineEl = document.getElementById("monster-line");
const monsterSubEl = document.getElementById("monster-sub");
const burstCanvasEl = document.getElementById("monster-burst-canvas");
const burstCtx = burstCanvasEl ? burstCanvasEl.getContext("2d") : null;
const shellEl = document.getElementById("terminal-shell");
const replayUnlockBtnEl = document.getElementById("replay-unlock-btn");

let unlockTimers = [];
let burstRafId = null;
let burstNodes = [];

function clearUnlockTimers() {
    unlockTimers.forEach((id) => clearTimeout(id));
    unlockTimers = [];
    if (burstRafId) {
        cancelAnimationFrame(burstRafId);
        burstRafId = null;
    }
    burstNodes = [];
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

function spawnMonsterExplosion() {
    resizeBurstCanvas();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const glyphs = ["🐝", "👾", "⚽", "⚡", "✦"];

    burstNodes = Array.from({ length: 42 }, (_, i) => {
        const angle = (i / 42) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const speed = 4 + Math.random() * 11;
        return {
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 16 + Math.random() * 12,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.2,
            alpha: 1,
            glyph: glyphs[i % glyphs.length]
        };
    });

    const stepBurst = () => {
        if (!burstCtx || !burstCanvasEl) return;
        burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        let alive = 0;

        for (const n of burstNodes) {
            if (n.alpha <= 0.02) continue;
            alive++;
            n.x += n.vx;
            n.y += n.vy;
            n.vx *= 0.95;
            n.vy *= 0.95;
            n.rot += n.vRot;
            n.alpha *= 0.94;

            burstCtx.save();
            burstCtx.globalAlpha = n.alpha;
            burstCtx.translate(n.x, n.y);
            burstCtx.rotate(n.rot);
            burstCtx.font = `800 ${Math.round(n.size)}px "Chakra Petch", sans-serif`;
            burstCtx.fillText(n.glyph, -n.size / 2, n.size / 2);
            burstCtx.restore();
        }

        if (alive > 0) {
            burstRafId = requestAnimationFrame(stepBurst);
        }
    };

    burstRafId = requestAnimationFrame(stepBurst);
}

function runBachiraUnlockSequence() {
    clearUnlockTimers();

    if (overlayEl) {
        overlayEl.classList.remove("fade-out");
        overlayEl.style.display = "grid";
    }
    if (monsterStageEl) monsterStageEl.classList.remove("shot", "impacted");
    if (monsterLineEl) monsterLineEl.textContent = "DON'T BE SCARED";
    if (monsterSubEl) monsterSubEl.textContent = "SHOT INCOMING // MONSTER WAITING";
    if (shellEl) shellEl.classList.remove("revealed");

    unlockTimers.push(
        setTimeout(() => {
            if (monsterStageEl) monsterStageEl.classList.add("shot");
            if (monsterSubEl) monsterSubEl.textContent = "BALL SHOT INTO MONSTER CORE";
        }, 120),
        setTimeout(() => {
            if (monsterStageEl) monsterStageEl.classList.add("impacted");
            if (monsterLineEl) monsterLineEl.textContent = "DON'T BE SCARED";
            if (monsterSubEl) monsterSubEl.textContent = "BEES RELEASED // SHRINE OPEN";
            spawnMonsterExplosion();
        }, 760),
        setTimeout(() => {
            if (overlayEl) overlayEl.classList.add("fade-out");
            if (shellEl) shellEl.classList.add("revealed");
        }, 1680),
        setTimeout(() => {
            if (overlayEl && overlayEl.classList.contains("fade-out")) {
                overlayEl.style.display = "none";
            }
        }, 2300)
    );
}

// Spotlight + Forward Letter Reveal
const spotlightEl = document.getElementById("spotlight-card");
const cardsEl = document.getElementById("bachira-cards");
const searchInputEl = document.getElementById("ego-search");
const clearBtnEl = document.getElementById("ego-clear");
const replayBtnEl = document.getElementById("replay-anim-btn");
const overrideTextEl = document.getElementById("bachira-override-text");
const tabChips = Array.from(document.querySelectorAll("#bachira-tabs .chip"));

const terminalFormEl = document.getElementById("bachira-terminal-form");
const terminalInputEl = document.getElementById("bachira-terminal-input");
const terminalReplyEl = document.getElementById("bachira-terminal-reply");
const terminalStatusEl = document.getElementById("bachira-terminal-status");
const quickPromptBtns = Array.from(document.querySelectorAll("#bachira-quick-prompts .chip"));

let activeSection = "weapons";
let revealInterval = null;

function renderSpotlight() {
    if (!spotlightEl) return;
    spotlightEl.innerHTML = `
        <div class="spotlight-rank">${BACHIRA_PROFILE.rank} · ${BACHIRA_PROFILE.tier}</div>
        <h2 class="spotlight-name">${BACHIRA_PROFILE.name}</h2>
        <div class="spotlight-tags">
            <span class="tag-chip">${BACHIRA_PROFILE.role}</span>
            <span class="tag-chip">${BACHIRA_PROFILE.weapon}</span>
        </div>
        <blockquote class="spotlight-quote">"${BACHIRA_PROFILE.quote}"</blockquote>
        <p class="bachira-animated-copy" id="bachira-letter-stage"></p>
        <div class="meter-grid">
            <div class="meter-box">
                <div class="meter-label"><span>DRIBBLE</span><span>${BACHIRA_PROFILE.stats.dribble}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${BACHIRA_PROFILE.stats.dribble}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>CREATIVITY</span><span>${BACHIRA_PROFILE.stats.creativity}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${BACHIRA_PROFILE.stats.creativity}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>EGO</span><span>${BACHIRA_PROFILE.stats.ego}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${BACHIRA_PROFILE.stats.ego}%"></div></div>
            </div>
        </div>
    `;
    animateBachiraBio();
}

function animateBachiraBio() {
    const stage = document.getElementById("bachira-letter-stage");
    if (!stage) return;
    if (revealInterval) clearInterval(revealInterval);

    stage.innerHTML = "";
    const spans = [];
    for (const ch of BACHIRA_PROFILE.bio) {
        if (ch === " ") {
            stage.appendChild(document.createTextNode(" "));
            continue;
        }
        const span = document.createElement("span");
        span.className = "bachira-char";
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
    document.body.setAttribute("data-flow", flow || "monster");
    tabChips.forEach((c) => c.classList.toggle("active", c.dataset.section === activeSection));
}

function renderCards(query = "") {
    if (!cardsEl) return;
    const q = query.trim().toLowerCase();
    const all = Object.values(BACHIRA_MODULES).flat();
    const base = BACHIRA_MODULES[activeSection] || BACHIRA_MODULES.weapons;

    const list = q
        ? all.filter(
              (m) =>
                  "meguru bachira".includes(q) ||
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
            ? `EGO LOCK // "${query.trim()}" -> MEGURU BACHIRA ONLY`
            : `EGO LOCK // MEGURU BACHIRA (${activeSection.toUpperCase()})`;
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
        setActiveTab("weapons", "monster");
        if (terminalStatusEl) terminalStatusEl.textContent = "LOCKED // MEGURU BACHIRA";
        if (terminalReplyEl) {
            terminalReplyEl.textContent = `Don't be scared—"${rawQuery.trim()}" just gave the monster another lane.`;
        }
    }

    if (searchInputEl) searchInputEl.value = rawQuery.trim();
    renderCards(rawQuery.trim());
}

tabChips.forEach((chip) => {
    chip.addEventListener("click", () => {
        setActiveTab(chip.dataset.section || "weapons", chip.dataset.flow || "monster");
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
        runTerminalQuery(btn.dataset.q || "scared");
    });
});

searchInputEl?.addEventListener("input", (e) => renderCards(e.target.value || ""));
replayBtnEl?.addEventListener("click", animateBachiraBio);
replayUnlockBtnEl?.addEventListener("click", runBachiraUnlockSequence);
clearBtnEl?.addEventListener("click", () => {
    if (searchInputEl) searchInputEl.value = "";
    setActiveTab("weapons", "monster");
    if (terminalStatusEl) terminalStatusEl.textContent = "MONSTER AWAKE";
    if (terminalReplyEl) {
        terminalReplyEl.textContent = "Don't be scared. The monster just wants to play—pick a dribble, a cross, or a spark.";
    }
    renderCards("");
});

// Bachira Bee & Monster Flow Canvas
const canvas = document.getElementById("bachira-flow-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const glyphs = ["🐝", "👾", "⚽", "⚡", "✦"];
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
        vx: (Math.random() - 0.5) * 2.2,
        vy: (Math.random() - 0.5) * 1.9,
        phase: Math.random() * Math.PI * 2,
        size: 14 + Math.random() * 14,
        alpha: 0.3 + Math.random() * 0.55,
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
        p.phase += 0.06;
        p.x += p.vx + Math.cos(p.phase) * 1.4;
        p.y += p.vy + Math.sin(p.phase) * 1.1;

        if (p.x > w + 40) p.x = -30;
        if (p.x < -40) p.x = w + 30;
        if (p.y > h + 40) p.y = -30;
        if (p.y < -40) p.y = h + 30;

        ctx.globalAlpha = p.alpha;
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
runBachiraUnlockSequence();

window.addEventListener("resize", () => {
    resizeCanvas();
    resizeBurstCanvas();
    initParticles();
});
requestAnimationFrame(drawFlow);