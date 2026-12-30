const DON_PROFILE = {
    rank: "NG11 #02 // EXCLUSIVE SHRINE",
    name: "Don Lorenzo",
    role: "CENTER BACK",
    tier: "New Gen World 11",
    weapon: "Zombie Dribble · Ace Lock · Gold Press",
    quote: "Yo Michael... pay the toll before you even think about shooting.",
    bio: "Every frame here belongs to Don Lorenzo. His lurching zombie dribble bends lines inside out, his man-marking clamps down on the pitch's ace, and his purple-black vault turns pressure into pure profit.",
    stats: { vision: 94, technique: 93, ego: 96 }
};

const DON_MODULES = {
    weapons: [
        {
            tag: "WEAPON 01",
            label: "SIGNATURE",
            title: "Zombie Dribble",
            sub: "Erratic Rhythm Break",
            body: "Unpredictable tempo shifts and swaying footwork that freeze defenders trying to time a tackle."
        },
        {
            tag: "WEAPON 02",
            label: "LOCKDOWN",
            title: "Ace Man-Marking",
            sub: "Shadow Coverage",
            body: "Shadows the opposing striker's receiving angles so clean first-time shots disappear."
        },
        {
            tag: "WEAPON 03",
            label: "TRANSITION",
            title: "Vault Counter-Carry",
            sub: "CB-to-Attack Surge",
            body: "Wins the ball deep and drives straight through midfield lanes before the block resets."
        },
        {
            tag: "WEAPON 04",
            label: "PRESENCE",
            title: "Gold Grill Intimidation",
            sub: "Psychological Tax",
            body: "Keeps opponents second-guessing every touch inside the final third."
        }
    ],
    flow: [
        {
            tag: "FLOW 01",
            label: "VAULT MODE",
            title: "Purple & Black Bullion",
            sub: "Drifting Cash & Grills",
            body: "Deep violet-black lanes carrying currency symbols and golden teeth across the terminal."
        },
        {
            tag: "FLOW 02",
            label: "FANG MODE",
            title: "Box Lockdown",
            sub: "High-Alert Perimeter",
            body: "Tightens defensive spacing and snaps shut on loose clearances."
        }
    ],
    mentality: [
        {
            tag: "EGO 01",
            label: "NG11 STANDARD",
            title: "Street-Born Composure",
            sub: "Zero Stage Fright",
            body: "Treats high-stakes matches like another payday—calm, loud, and impossible to rattle."
        },
        {
            tag: "EGO 02",
            label: "DISCIPLINE",
            title: "Relentless Shadowing",
            sub: "Stamina & Timing",
            body: "Stays glued to his assignment until the opponent's legs run out of ideas."
        }
    ],
    quotes: [
        {
            tag: "LOG 01",
            label: "DON LORENZO",
            title: "On The Toll",
            sub: "Vault Rules",
            body: "\"Yo Michael... if you want the spotlight, you're gonna have to bite through me first.\""
        },
        {
            tag: "LOG 02",
            label: "DON LORENZO",
            title: "On Closing",
            sub: "Final Verdict",
            body: "\"Cash in, doors shut. Nobody walks out of here with a free goal.\""
        }
    ]
};

const TERMINAL_RESPONSES = [
    {
        keys: ["michael", "kaiser", "yo michael"],
        status: "LOCKED // MICHAEL CALLOUT",
        reply: "Yo Michael... Kaiser Impact only hits if you get past my grill first. Pay up.",
        section: "quotes",
        flow: "vault"
    },
    {
        keys: ["teeth", "tooth", "grill", "gold", "bite"],
        status: "LOCKED // GOLDEN GRILL",
        reply: "24K bite on lock. Every tackle leaves a gold mark on the scoreboard.",
        section: "flow",
        flow: "fang"
    },
    {
        keys: ["zombie", "dribble", "weapon", "mark", "defense"],
        status: "LOCKED // ZOMBIE DRIBBLE",
        reply: "Awkward sway, zero rhythm for the tackler—then straight through the middle.",
        section: "weapons",
        flow: "vault"
    },
    {
        keys: ["money", "toll", "cash", "vault", "777", "$"],
        status: "LOCKED // VAULT TOLL",
        reply: "Doors are shut until the fee clears. Purple, black, and bullion all night.",
        section: "flow",
        flow: "bullion"
    }
];

