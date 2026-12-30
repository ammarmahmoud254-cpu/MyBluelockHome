const SAE_PROFILE = {
    rank: "NG11 #10 // EXCLUSIVE SHRINE",
    name: "Sae Itoshi",
    role: "MIDFIELDER",
    tier: "New Gen World 11",
    weapon: "Trivela · Tempo · Spatial Control",
    quote: "Japan's football is a joke — unless someone actually has the ego to back it up.",
    bio: "Every frame here belongs to Sae Itoshi. Outside-boot trivelas bend lines before defenders blink, his first touch kills pressing angles on impact, and his pink-crimson flow turns chaos into surgical control.",
    stats: { vision: 99, technique: 99, ego: 97 }
};

const SAE_MODULES = {
    weapons: [
        {
            tag: "WEAPON 01",
            label: "SIGNATURE",
            title: "Outside-Boot Trivela",
            sub: "Curved Trajectory Override",
            body: "Whipped across the turf with lethal spin, slicing past set blocks and arriving in dead zones where keepers cannot plant."
        },
        {
            tag: "WEAPON 02",
            label: "TOUCH",
            title: "Zero-Frame Control",
            sub: "Tempo Reset on Impact",
            body: "Absorbs high-velocity balls into immediate forward acceleration without breaking stride or telegraphing the release."
        },
        {
            tag: "WEAPON 03",
            label: "VISION",
            title: "Field Geometry",
            sub: "Pre-Calculated Lanes",
            body: "Maps shoulder angles, pressing traps, and runner timing two passes ahead of the ball."
        },
        {
            tag: "WEAPON 04",
            label: "FINISH",
            title: "Far-Post Execution",
            sub: "Clinical Release",
            body: "When defenses collapse onto passing lanes, Sae punishes the open corner with zero hesitation."
        }
    ],
    flow: [
        {
            tag: "FLOW 01",
            label: "TRIVELA MODE",
            title: "Pink & Crimson Vectors",
            sub: "High-Precision Arcs",
            body: "Fluid mathematical arcs and numeric vectors tracing Sae's preferred passing corridors."
        },
        {
            tag: "FLOW 02",
            label: "PULSE MODE",
            title: "Midfield Lock",
            sub: "Rhythm Domination",
            body: "Slows down frantic counters and forces opponents to chase shadows."
        }
    ],
    mentality: [
        {
            tag: "EGO 01",
            label: "NG11 STANDARD",
            title: "No Comfort Zones",
            sub: "Global Calibration",
            body: "Having measured himself against world-stage football, Sae refuses watered-down ambition."
        },
        {
            tag: "EGO 02",
            label: "COLD NERVE",
            title: "Zero Panic Under Marks",
            sub: "Pressure Converter",
            body: "Double-teams don't rattle his release; they only expose the next lane."
        }
    ],
    quotes: [
        {
            tag: "LOG 01",
            label: "SAE ITOSHI",
            title: "On Truth",
            sub: "Realism Over Noise",
            body: "\"If you can't face the reality of the pitch, don't step onto it.\""
        },
        {
            tag: "LOG 02",
            label: "SAE ITOSHI",
            title: "On Results",
            sub: "Final Verdict",
            body: "\"Results decide everything. Everything else is just noise.\""
        }
    ]
};

// Unlock Cipher Ring with Orbiting Numbers
const overlayEl = document.getElementById("sae-unlock-overlay");
const cipherRingEl = document.getElementById("cipher-ring");
const cipherLockEl = document.getElementById("cipher-lock");
const cipherCodeEl = document.getElementById("cipher-code");
const cipherLabelEl = document.getElementById("cipher-label");
const shellEl = document.getElementById("terminal-shell");
const replayUnlockBtnEl = document.getElementById("replay-unlock-btn");

let unlockTimers = [];
let scrambleInterval = null;

function clearUnlockTimers() {
    unlockTimers.forEach((id) => clearTimeout(id));
    unlockTimers = [];
    if (scrambleInterval) {
        clearInterval(scrambleInterval);
        scrambleInterval = null;
    }
}

