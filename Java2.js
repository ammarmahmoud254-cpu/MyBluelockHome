const SESSION_KEY = "bluelock_current_user";
const SECRET_CODE = "isagi202935521839";
const SECRET_UNLOCK_KEY = "bluelock_secret_unlocked";
const SECRET_PAGE = "secret.html";

const VOICE_PROFILES = {
    sae:      { label: "Itoshi Sae" },
    isagi:    { label: "Isagi" },
    rin:      { label: "Rin" },
    nagi:     { label: "Nagi" },
    shidou:   { label: "Shidou" },
    barou:    { label: "Barou" },
    hiori:    { label: "Hiori" },
    kaiser:   { label: "Kaiser" },
    lorenzo:  { label: "Don Lorenzo" },
    aiku:     { label: "Aiku" },
    yukimiya: { label: "Yukimiya" },
    kiyora:   { label: "Kiyora" },
    bachira:  { label: "Bachira" },
    karasu:   { label: "Karasu" },
    kunigami: { label: "Kunigami" }
};

const AUDIO_CLIPS = {
    sae:      "audio/sae.mp3",
    isagi:    "audio/isagi.mp3",
    rin:      "audio/rin.mp3",
    nagi:     "audio/nagi.mp3",
    shidou:   "audio/shidou.mp3",
    barou:    "audio/barou.mp3",
    hiori:    "audio/hiori.mp3",
    kaiser:   "audio/kaiser.mp3",
    lorenzo:  "audio/lorenzo.mp3",
    aiku:     "audio/aiku.mp3",
    yukimiya: "audio/yukimiya.mp3",
    kiyora:   "audio/kiyora.mp3",
    bachira:  "audio/bachira.mp3",
    karasu:   "audio/karasu.mp3",
    kunigami: "audio/kunigami.mp3"
};

const FLOW_SYMBOLS = {
    sae:      ["10", "11", "01", "π", "∑", "Δ", "99%"],
    isagi:    ["🧩", "MV", "0→1", "✦", "◈"],
    rin:      ["漩", "◈", "⚡", "∞", "✖"],
    nagi:     ["☠", "☁", "zzz", "◇"],
    shidou:   ["⚡", "♥", "★", "☄"],
    barou:    ["♛", "⚡", "13", "🔥"],
    hiori:    ["❄", "✦", "24", "◈"],
    kaiser:   ["🌹", "♔", "✦", "💎"],
    lorenzo:  ["$", "♠", "777", "🦷"],
    aiku:     ["🐍", "◈", "≈", "❖"],
    yukimiya: ["☀", "✦", "◎", "❖"],
    kiyora:   ["⟲", "▲", "◆", "⚡"],
    bachira:  ["🐝", "👾", "✎", "★"],
    karasu:   ["🪶", "☾", "✖", "◈"],
    kunigami: ["🔥", "⚔", "50", "✦"]
};

let currentUser = null;
try {
    currentUser = JSON.parse(localStorage.getItem(SESSION_KEY));
} catch {
    currentUser = null;
}

if (!currentUser) {
    window.location.href = "Html.html";
} else {
    const nameEl = document.getElementById("welcome-user");
    const emailEl = document.getElementById("user-email");
    if (nameEl) nameEl.textContent = currentUser.username;
    if (emailEl) emailEl.textContent = currentUser.email;
}

const userKey = currentUser ? currentUser.email : "guest";
const AVATAR_KEY = `bluelock_avatar_${userKey}`;
const THEME_KEY = `bluelock_theme_${userKey}`;
const VOICE_KEY = `bluelock_voice_${userKey}`;

// Flow Particle Engine (Performance-tuned for integrated graphics)
const flowCanvas = document.getElementById("flow-canvas");
const flowCtx = flowCanvas ? flowCanvas.getContext("2d", { alpha: true }) : null;
let currentFlowTheme = localStorage.getItem(THEME_KEY) || "barou";
let flowParticles = [];
let flowPulse = 0;
let flowRafId = null;
let lastFlowTime = 0;
const FLOW_FRAME_MS = 1000 / 30;