// Real-Teeth Bite Unlock Sequence ("Yo Michael..." -> bite -> shine -> open)
const overlayEl = document.getElementById("don-unlock-overlay");
const jawStageEl = document.getElementById("jaw-stage");
const jawLineEl = document.getElementById("jaw-line");
const jawSubEl = document.getElementById("jaw-sub");
const shellEl = document.getElementById("terminal-shell");
const replayUnlockBtnEl = document.getElementById("replay-unlock-btn");

let unlockTimers = [];

function clearUnlockTimers() {
    unlockTimers.forEach((id) => clearTimeout(id));
    unlockTimers = [];
}

function runBiteUnlockSequence() {
    clearUnlockTimers();

    if (overlayEl) {
        overlayEl.classList.remove("fade-out");
        overlayEl.style.display = "grid";
    }
    if (jawStageEl) jawStageEl.classList.remove("biting", "shining");
    if (jawLineEl) jawLineEl.textContent = "YO MICHAEL...";
    if (jawSubEl) jawSubEl.textContent = "REAL GOLD GRILL LOCKED";
    if (shellEl) shellEl.classList.remove("revealed");

    unlockTimers.push(
        setTimeout(() => {
            if (jawStageEl) jawStageEl.classList.add("biting");
            if (jawSubEl) jawSubEl.textContent = "GOLDEN TEETH BITING...";
        }, 720),
        setTimeout(() => {
            if (jawStageEl) jawStageEl.classList.add("shining");
            if (jawLineEl) jawLineEl.textContent = "VAULT OPEN";
            if (jawSubEl) jawSubEl.textContent = "GOLD SHINE ACCEPTED";
        }, 1060),
        setTimeout(() => {
            if (overlayEl) overlayEl.classList.add("fade-out");
            if (shellEl) shellEl.classList.add("revealed");
        }, 1620),
        setTimeout(() => {
            if (overlayEl && overlayEl.classList.contains("fade-out")) {
                overlayEl.style.display = "none";
            }
        }, 2250)
    );
}

// Spotlight + Forward Letter Reveal
const spotlightEl = document.getElementById("spotlight-card");
const cardsEl = document.getElementById("don-cards");
const searchInputEl = document.getElementById("ego-search");
const clearBtnEl = document.getElementById("ego-clear");
const replayBtnEl = document.getElementById("replay-anim-btn");
const overrideTextEl = document.getElementById("don-override-text");
const tabChips = Array.from(document.querySelectorAll("#don-tabs .chip"));

const terminalFormEl = document.getElementById("don-terminal-form");
const terminalInputEl = document.getElementById("don-terminal-input");
const terminalReplyEl = document.getElementById("don-terminal-reply");
const terminalStatusEl = document.getElementById("don-terminal-status");
const quickPromptBtns = Array.from(document.querySelectorAll("#don-quick-prompts .chip"));

let activeSection = "weapons";
let revealInterval = null;

function renderSpotlight() {
    if (!spotlightEl) return;
    spotlightEl.innerHTML = `
        <div class="spotlight-rank">${DON_PROFILE.rank} · ${DON_PROFILE.tier}</div>
        <h2 class="spotlight-name">${DON_PROFILE.name}</h2>
        <div class="spotlight-tags">
            <span class="tag-chip">${DON_PROFILE.role}</span>
            <span class="tag-chip">${DON_PROFILE.weapon}</span>
        </div>
        <blockquote class="spotlight-quote">"${DON_PROFILE.quote}"</blockquote>
        <p class="don-animated-copy" id="don-letter-stage"></p>
        <div class="meter-grid">
            <div class="meter-box">
                <div class="meter-label"><span>VISION</span><span>${DON_PROFILE.stats.vision}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${DON_PROFILE.stats.vision}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>TECHNIQUE</span><span>${DON_PROFILE.stats.technique}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${DON_PROFILE.stats.technique}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>EGO</span><span>${DON_PROFILE.stats.ego}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${DON_PROFILE.stats.ego}%"></div></div>
            </div>
        </div>
    `;
    animateDonBio();
}