function buildCipherNumbers() {
    if (!cipherRingEl) return;
    cipherRingEl.innerHTML = "";
    const nums = ["10", "11", "01", "99", "07", "23", "44", "88", "13", "09", "77", "10"];
    const radius = Math.min(window.innerWidth * 0.34, 146);

    nums.forEach((val, idx) => {
        const angle = (idx / nums.length) * 360;
        const el = document.createElement("span");
        el.className = `cipher-num ${idx % 3 === 0 ? "hot" : ""}`;
        el.textContent = val;
        el.style.setProperty("--angle", `${angle}deg`);
        el.style.setProperty("--radius", `${radius}px`);
        cipherRingEl.appendChild(el);
    });
}

function runUnlockSequence() {
    clearUnlockTimers();
    buildCipherNumbers();

    if (overlayEl) {
        overlayEl.classList.remove("fade-out");
        overlayEl.style.display = "grid";
    }
    if (cipherRingEl) cipherRingEl.classList.remove("unlocking");
    if (cipherLockEl) {
        cipherLockEl.textContent = "🔒";
        cipherLockEl.classList.remove("unlocked");
    }
    if (cipherLabelEl) cipherLabelEl.textContent = "DECRYPTING SAE FLOW";
    if (shellEl) shellEl.classList.remove("revealed");

    const pool = ["10", "11", "01", "99", "07", "23", "44"];
    scrambleInterval = setInterval(() => {
        if (!cipherCodeEl) return;
        const a = pool[Math.floor(Math.random() * pool.length)];
        const b = pool[Math.floor(Math.random() * pool.length)];
        const c = pool[Math.floor(Math.random() * pool.length)];
        cipherCodeEl.textContent = `${a} · ${b} · ${c}`;
    }, 90);

    unlockTimers.push(
        setTimeout(() => {
            if (scrambleInterval) {
                clearInterval(scrambleInterval);
                scrambleInterval = null;
            }
            if (cipherCodeEl) cipherCodeEl.textContent = "10 · 11 · 01";
            if (cipherLockEl) {
                cipherLockEl.textContent = "🔓";
                cipherLockEl.classList.add("unlocked");
            }
            if (cipherLabelEl) cipherLabelEl.textContent = "SAE FLOW UNLOCKED";
            if (cipherRingEl) cipherRingEl.classList.add("unlocking");
        }, 1250),
        setTimeout(() => {
            if (overlayEl) overlayEl.classList.add("fade-out");
            if (shellEl) shellEl.classList.add("revealed");
        }, 1750),
        setTimeout(() => {
            if (overlayEl && overlayEl.classList.contains("fade-out")) {
                overlayEl.style.display = "none";
            }
        }, 2400)
    );
}

// Spotlight + Letter Reveal
const spotlightEl = document.getElementById("spotlight-card");
const cardsEl = document.getElementById("sae-cards");
const searchInputEl = document.getElementById("ego-search");
const clearBtnEl = document.getElementById("ego-clear");
const replayBtnEl = document.getElementById("replay-anim-btn");
const overrideTextEl = document.getElementById("sae-override-text");
const tabChips = Array.from(document.querySelectorAll("#sae-tabs .chip"));

let activeSection = "weapons";
let revealInterval = null;

function renderSpotlight() {
    if (!spotlightEl) return;
    spotlightEl.innerHTML = `
        <div class="spotlight-rank">${SAE_PROFILE.rank} · ${SAE_PROFILE.tier}</div>
        <h2 class="spotlight-name">${SAE_PROFILE.name}</h2>
        <div class="spotlight-tags">
            <span class="tag-chip">${SAE_PROFILE.role}</span>
            <span class="tag-chip">${SAE_PROFILE.weapon}</span>
        </div>
        <blockquote class="spotlight-quote">"${SAE_PROFILE.quote}"</blockquote>
        <p class="sae-animated-copy" id="sae-letter-stage"></p>
        <div class="meter-grid">
            <div class="meter-box">
                <div class="meter-label"><span>VISION</span><span>${SAE_PROFILE.stats.vision}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${SAE_PROFILE.stats.vision}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>TECHNIQUE</span><span>${SAE_PROFILE.stats.technique}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${SAE_PROFILE.stats.technique}%"></div></div>
            </div>
            <div class="meter-box">
                <div class="meter-label"><span>EGO</span><span>${SAE_PROFILE.stats.ego}</span></div>
                <div class="meter-track"><div class="meter-fill" style="width:${SAE_PROFILE.stats.ego}%"></div></div>
            </div>
        </div>
    `;
    animateSaeBio();
}

