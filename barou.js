const BAROU_PROFILE = {
    rank: "EGO 13 // EXCLUSIVE SHRINE",
    name: "Shoei Barou",
    role: "STRIKER",
    tier: "King of the Field",
    weapon: "Chop Dribble · Villain Golf · Lion's Roar",
    quote: "I will devour you. Every defender on this pitch is just prey.",
    bio: "Every frame here belongs to Shoei Barou. Heavy-duty physicality, sharp chop feints, and ruthless villain shots turn chaos inside the box into a coronation.",
    stats: { shot: 98, physical: 97, ego: 99 }
};

const BAROU_MODULES = {
    weapons: [
        {
            tag: "WEAPON 01",
            label: "DRIBBLE",
            title: "Chop Dribble",
            sub: "Stop-Start Tempo Break",
            body: "Sudden lateral chops that freeze charging markers and open a clean shooting lane."
        },
        {
            tag: "WEAPON 02",
            label: "FINISH",
            title: "Villain Shot",
            sub: "Long-Range Cannon",
            body: "Unleashes blistering strikes from 26+ meters the instant defenders back off."
        },
        {
            tag: "WEAPON 03",
            label: "BODY",
            title: "King's Frame",
            sub: "Box Shielding",
            body: "Holds off shoulder-to-shoulder pressure without losing balance or sight of the net."
        },
        {
            tag: "WEAPON 04",
            label: "AMBUSH",
            title: "Shadow Steal",
            sub: "Counter-Devour",
            body: "Feeds on turnovers and teammates' mistakes to hijack the final goal."
        }
    ],
    flow: [
        {
            tag: "FLOW 01",
            label: "VILLAIN MODE",
            title: "Dark Lightning Crown",
            sub: "Crimson & Gold Arcs",
            body: "Crackling arcs that erupt when Barou rejects teamwork and hunts alone."
        },
        {
            tag: "FLOW 02",
            label: "ROAR MODE",
            title: "Lion's Hunt",
            sub: "Predator Lock",
            body: "Tracks the ball like a walking lion until the devouring strike lands."
        }
    ],
    mentality: [
        {
            tag: "EGO 01",
            label: "DOMINION",
            title: "I Will Devour You",
            sub: "Absolute Ruler",
            body: "Never plays for applause—plays to make rivals surrender the spotlight."
        },
        {
            tag: "EGO 02",
            label: "DISCIPLINE",
            title: "Routine Before Chaos",
            sub: "Relentless Craft",
            body: "Pairs raw arrogance with strict habits and obsessive repetition."
        }
    ],
    quotes: [
        {
            tag: "LOG 01",
            label: "SHOEI BAROU",
            title: "On the Hunt",
            sub: "Unlock Line",
            body: "\"I will devour you. Bow down or get out of my way.\""
        },
        {
            tag: "LOG 02",
            label: "SHOEI BAROU",
            title: "On the Crown",
            sub: "Final Verdict",
            body: "\"A king doesn't share the throne—he takes it.\""
        }
    ]
};

const TERMINAL_RESPONSES = [
    {
        keys: ["devour", "eat", "prey", "roar"],
        status: "LOCKED // I WILL DEVOUR YOU",
        reply: "I will devour you! The lion doesn't hesitate once the ball is in range.",
        section: "quotes",
        flow: "roar"
    },
    {
        keys: ["chop", "dribble", "feint", "cut"],
        status: "LOCKED // CHOP DRIBBLE",
        reply: "One chop, zero mercy—watch their momentum snap.",
        section: "weapons",
        flow: "villain"
    },
    {
        keys: ["villain", "golf", "shot", "long"],
        status: "LOCKED // VILLAIN SHOT",
        reply: "Keepers aren't ready for a cannon fired from outside the box.",
        section: "weapons",
        flow: "crown"
    },
    {
        keys: ["lion", "king", "crown", "13"],
        status: "LOCKED // KING OF THE FIELD",
        reply: "Number 13 walks in, devours the ball, and owns the scoreboard.",
        section: "mentality",
        flow: "crown"
    }
];