function resizeFlowCanvas() {
    if (!flowCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = window.innerWidth;
    const h = window.innerHeight;
    flowCanvas.width = Math.floor(w * dpr);
    flowCanvas.height = Math.floor(h * dpr);
    if (flowCtx) {
        flowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
}

function createFlowParticle(theme, randomY = false) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const symbols = FLOW_SYMBOLS[theme] || FLOW_SYMBOLS.barou;
    const upward = theme === "nagi" || theme === "barou" || theme === "kunigami";
    return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : (upward ? h + 24 : -24),
        vx: theme === "kaiser" ? 1.5 + Math.random() * 1.4
          : theme === "shidou" || theme === "kiyora" ? (Math.random() - 0.5) * 4.8
          : theme === "aiku" ? Math.sin(Math.random() * Math.PI * 2) * 1.8
          : (Math.random() - 0.5) * 1.1,
        vy: upward ? -(1.4 + Math.random() * 2.5) : 1.5 + Math.random() * 3.4,
        size: 12 + Math.random() * 15,
        alpha: 0.35 + Math.random() * 0.6,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.06,
        phase: Math.random() * Math.PI * 2,
        glyph: symbols[Math.floor(Math.random() * symbols.length)]
    };
}

function setFlowTheme(theme) {
    currentFlowTheme = VOICE_PROFILES[theme] ? theme : "barou";
    flowParticles = [];
    flowPulse = 1;
    const w = window.innerWidth;
    const count = w < 700 ? 18 : w < 1280 ? 28 : 36;
    for (let i = 0; i < count; i++) {
        flowParticles.push(createFlowParticle(currentFlowTheme, true));
    }
}