function animateDonBio() {
    const stage = document.getElementById("don-letter-stage");
    if (!stage) return;
    if (revealInterval) clearInterval(revealInterval);

    stage.innerHTML = "";
    const spans = [];
    for (const ch of DON_PROFILE.bio) {
        if (ch === " ") {
            stage.appendChild(document.createTextNode(" "));
            continue;
        }
        const span = document.createElement("span");
        span.className = "don-char";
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
    document.body.setAttribute("data-flow", flow || "vault");
    tabChips.forEach((c) => c.classList.toggle("active", c.dataset.section === activeSection));
}

function renderCards(query = "") {
    if (!cardsEl) return;
    const q = query.trim().toLowerCase();
    const all = Object.values(DON_MODULES).flat();
    const base = DON_MODULES[activeSection] || DON_MODULES.weapons;

    const list = q
        ? all.filter(
              (m) =>
                  "don lorenzo".includes(q) ||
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
            ? `EGO LOCK // "${query.trim()}" -> DON LORENZO ONLY`
            : `EGO LOCK // DON LORENZO (${activeSection.toUpperCase()})`;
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
        setActiveTab("weapons", "vault");
        if (terminalStatusEl) terminalStatusEl.textContent = "LOCKED // DON LORENZO";
        if (terminalReplyEl) {
            terminalReplyEl.textContent = `Don Lorenzo only: "${rawQuery.trim()}" runs through my zombie dribble, NG11 lock, and 24K grill.`;
        }
    }

    if (searchInputEl) searchInputEl.value = rawQuery.trim();
    renderCards(rawQuery.trim());
}

tabChips.forEach((chip) => {
    chip.addEventListener("click", () => {
        setActiveTab(chip.dataset.section || "weapons", chip.dataset.flow || "vault");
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
        runTerminalQuery(btn.dataset.q || "don lorenzo");
    });
});

searchInputEl?.addEventListener("input", (e) => renderCards(e.target.value || ""));
replayBtnEl?.addEventListener("click", animateDonBio);
replayUnlockBtnEl?.addEventListener("click", runBiteUnlockSequence);
clearBtnEl?.addEventListener("click", () => {
    if (searchInputEl) searchInputEl.value = "";
    setActiveTab("weapons", "vault");
    if (terminalStatusEl) terminalStatusEl.textContent = "VAULT ONLINE";
    if (terminalReplyEl) {
        terminalReplyEl.textContent = "Yo Michael... type a topic or lock onto my teeth, dribble, or toll.";
    }
    renderCards("");
});

// Purple & Black Flow Canvas (Money symbols + Golden Teeth)
const canvas = document.getElementById("don-flow-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const glyphs = ["$", "🦷", "€", "¥", "777", "🦷"];
let particles = [];

function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function initParticles() {
    const count = window.innerWidth < 700 ? 18 : 32;
    particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 1.1,
        vy: 0.9 + Math.random() * 2.1,
        size: 13 + Math.random() * 14,
        alpha: 0.22 + Math.random() * 0.48,
        glyph: glyphs[i % glyphs.length],
        isToothOrGold: i % 2 === 0
    }));
}

function drawFlow() {
    if (!ctx || !canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const mode = document.body.getAttribute("data-flow") || "vault";

    ctx.clearRect(0, 0, w, h);

    ctx.save();
    for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.strokeStyle =
            mode === "fang"
                ? "rgba(250, 204, 21, 0.16)"
                : mode === "bullion"
                ? "rgba(232, 121, 249, 0.2)"
                : "rgba(168, 85, 247, 0.22)";
        ctx.lineWidth = 1.6;
        const offset = (performance.now() * 0.042 + k * 140) % (h + 220);
        ctx.moveTo(0, offset);
        ctx.quadraticCurveTo(w * 0.5, offset - 120, w, offset - 25);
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
        ctx.fillStyle = p.isToothOrGold ? "#facc15" : "#c084fc";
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
runBiteUnlockSequence();

window.addEventListener("resize", () => {
    resizeCanvas();
    initParticles();
});
requestAnimationFrame(drawFlow);