function animateSaeBio() {
    const stage = document.getElementById("sae-letter-stage");
    if (!stage) return;
    if (revealInterval) clearInterval(revealInterval);

    stage.innerHTML = "";
    const spans = [];
    for (const ch of SAE_PROFILE.bio) {
        if (ch === " ") {
            stage.appendChild(document.createTextNode(" "));
            continue;
        }
        const span = document.createElement("span");
        span.className = "sae-char";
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

function renderCards(query = "") {
    if (!cardsEl) return;
    const q = query.trim().toLowerCase();
    const all = Object.values(SAE_MODULES).flat();
    const base = SAE_MODULES[activeSection] || SAE_MODULES.weapons;

    const list = q
        ? all.filter(
              (m) =>
                  "sae itoshi".includes(q) ||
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
            ? `EGO LOCK // "${query.trim()}" -> SAE ITOSHI ONLY`
            : `EGO LOCK // SAE ITOSHI (${activeSection.toUpperCase()})`;
    }
}

tabChips.forEach((chip) => {
    chip.addEventListener("click", () => {
        activeSection = chip.dataset.section || "weapons";
        const flow = chip.dataset.flow || "trivela";
        document.body.setAttribute("data-flow", flow);
        tabChips.forEach((c) => c.classList.toggle("active", c === chip));
        if (searchInputEl) searchInputEl.value = "";
        renderCards("");
    });
});

searchInputEl?.addEventListener("input", (e) => renderCards(e.target.value || ""));
replayBtnEl?.addEventListener("click", animateSaeBio);
replayUnlockBtnEl?.addEventListener("click", runUnlockSequence);
clearBtnEl?.addEventListener("click", () => {
    if (searchInputEl) searchInputEl.value = "";
    activeSection = "weapons";
    document.body.setAttribute("data-flow", "trivela");
    tabChips.forEach((c) => c.classList.toggle("active", c.dataset.section === "weapons"));
    renderCards("");
});

// Sae Pink / Crimson Flow Canvas
const canvas = document.getElementById("sae-flow-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const glyphs = ["10", "11", "π", "Δ", "∑", "NG11"];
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
        vx: (Math.random() - 0.35) * 1.4,
        vy: 0.9 + Math.random() * 2.1,
        size: 12 + Math.random() * 14,
        alpha: 0.18 + Math.random() * 0.46,
        glyph: glyphs[i % glyphs.length],
        deepRed: i % 2 === 0
    }));
}

function drawFlow() {
    if (!ctx || !canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const mode = document.body.getAttribute("data-flow") || "trivela";

    ctx.clearRect(0, 0, w, h);

    ctx.save();
    for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.strokeStyle =
            mode === "razor"
                ? "rgba(255, 30, 86, 0.22)"
                : mode === "pulse"
                ? "rgba(251, 113, 133, 0.22)"
                : "rgba(255, 46, 99, 0.24)";
        ctx.lineWidth = 1.6;
        const offset = (performance.now() * 0.045 + k * 135) % (h + 220);
        ctx.moveTo(0, offset);
        ctx.quadraticCurveTo(w * 0.55, offset - 135, w, offset - 40);
        ctx.stroke();
    }

    for (const p of particles) {
        p.x += p.vx + (mode === "razor" ? 0.65 : 0);
        p.y += p.vy;
        if (p.y > h + 30) {
            p.y = -24;
            p.x = Math.random() * w;
        }
        if (p.x > w + 40) p.x = -20;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.deepRed ? "#e11d48" : "#ff7597";
        ctx.font = `800 ${Math.round(p.size)}px "Chakra Petch", monospace`;
        ctx.fillText(p.glyph, p.x, p.y);
    }
    ctx.restore();

    requestAnimationFrame(drawFlow);
}

const params = new URLSearchParams(window.location.search);
const initialQuery = params.get("q") || "";
if (initialQuery && searchInputEl) searchInputEl.value = initialQuery;

renderSpotlight();
renderCards(initialQuery);
resizeCanvas();
initParticles();
runUnlockSequence();

window.addEventListener("resize", () => {
    resizeCanvas();
    initParticles();
    buildCipherNumbers();
});
requestAnimationFrame(drawFlow);