function drawFlowFrame(now = 0) {
    if (!flowCtx || !flowCanvas) return;

    if (document.hidden) {
        flowRafId = null;
        return;
    }

    if (now - lastFlowTime >= FLOW_FRAME_MS) {
        lastFlowTime = now;
        const w = window.innerWidth;
        const h = window.innerHeight;
        flowCtx.clearRect(0, 0, w, h);

        if (flowPulse > 0.03) {
            flowCtx.save();
            flowCtx.globalAlpha = flowPulse * 0.4;
            flowCtx.strokeStyle = getComputedStyle(document.body).getPropertyValue("--accent").trim() || "#f59e0b";
            flowCtx.lineWidth = 3;
            flowCtx.beginPath();
            flowCtx.arc(w / 2, h / 2, (1 - flowPulse) * Math.max(w, h) * 0.55, 0, Math.PI * 2);
            flowCtx.stroke();
            flowCtx.restore();
            flowPulse *= 0.9;
        }

        flowCtx.textBaseline = "alphabetic";
        for (let i = 0; i < flowParticles.length; i++) {
            const p = flowParticles[i];
            p.phase += 0.05;
            p.x += p.vx + (currentFlowTheme === "aiku" ? Math.cos(p.phase) * 1.4 : 0);
            p.y += p.vy;
            p.rot += p.vRot;

            flowCtx.save();
            flowCtx.globalAlpha = p.alpha;

            if (currentFlowTheme === "sae") {
                flowCtx.strokeStyle = "rgba(45, 226, 230, 0.22)";
                flowCtx.lineWidth = 1.2;
                flowCtx.beginPath();
                flowCtx.moveTo(p.x + p.size * 0.45, p.y - p.size * 1.3);
                flowCtx.lineTo(p.x + p.size * 0.45, p.y - 4);
                flowCtx.stroke();

                flowCtx.fillStyle = i % 4 === 0 ? "#ff2e63" : "#2de2e6";
                flowCtx.font = `800 ${Math.round(p.size)}px "Chakra Petch", monospace`;
                flowCtx.fillText(p.glyph, p.x, p.y);
            } else if (currentFlowTheme === "isagi") {
                flowCtx.translate(p.x, p.y);
                flowCtx.rotate(p.rot);
                flowCtx.strokeStyle = "#38bdf8";
                flowCtx.lineWidth = 2;
                flowCtx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size);
                flowCtx.fillStyle = "#bae6fd";
                flowCtx.font = `700 ${Math.round(p.size * 0.6)}px "Chakra Petch", sans-serif`;
                flowCtx.fillText(p.glyph, -p.size * 0.35, p.size * 0.2);
            } else if (currentFlowTheme === "rin") {
                flowCtx.strokeStyle = "#2dd4bf";
                flowCtx.lineWidth = 2;
                flowCtx.beginPath();
                flowCtx.arc(p.x, p.y, p.size * 0.65, p.rot, p.rot + Math.PI * 1.5);
                flowCtx.stroke();
            } else if (currentFlowTheme === "nagi") {
                flowCtx.fillStyle = "#e2e8f0";
                flowCtx.font = `700 ${Math.round(p.size * 1.1)}px sans-serif`;
                flowCtx.fillText(p.glyph, p.x, p.y);
            } else if (currentFlowTheme === "shidou") {
                flowCtx.strokeStyle = i % 2 === 0 ? "#f472b6" : "#c026d3";
                flowCtx.lineWidth = 2.6;
                flowCtx.beginPath();
                flowCtx.moveTo(p.x, p.y);
                flowCtx.lineTo(p.x - p.vx * 7, p.y - p.vy * 7);
                flowCtx.stroke();
            } else if (currentFlowTheme === "barou") {
                flowCtx.fillStyle = i % 3 === 0 ? "#f59e0b" : "#fb7185";
                flowCtx.font = `800 ${Math.round(p.size * 1.15)}px "Chakra Petch", sans-serif`;
                flowCtx.fillText(p.glyph, p.x, p.y);
            } else if (currentFlowTheme === "hiori") {
                flowCtx.fillStyle = i % 3 === 0 ? "#f0f9ff" : "#7dd3fc";
                flowCtx.font = `800 ${Math.round(p.size * 1.1)}px "Chakra Petch", sans-serif`;
                flowCtx.fillText(p.glyph, p.x, p.y);
            } else if (currentFlowTheme === "kaiser") {
                flowCtx.translate(p.x, p.y);
                flowCtx.rotate(p.rot);
                flowCtx.fillStyle = i % 3 === 0 ? "#fbbf24" : "#60a5fa";
                flowCtx.font = `700 ${Math.round(p.size * 1.1)}px sans-serif`;
                flowCtx.fillText(p.glyph, -p.size * 0.4, p.size * 0.35);
            } else if (currentFlowTheme === "lorenzo") {
                flowCtx.fillStyle = i % 3 === 0 ? "#facc15" : "#a3e635";
                flowCtx.font = `800 ${Math.round(p.size * 1.1)}px "Chakra Petch", monospace`;
                flowCtx.fillText(p.glyph, p.x, p.y);
            } else if (currentFlowTheme === "aiku") {
                flowCtx.strokeStyle = "#34d399";
                flowCtx.lineWidth = 2;
                flowCtx.beginPath();
                flowCtx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
                flowCtx.stroke();
                flowCtx.fillStyle = "#a7f3d0";
                flowCtx.font = `700 ${Math.round(p.size * 0.65)}px sans-serif`;
                flowCtx.fillText(p.glyph, p.x - 7, p.y + 5);
            } else if (currentFlowTheme === "yukimiya") {
                flowCtx.fillStyle = i % 2 === 0 ? "#fb923c" : "#38bdf8";
                flowCtx.font = `800 ${Math.round(p.size * 1.15)}px sans-serif`;
                flowCtx.fillText(p.glyph, p.x, p.y);
            } else if (currentFlowTheme === "kiyora") {
                flowCtx.translate(p.x, p.y);
                flowCtx.rotate(p.rot * 2.2);
                flowCtx.fillStyle = i % 3 === 0 ? "#f59e0b" : "#a78bfa";
                flowCtx.font = `800 ${Math.round(p.size)}px sans-serif`;
                flowCtx.fillText(p.glyph, -p.size * 0.4, p.size * 0.35);
            } else if (currentFlowTheme === "bachira") {
                flowCtx.fillStyle = i % 3 === 0 ? "#fb923c" : "#facc15";
                flowCtx.font = `800 ${Math.round(p.size * 1.15)}px sans-serif`;
                flowCtx.fillText(p.glyph, p.x, p.y);
            } else if (currentFlowTheme === "karasu") {
                flowCtx.fillStyle = i % 3 === 0 ? "#e9d5ff" : "#c084fc";
                flowCtx.font = `800 ${Math.round(p.size * 1.15)}px sans-serif`;
                flowCtx.fillText(p.glyph, p.x, p.y);
            } else if (currentFlowTheme === "kunigami") {
                flowCtx.fillStyle = i % 2 === 0 ? "#ff6b2b" : "#fb923c";
                flowCtx.font = `800 ${Math.round(p.size * 1.15)}px sans-serif`;
                flowCtx.fillText(p.glyph, p.x, p.y);
            }

            flowCtx.restore();

            if (p.y > h + 40 || p.y < -40 || p.x > w + 40 || p.x < -40) {
                flowParticles[i] = createFlowParticle(currentFlowTheme, false);
            }
        }
    }

    flowRafId = requestAnimationFrame(drawFlowFrame);
}

let resizeTimer = null;
resizeFlowCanvas();
setFlowTheme(currentFlowTheme);
window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        resizeFlowCanvas();
        setFlowTheme(currentFlowTheme);
    }, 150);
});
document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !flowRafId) {
        flowRafId = requestAnimationFrame(drawFlowFrame);
    }
});
flowRafId = requestAnimationFrame(drawFlowFrame);