// Lion Walking -> Devour Ball -> "I WILL DEVOUR YOU" Unlock Sequence
const overlayEl = document.getElementById("barou-unlock-overlay");
const lionStageEl = document.getElementById("lion-stage");
const devourLineEl = document.getElementById("devour-line");
const devourSubEl = document.getElementById("devour-sub");
const burstCanvasEl = document.getElementById("lion-burst-canvas");
const burstCtx = burstCanvasEl ? burstCanvasEl.getContext("2d") : null;
const shellEl = document.getElementById("terminal-shell");
const replayUnlockBtnEl = document.getElementById("replay-unlock-btn");

let unlockTimers = [];
let burstRafId = null;
let burstSparks = [];

function clearUnlockTimers() {
    unlockTimers.forEach((id) => clearTimeout(id));
    unlockTimers = [];
    if (burstRafId) {
        cancelAnimationFrame(burstRafId);
        burstRafId = null;
    }
    burstSparks = [];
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

function spawnDevourBurst() {
    resizeBurstCanvas();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const colors = ["#fde047", "#f59e0b", "#fb7185", "#e11d48"];

    burstSparks = Array.from({ length: 48 }, (_, i) => {
        const angle = (i / 48) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const speed = 4 + Math.random() * 12;
        return {
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 6 + Math.random() * 9,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.25,
            alpha: 1,
            color: colors[i % colors.length]
        };
    });

    const stepBurst = () => {
        if (!burstCtx || !burstCanvasEl) return;
        burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        let alive = 0;

        for (const s of burstSparks) {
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
            burstCtx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size);
            burstCtx.restore();
        }

        if (alive > 0) {
            burstRafId = requestAnimationFrame(stepBurst);
        }
    };

    burstRafId = requestAnimationFrame(stepBurst);
}

function runBarouUnlockSequence() {
    clearUnlockTimers();

    if (overlayEl) {
        overlayEl.classList.remove("fade-out");
        overlayEl.style.display = "grid";
    }
    if (lionStageEl) lionStageEl.classList.remove("walking", "devoured");
    if (devourLineEl) devourLineEl.textContent = "I WILL DEVOUR YOU";
    if (devourSubEl) devourSubEl.textContent = "LION WALKING TOWARD BALL...";
    if (shellEl) shellEl.classList.remove("revealed");

    unlockTimers.push(
        setTimeout(() => {
            if (lionStageEl) lionStageEl.classList.add("walking");
            if (devourSubEl) devourSubEl.textContent = "LOCKING ONTO TARGET";
        }, 100),
        setTimeout(() => {
            if (lionStageEl) lionStageEl.classList.add("devoured");
            if (devourLineEl) devourLineEl.textContent = "I WILL DEVOUR YOU";
            if (devourSubEl) devourSubEl.textContent = "BALL DEVOURED // SHRINE UNLOCKED";
            spawnDevourBurst();
        }, 1080),
        setTimeout(() => {
            if (overlayEl) overlayEl.classList.add("fade-out");
            if (shellEl) shellEl.classList.add("revealed");
        }, 1980),
        setTimeout(() => {
            if (overlayEl && overlayEl.classList.contains("fade-out")) {
                overlayEl.style.display = "none";
            }
        }, 2600)
    );
}

// Spotlight + Forward Letter Reveal
const spotlightEl = document.getElementById("spotlight-card");
const cardsEl = document.getElementById("barou-cards");
const searchInputEl = document.getElementById("ego-search");
const clearBtnEl = document.getElementById("ego-clear");
const replayBtnEl = document.getElementById("replay-anim-btn");
const overrideTextEl = document.getElementById("barou-override-text");
const tabChips = Array.from(document.querySelectorAll("#barou-tabs .chip"));

const terminalFormEl = document.getElementById("barou-terminal-form");
const terminalInputEl = document.getElementById("barou-terminal-input");
const terminalReplyEl = document.getElementById("barou-terminal-reply");
const terminalStatusEl = document.getElementById("barou-terminal-status");
const quickPromptBtns = Array.from(document.querySelectorAll("#barou-quick-prompts .chip"));

let activeSection = "weapons";
let revealInterval = null;