// Profile Photo from Gallery
const avatarInput = document.getElementById("avatar-file-input");
const navAvatarImg = document.getElementById("nav-avatar-img");
const navAvatarFallback = document.getElementById("nav-avatar-fallback");
const heroAvatarImg = document.getElementById("hero-avatar-img");
const heroAvatarFallback = document.getElementById("hero-avatar-fallback");
const removeAvatarBtn = document.getElementById("remove-avatar-btn");

function renderAvatar(dataUrl) {
    const initial = (currentUser?.username || "?").charAt(0).toUpperCase();
    if (navAvatarFallback) navAvatarFallback.textContent = initial;

    if (dataUrl) {
        if (navAvatarImg) { navAvatarImg.src = dataUrl; navAvatarImg.hidden = false; }
        if (navAvatarFallback) navAvatarFallback.hidden = true;
        if (heroAvatarImg) { heroAvatarImg.src = dataUrl; heroAvatarImg.hidden = false; }
        if (heroAvatarFallback) heroAvatarFallback.hidden = true;
    } else {
        if (navAvatarImg) { navAvatarImg.hidden = true; navAvatarImg.removeAttribute("src"); }
        if (navAvatarFallback) navAvatarFallback.hidden = false;
        if (heroAvatarImg) { heroAvatarImg.hidden = true; heroAvatarImg.removeAttribute("src"); }
        if (heroAvatarFallback) heroAvatarFallback.hidden = false;
    }
}

renderAvatar(localStorage.getItem(AVATAR_KEY));

if (avatarInput) {
    avatarInput.addEventListener("change", () => {
        const file = avatarInput.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const result = String(reader.result || "");
            try {
                localStorage.setItem(AVATAR_KEY, result);
                renderAvatar(result);
            } catch {
                alert("Image is too large for browser storage. Pick a smaller photo.");
            }
        };
        reader.readAsDataURL(file);
    });
}

if (removeAvatarBtn) {
    removeAvatarBtn.addEventListener("click", () => {
        localStorage.removeItem(AVATAR_KEY);
        renderAvatar(null);
    });
}

// Theme & Voice Settings
const themeLabel = document.getElementById("active-theme-label");
const voiceLabel = document.getElementById("active-voice-label");
const speakerTag = document.getElementById("speaker-tag");
const voiceSelect = document.getElementById("voice-actor-select");
const voiceStatus = document.getElementById("voice-status");

function applyTheme(theme) {
    const valid = VOICE_PROFILES[theme] ? theme : "barou";
    document.body.setAttribute("data-theme", valid);
    localStorage.setItem(THEME_KEY, valid);
    if (themeLabel) themeLabel.textContent = VOICE_PROFILES[valid].label;

    document.querySelectorAll(".theme-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.theme === valid);
    });

    setFlowTheme(valid);
}

function applyVoice(voice) {
    const valid = VOICE_PROFILES[voice] ? voice : "barou";
    localStorage.setItem(VOICE_KEY, valid);
    if (voiceSelect) voiceSelect.value = valid;
    if (voiceLabel) voiceLabel.textContent = VOICE_PROFILES[valid].label;
    if (speakerTag) speakerTag.textContent = `EGO SYSTEM // ${VOICE_PROFILES[valid].label.toUpperCase()}`;
}

applyTheme(localStorage.getItem(THEME_KEY) || "barou");
applyVoice(localStorage.getItem(VOICE_KEY) || "barou");

document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.theme));
});

if (voiceSelect) {
    voiceSelect.addEventListener("change", () => applyVoice(voiceSelect.value));
}

const promptMessage = "What do you want to know about?";
let activeAudio = null;

function speakPrompt() {
    const key = localStorage.getItem(VOICE_KEY) || "barou";
    const profile = VOICE_PROFILES[key] || VOICE_PROFILES.barou;
    const clipPath = AUDIO_CLIPS[key];

    if (activeAudio) {
        activeAudio.pause();
        activeAudio.currentTime = 0;
    }

    if (clipPath) {
        activeAudio = new Audio(clipPath);
        activeAudio.onplay = () => {
            if (voiceStatus) voiceStatus.textContent = `Playing ${profile.label} voice clip...`;
        };
        activeAudio.onended = () => {
            if (voiceStatus) voiceStatus.textContent = "Placeholder mode — input is ready for later.";
        };
        activeAudio.onerror = () => {
            if (voiceStatus) voiceStatus.textContent = `Missing ${clipPath} — add the file to play ${profile.label}.`;
        };
        activeAudio.play().catch(() => {
            if (voiceStatus) voiceStatus.textContent = "Tap Speak or Test Voice to allow audio playback.";
        });
    }
}

const testVoiceBtn = document.getElementById("test-voice-btn");
const replayVoiceBtn = document.getElementById("replay-voice-btn");
if (testVoiceBtn) testVoiceBtn.addEventListener("click", speakPrompt);
if (replayVoiceBtn) replayVoiceBtn.addEventListener("click", speakPrompt);

// Log out
const logoutBtn = document.getElementById("logout-btn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem(SESSION_KEY);
        window.location.href = "Html.html";
    });
}

// Info section "..." -> typewriter prompt -> voice read
const typingDots = document.getElementById("typing-dots");
const questionBubble = document.getElementById("question-bubble");
const typewriterText = document.getElementById("typewriter-text");

setTimeout(() => {
    if (typingDots) typingDots.style.display = "none";
    if (questionBubble) questionBubble.classList.add("show");

    let index = 0;
    const timer = setInterval(() => {
        if (typewriterText) typewriterText.textContent += promptMessage.charAt(index);
        index++;
        if (index >= promptMessage.length) {
            clearInterval(timer);
            speakPrompt();
        }
    }, 45);
}, 1800);

document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
        document.querySelectorAll(".nav-link").forEach((l) => l.classList.remove("active"));
        link.classList.add("active");
    });
});

// Info // Ego Terminal submit + secret code gate + character redirects
const infoForm = document.getElementById("info-form");
const infoInput = document.getElementById("info-input");

if (infoForm) {
    infoForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const raw = infoInput ? infoInput.value.trim() : "";
        if (!raw) return;

        if (raw === SECRET_CODE) {
            sessionStorage.setItem(SECRET_UNLOCK_KEY, "1");
            if (voiceStatus) voiceStatus.textContent = "EGO OVERRIDE ACCEPTED // OPENING SECRET ROUTE...";
            infoInput.value = "";
            window.location.href = SECRET_PAGE;
            return;
        }

        const q = raw.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, " ").trim();

        if (q === "sae" || q === "sae itoshi" || q === "itoshi sae") {
            if (voiceStatus) voiceStatus.textContent = "EGO LOCK // OPENING SAE ITOSHI SHRINE...";
            infoInput.value = "";
            window.location.href = `sae.html?q=${encodeURIComponent(raw)}`;
            return;
        }

        if (q === "don" || q === "don lorenzo" || q === "lorenzo" || q === "don-lorenzo") {
            if (voiceStatus) voiceStatus.textContent = "EGO LOCK // OPENING DON LORENZO SHRINE...";
            infoInput.value = "";
            window.location.href = `don.html?q=${encodeURIComponent(raw)}`;
            return;
        }

        if (q === "isagi" || q === "yoichi isagi" || q === "isagi yoichi") {
            if (voiceStatus) voiceStatus.textContent = "EGO LOCK // OPENING YOICHI ISAGI SHRINE...";
            infoInput.value = "";
            window.location.href = `isagi1.html?q=${encodeURIComponent(raw)}`;
            return;
        }

        if (q === "bachira" || q === "meguru bachira" || q === "bee") {
            if (voiceStatus) voiceStatus.textContent = "EGO LOCK // OPENING MEGURU BACHIRA SHRINE...";
            infoInput.value = "";
            window.location.href = `bachira.html?q=${encodeURIComponent(raw)}`;
            return;
        }

        if (q === "kaiser" || q === "michael kaiser" || q === "emperor") {
            if (voiceStatus) voiceStatus.textContent = "EGO LOCK // OPENING MICHAEL KAISER SHRINE...";
            infoInput.value = "";
            window.location.href = `Kaiser.html?q=${encodeURIComponent(raw)}`;
            return;
        }

        if (q === "barou" || q === "shoei barou" || q === "king") {
            if (voiceStatus) voiceStatus.textContent = "EGO LOCK // OPENING SHOEI BAROU SHRINE...";
            infoInput.value = "";
            window.location.href = `barou.html?q=${encodeURIComponent(raw)}`;
            return;
        }

        if (q === "hiori" || q === "yo hiori") {
            if (voiceStatus) voiceStatus.textContent = "EGO LOCK // OPENING YO HIORI SHRINE...";
            infoInput.value = "";
            window.location.href = `hiori.html?q=${encodeURIComponent(raw)}`;
            return;
        }

        if (voiceStatus) {
            voiceStatus.textContent = `Logged query: "${raw}" — placeholder mode (input is ready for later).`;
        }
        if (infoInput) infoInput.value = "";
    });
}