function renderSpotlight() {
    if (!spotlightEl) return;
    spotlightEl.innerHTML = `
        <div class="spotlight-rank">${BAROU_PROFILE.rank} · ${BAROU_PROFILE.tier}</div>
        <h2 class="spotlight-name">${BAROU_PROFILE.name}</h2>
        <div class="spotlight-tags">
            <span class="tag-chip">${BAROU_PROFILE.role}</span>
            <span class="tag-chip">${BAROU_PROFILE.weapon}</span>
        </div>
        <blockquote class="spotlight-quote">"${BAROU_PROFILE.quote}"</blockquote>
        <p class="barou-animated-copy" id="barou-letter-stage"></p>
        <div class="meter-grid">
            <div class="meter-box">
                <div class="meter-label"><span>SHOT</span><span>${BAROU_PROFILE.stats.shot}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${BAROU_PROFILE.stats.shot}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>PHYSICAL</span><span>${BAROU_PROFILE.stats.physical}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${BAROU_PROFILE.stats.physical}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>EGO</span><span>${BAROU_PROFILE.stats.ego}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${BAROU_PROFILE.stats.ego}%"></div></div>
            </div>
        </div>
    `;
    animateBarouBio();
}

function animateBarouBio() {
    const stage = document.getElementById("barou-letter-stage");
    if (!stage) return;
    if (revealInterval) clearInterval(revealInterval);

    stage.innerHTML = "";
    const spans = [];
    for (const ch of BAROU_PROFILE.bio) {
        if (ch === " ") {
            stage.appendChild(document.createTextNode(" "));
            continue;
        }
        const span = document.createElement("span");
        span.className = "barou-char";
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
    document.body.setAttribute("data-flow", flow || "villain");
    tabChips.forEach((c) => c.classList.toggle("active", c.dataset.section === activeSection));
}

function renderCards(query = "") {
    if (!cardsEl) return;
    const q = query.trim().toLowerCase();
    const all = Object.values(BAROU_MODULES).flat();
    const base = BAROU_MODULES[activeSection] || BAROU_MODULES.weapons;

    const list = q
        ? all.filter(
              (m) =>
                  "shoei barou".includes(q) ||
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
            ? `EGO LOCK // "${query.trim()}" -> SHOEI BAROU ONLY`
            : `EGO LOCK // SHOEI BAROU (${activeSection.toUpperCase()})`;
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
        setActiveTab("weapons", "villain");
        if (terminalStatusEl) terminalStatusEl.textContent = "LOCKED // SHOEI BAROU";
        if (terminalReplyEl) {
            terminalReplyEl.textContent = `I will devour you—"${rawQuery.trim()}" just became my next target.`;
        }
    }

    if (searchInputEl) searchInputEl.value = rawQuery.trim();
    renderCards(rawQuery.trim());
}

tabChips.forEach((chip) => {
    chip.addEventListener("click", () => {
        setActiveTab(chip.dataset.section || "weapons", chip.dataset.flow || "villain");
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
        runTerminalQuery(btn.dataset.q || "devour");
    });
});

searchInputEl?.addEventListener("input", (e) => renderCards(e.target.value || ""));
replayBtnEl?.addEventListener("click", animateBarouBio);
replayUnlockBtnEl?.addEventListener("click", runBarouUnlockSequence);
clearBtnEl?.addEventListener("click", () => {
    if (searchInputEl) searchInputEl.value = "";
    setActiveTab("weapons", "villain");
    if (terminalStatusEl) terminalStatusEl.textContent = "KING ON THE PROWL";
    if (terminalReplyEl) {
        terminalReplyEl.textContent = "I will devour you. Step out of my shooting lane—or test Chop Dribbles.";
    }
    renderCards("");
});

// Barou King Flow Canvas
const canvas = document.getElementById("barou-flow-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const glyphs = ["♛", "⚡", "13", "🔥"];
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
        vx: (Math.random() - 0.5) * 1.2,
        vy: -(1.2 + Math.random() * 2.2),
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
        if (p.y < -30) {
            p.y = h + 26;
            p.x = Math.random() * w;
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = "#f59e0b";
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
runBarouUnlockSequence();

window.addEventListener("resize", () => {
    resizeCanvas();
    resizeBurstCanvas();
    initParticles();
});
requestAnimationFrame(drawFlow);