// Match Up Random Team Divider + 3-2-1 Countdown
const namesTextarea = document.getElementById("player-names-input");
const playerCountEl = document.getElementById("player-count");
const rollTeamsBtn = document.getElementById("roll-teams-btn");
const clearNamesBtn = document.getElementById("clear-names-btn");
const fairnessWarning = document.getElementById("fairness-warning");
const fairnessText = document.getElementById("fairness-text");
const continueOddBtn = document.getElementById("continue-odd-btn");
const rollStage = document.getElementById("roll-stage");
const orbitTrack = document.getElementById("orbit-track");
const countdownNum = document.getElementById("countdown-num");
const teamsOutput = document.getElementById("teams-output");
const teamAList = document.getElementById("team-a-list");
const teamBList = document.getElementById("team-b-list");
const teamACount = document.getElementById("team-a-count");
const teamBCount = document.getElementById("team-b-count");

let isRolling = false;

function parsePlayers() {
    if (!namesTextarea) return [];
    return namesTextarea.value.split(/[\n,]+/).map((n) => n.trim()).filter(Boolean);
}

function updatePlayerCount() {
    if (playerCountEl) playerCountEl.textContent = parsePlayers().length;
}

function shuffleArray(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function triggerCountdownBeat(value, isFinalBeat) {
    if (!countdownNum) return;
    countdownNum.textContent = value;
    countdownNum.classList.remove("countdown-pop");
    void countdownNum.offsetWidth;
    countdownNum.classList.add("countdown-pop");
    if (orbitTrack) orbitTrack.classList.toggle("fast-spin", isFinalBeat);
}

function renderTeamList(targetEl, players) {
    if (!targetEl) return;
    targetEl.innerHTML = players
        .map((name) => `<li>${name}</li>`)
        .join("");
}

function startRollingTeams(players) {
    if (isRolling) return;
    isRolling = true;

    if (fairnessWarning) fairnessWarning.hidden = true;
    if (teamsOutput) teamsOutput.hidden = true;

    if (orbitTrack && rollStage) {
        orbitTrack.innerHTML = "";
        orbitTrack.classList.remove("fast-spin");
        const step = 360 / players.length;
        players.forEach((name, idx) => {
            const chip = document.createElement("div");
            chip.className = "orbit-chip";
            chip.textContent = name;
            chip.style.setProperty("--angle", `${idx * step}deg`);
            orbitTrack.appendChild(chip);
        });
        rollStage.hidden = false;
    }

    triggerCountdownBeat("3", false);
    setTimeout(() => triggerCountdownBeat("2", false), 750);
    setTimeout(() => triggerCountdownBeat("1", true), 1500);
    setTimeout(() => {
        const shuffled = shuffleArray(players);
        const mid = Math.ceil(shuffled.length / 2);
        const teamA = shuffled.slice(0, mid);
        const teamB = shuffled.slice(mid);

        renderTeamList(teamAList, teamA);
        renderTeamList(teamBList, teamB);
        if (teamACount) teamACount.textContent = `${teamA.length}P`;
        if (teamBCount) teamBCount.textContent = `${teamB.length}P`;

        if (rollStage) rollStage.hidden = true;
        if (teamsOutput) teamsOutput.hidden = false;
        isRolling = false;
    }, 2250);
}

function handleRollRequest(forceOdd = false) {
    const players = parsePlayers();
    if (players.length < 2) {
        if (fairnessWarning && fairnessText) {
            fairnessText.textContent = "Enter at least 2 players to roll teams.";
            fairnessWarning.hidden = false;
        }
        if (continueOddBtn) continueOddBtn.hidden = true;
        return;
    }

    if (!forceOdd && players.length % 2 !== 0) {
        if (fairnessWarning && fairnessText) {
            fairnessText.textContent = `Odd player count (${players.length}). Teams will be uneven.`;
            fairnessWarning.hidden = false;
        }
        if (continueOddBtn) continueOddBtn.hidden = false;
        return;
    }

    startRollingTeams(players);
}

if (namesTextarea) {
    namesTextarea.addEventListener("input", updatePlayerCount);
    updatePlayerCount();
}

if (rollTeamsBtn) rollTeamsBtn.addEventListener("click", () => handleRollRequest(false));
if (continueOddBtn) continueOddBtn.addEventListener("click", () => handleRollRequest(true));

if (clearNamesBtn) {
    clearNamesBtn.addEventListener("click", () => {
        if (namesTextarea) namesTextarea.value = "";
        if (fairnessWarning) fairnessWarning.hidden = true;
        if (rollStage) rollStage.hidden = true;
        if (teamsOutput) teamsOutput.hidden = true;
        updatePlayerCount();
    });
}

// Friends & Direct Chat (localStorage multi-account)
const FRIENDS_DATA_KEY = "bluelock_friends_requests";
const CHATS_DATA_KEY = "bluelock_direct_chats";

const friendAddForm = document.getElementById("friend-add-form");
const friendSearchInput = document.getElementById("friend-search-input");
const friendStatusEl = document.getElementById("friend-status");
const incomingListEl = document.getElementById("incoming-requests-list");
const sentListEl = document.getElementById("sent-requests-list");
const friendsListEl = document.getElementById("friends-list");
const incomingCountEl = document.getElementById("incoming-count");
const sentCountEl = document.getElementById("sent-count");
const friendsCountEl = document.getElementById("friends-count");

const chatPartnerNameEl = document.getElementById("chat-partner-name");
const chatStateEl = document.getElementById("chat-state");
const chatMessagesEl = document.getElementById("chat-messages");
const chatFormEl = document.getElementById("chat-form");
const chatInputEl = document.getElementById("chat-input");
const chatSendBtnEl = document.getElementById("chat-send-btn");

let activeChatEmail = null;

function normalizeId(val) {
    return String(val || "").trim().toLowerCase();
}

function loadFriendRequests() {
    try {
        return JSON.parse(localStorage.getItem(FRIENDS_DATA_KEY)) || [];
    } catch {
        return [];
    }
}

function saveFriendRequests(list) {
    localStorage.setItem(FRIENDS_DATA_KEY, JSON.stringify(list));
}

function loadChats() {
    try {
        return JSON.parse(localStorage.getItem(CHATS_DATA_KEY)) || {};
    } catch {
        return {};
    }
}

function saveChats(data) {
    localStorage.setItem(CHATS_DATA_KEY, JSON.stringify(data));
}

function getChatKey(emailA, emailB) {
    return [normalizeId(emailA), normalizeId(emailB)].sort().join("__");
}

function getMyEmail() {
    return normalizeId(currentUser?.email || "guest");
}

function getMyName() {
    return currentUser?.username || "Striker";
}

function setFriendStatus(msg) {
    if (friendStatusEl) friendStatusEl.textContent = msg;
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function renderSocialLists() {
    if (!incomingListEl || !sentListEl || !friendsListEl) return;
    const me = getMyEmail();
    const requests = loadFriendRequests();

    const incoming = requests.filter((r) => r.status === "pending" && r.to === me);
    const sent = requests.filter((r) => r.status === "pending" && r.from === me);
    const accepted = requests.filter(
        (r) => r.status === "accepted" && (r.from === me || r.to === me)
    );

    if (incomingCountEl) incomingCountEl.textContent = incoming.length;
    if (sentCountEl) sentCountEl.textContent = sent.length;
    if (friendsCountEl) friendsCountEl.textContent = accepted.length;

    incomingListEl.innerHTML = incoming.length
        ? incoming
              .map(
                  (r) => `
            <li class="social-item">
                <div class="social-item-meta">
                    <span class="social-item-name">${escapeHtml(r.fromName || r.from)}</span>
                    <span class="social-item-sub">${escapeHtml(r.from)}</span>
                </div>
                <div class="social-actions">
                    <button type="button" class="mini-btn accept" data-action="accept" data-id="${escapeHtml(r.id)}">Accept</button>
                    <button type="button" class="mini-btn decline" data-action="decline" data-id="${escapeHtml(r.id)}">Decline</button>
                </div>
            </li>`
              )
              .join("")
        : `<li class="social-empty">No incoming requests.</li>`;

    sentListEl.innerHTML = sent.length
        ? sent
              .map(
                  (r) => `
            <li class="social-item">
                <div class="social-item-meta">
                    <span class="social-item-name">${escapeHtml(r.toName || r.to)}</span>
                    <span class="social-item-sub">Pending...</span>
                </div>
                <button type="button" class="mini-btn decline" data-action="cancel" data-id="${escapeHtml(r.id)}">Cancel</button>
            </li>`
              )
              .join("")
        : `<li class="social-empty">No sent requests.</li>`;

    friendsListEl.innerHTML = accepted.length
        ? accepted
              .map((r) => {
                  const otherEmail = r.from === me ? r.to : r.from;
                  const otherName = r.from === me ? r.toName || r.to : r.fromName || r.from;
                  const isActive = otherEmail === activeChatEmail;
                  return `
            <li class="social-item ${isActive ? "active" : ""}">
                <div class="social-item-meta">
                    <span class="social-item-name">${escapeHtml(otherName)}</span>
                    <span class="social-item-sub">${escapeHtml(otherEmail)}</span>
                </div>
                <button type="button" class="mini-btn" data-action="chat" data-email="${escapeHtml(otherEmail)}" data-name="${escapeHtml(otherName)}">Chat</button>
            </li>`;
              })
              .join("")
        : `<li class="social-empty">No friends yet. Send a request above!</li>`;
}

function renderChatMessages() {
    if (!chatMessagesEl) return;
    if (!activeChatEmail) {
        chatMessagesEl.innerHTML = `<p class="chat-empty">Accept a friend request and pick a striker on the left to start chatting.</p>`;
        return;
    }

    const me = getMyEmail();
    const chats = loadChats();
    const key = getChatKey(me, activeChatEmail);
    const messages = chats[key] || [];

    if (!messages.length) {
        chatMessagesEl.innerHTML = `<p class="chat-empty">No messages yet. Say hi!</p>`;
        return;
    }

    chatMessagesEl.innerHTML = messages
        .map((m) => {
            const cls = m.from === me ? "me" : "them";
            return `
            <div class="msg-bubble ${cls}">
                <div>${escapeHtml(m.text)}</div>
                <span class="msg-time">${escapeHtml(m.time || "")}</span>
            </div>`;
        })
        .join("");

    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
}

function openChat(email, name) {
    activeChatEmail = normalizeId(email);
    if (chatPartnerNameEl) chatPartnerNameEl.textContent = name || activeChatEmail;
    if (chatStateEl) chatStateEl.textContent = "CONNECTED";
    if (chatInputEl) {
        chatInputEl.disabled = false;
        chatInputEl.focus();
    }
    if (chatSendBtnEl) chatSendBtnEl.disabled = false;
    renderSocialLists();
    renderChatMessages();
}

friendAddForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = friendSearchInput?.value.trim() || "";
    const target = normalizeId(raw);
    const me = getMyEmail();

    if (!target) return;
    if (target === me || target === normalizeId(getMyName())) {
        setFriendStatus("You cannot send a friend request to yourself.");
        return;
    }

    const requests = loadFriendRequests();
    const existing = requests.find(
        (r) =>
            (r.from === me && r.to === target) ||
            (r.from === target && r.to === me)
    );

    if (existing) {
        if (existing.status === "accepted") {
            setFriendStatus(`You are already friends with ${raw}.`);
        } else {
            setFriendStatus(`A friend request with ${raw} is already pending.`);
        }
        return;
    }

    requests.push({
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        from: me,
        fromName: getMyName(),
        to: target,
        toName: raw,
        status: "pending"
    });
    saveFriendRequests(requests);
    if (friendSearchInput) friendSearchInput.value = "";
    setFriendStatus(`Friend request sent to ${raw}!`);
    renderSocialLists();
});

document.getElementById("friends")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id;

    if (action === "chat") {
        openChat(btn.dataset.email, btn.dataset.name);
        return;
    }

    const requests = loadFriendRequests();
    const idx = requests.findIndex((r) => r.id === id);
    if (idx === -1) return;

    if (action === "accept") {
        requests[idx].status = "accepted";
        requests[idx].toName = getMyName();
        saveFriendRequests(requests);
        setFriendStatus(`Accepted friend request from ${requests[idx].fromName || requests[idx].from}!`);
    } else if (action === "decline" || action === "cancel") {
        requests.splice(idx, 1);
        saveFriendRequests(requests);
        setFriendStatus(action === "decline" ? "Friend request declined." : "Friend request canceled.");
    }

    renderSocialLists();
});

chatFormEl?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!activeChatEmail) return;
    const text = chatInputEl?.value.trim() || "";
    if (!text) return;

    const me = getMyEmail();
    const chats = loadChats();
    const key = getChatKey(me, activeChatEmail);
    if (!chats[key]) chats[key] = [];

    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    chats[key].push({ from: me, text, time });
    saveChats(chats);

    if (chatInputEl) chatInputEl.value = "";
    renderChatMessages();
});

window.addEventListener("storage", (e) => {
    if (e.key === FRIENDS_DATA_KEY) renderSocialLists();
    if (e.key === CHATS_DATA_KEY) renderChatMessages();
});

renderSocialLists();
renderChatMessages();