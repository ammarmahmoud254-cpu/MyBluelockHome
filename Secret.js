const overlay = document.getElementById("unlock-overlay");
const lockIcon = document.getElementById("lock-icon");
const shell = document.getElementById("dossier-shell");

setTimeout(() => {
    if (lockIcon) {
        lockIcon.textContent = "🔓";
        lockIcon.classList.add("unlocked");
    }
}, 650);

setTimeout(() => {
    if (overlay) overlay.classList.add("fade-out");
    if (shell) shell.classList.add("visible");
}, 1650);

setTimeout(() => {
    if (overlay) overlay.remove();
}, 2300);

const relockBtn = document.getElementById("relock-btn");
if (relockBtn) {
    relockBtn.addEventListener("click", () => {
        sessionStorage.removeItem("bluelock_secret_unlocked");
        window.location.href = "Page2.html";
    });
}

// Malek Tribute: Continuous 7-Part MP3 Relay + Mobile Auto-Follow Letter Reveal
const MALEK_TEXT =
    "Malek is for me is an isagi Yoichi not because he is pro of anything but he is the only one who understand me and that's why i love him more than anyone in our group,at first sight when i met malek i hated him and wanted him to leave the group before he even say anything but everything changes when i starts talking to him and found out all the group always fighting for him i decided to be his side not because he is alone or this shit no... because.... i felt comfortable with him like i felt he is the only one who manage to feel what i have been through all my life , i never laughed on my life more than i did with him, he is really one of my best best friends i have ever had even when he is not in the same age as iam .. i met worst people at the same age as me but he is still the best of them all even if you brings everyone but i will always choose him even if he hates me, let him but i wont hate him, mabye he loves people more than me and i will give him that and am not sad at all but i always regret what i made to him, i always messed up when i love someone so much.. i lost my gf and some all people including him.. i wish i could stop myself one day... if he wont come back like the malek or the isagi i know i will wait for him even if it takes forever even if it takes 30 years old of my age i will always wait for him and will always save him a place with the isagi i know because no isagi player will never replace him like the isagi i know... he wasn't just isagi.. i kept seeing him in every main character he loves like naruto/midorya/isagi/Spiderman-TOM HOLLAND/Sonic/and more i dont know more to be honest; but the main anime character i see him more is isagi that's whu i made isagi: i just wanted to sau.. im sorry for what i did.. i hate hurting you";

const DEFAULT_MP3_CHAIN = [
    { label: "Part 1", src: "Isagi'voices/Isagi-Yoichi-2026-12-29-23-20-Malek-is-for-me-is-an-isagi-Yoichi-not-because-h.mp3" },
    { label: "Part 2", src: "Isagi'voices/Isagi-Yoichi-2026-12-29-23-22-he-is-the-only-one-who-manage-to-feel-what-i-hav.mp3" },
    { label: "Part 3", src: "Isagi'voices/Isagi-Yoichi-2026-12-29-23-25-but-i-always-regret-what-i-made-to-him,-i-always.mp3" },
    { label: "Part 4", src: "Isagi'voices/Isagi-Yoichi-2026-12-29-23-42-i-kept-seeing-him-in-every-main-character-he-lov.mp3" },
    { label: "Part 5", src: "Isagi'voices/Isagi-Yoichi-2026-12-29-23-44-you-know-so-damn-well-that-i-hate-people-who-thr.mp3" },
    { label: "Part 6", src: "Isagi'voices/Isagi-Yoichi-2026-12-29-23-46-if-they-hates-you-i-dont-i-never-i-dont-hate-peo.mp3" },
    { label: "Part 7", src: "Isagi'voices/Isagi-Yoichi-2026-12-29-23-46-yourself-it-wont-fix-anything-just-let-me-carry.mp3" }
];

const TOTAL_PARTS = DEFAULT_MP3_CHAIN.length;
let MALEK_MP3_CHAIN = DEFAULT_MP3_CHAIN.map((item) => ({ ...item }));

const mp3Buttons = Array.from(document.querySelectorAll(".mp3-btn"));
const playButtons = [
    document.getElementById("play-tribute-btn"),
    document.getElementById("mobile-play-btn")
].filter(Boolean);
const stopButtons = [
    document.getElementById("stop-tribute-btn"),
    document.getElementById("mobile-stop-btn")
].filter(Boolean);
const followToggleBtn = document.getElementById("follow-toggle-btn");
const dockPart = document.getElementById("dock-part");
const malekStage = document.getElementById("malek-letter-stage");
const malekStatus = document.getElementById("malek-status");
const malekTime = document.getElementById("malek-time");

const malekAudio = new Audio();
malekAudio.preload = "auto";

let chainIndex = 0;
let relayToken = 0;
let isPlaying = false;
let autoFollow = true;
let malekCharSpans = [];
let revealTimer = null;
let clockTimer = null;
let revealIndex = 0;
let partDurations = new Array(TOTAL_PARTS).fill(0);

function normalizeVoicePath(rawPath) {
    let cleaned = String(rawPath || "")
        .trim()
        .replace(/\\/g, "/")
        .split("?")[0]
        .split("#")[0];

    try {
        if (/^https?:\/\//i.test(cleaned)) {
            cleaned = new URL(cleaned).pathname;
        }
    } catch {
        // Keep relative path
    }

    cleaned = cleaned.replace(/^\/+/, "");
    const idx = cleaned.toLowerCase().lastIndexOf("isagi'voices/");
    if (idx !== -1) {
        cleaned = cleaned.slice(idx);
    }
    cleaned = cleaned.replace(/^(?:isagi'voices\/)+/i, "Isagi'voices/");
    if (!cleaned.toLowerCase().startsWith("isagi'voices/")) {
        cleaned = `Isagi'voices/${cleaned}`;
    }
    return cleaned;
}

function buildAudioUrl(rawPath) {
    const cleanPath = normalizeVoicePath(rawPath);
    return new URL(encodeURI(cleanPath), window.location.href).href;
}

function formatClock(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
}

function renderMalekLetters() {
    if (!malekStage) return;
    malekStage.innerHTML = "";
    malekCharSpans = [];

    const frag = document.createDocumentFragment();
    for (const ch of MALEK_TEXT) {
        if (ch === " ") {
            frag.appendChild(document.createTextNode(" "));
            continue;
        }
        const span = document.createElement("span");
        span.className = "m-char";
        span.textContent = ch;
        frag.appendChild(span);
        malekCharSpans.push(span);
    }
    malekStage.appendChild(frag);
}

function stopRevealTimer() {
    if (revealTimer) {
        clearInterval(revealTimer);
        revealTimer = null;
    }
}

function stopClockTimer() {
    if (clockTimer) {
        clearInterval(clockTimer);
        clockTimer = null;
    }
}

function highlightActiveButton(idx) {
    mp3Buttons.forEach((btn) => {
        const btnIdx = Number(btn.dataset.mp3 || 0);
        btn.classList.toggle("active", btnIdx === idx);
    });
    if (dockPart) {
        dockPart.textContent = `Part ${idx + 1}/${MALEK_MP3_CHAIN.length}`;
    }
}

function updateClock() {
    if (!malekTime) return;
    let prior = 0;
    for (let i = 0; i < chainIndex; i++) {
        prior += partDurations[i] || 0;
    }
    const elapsed = prior + (Number.isFinite(malekAudio.currentTime) ? malekAudio.currentTime : 0);
    const total = partDurations.reduce((sum, d) => sum + (d || 0), 0);
    malekTime.textContent = `${formatClock(elapsed)} / ${formatClock(total)}`;
}

function keepStageScrolledToCurrentLetter() {
    if (!autoFollow || !malekStage || revealIndex === 0) return;
    const span = malekCharSpans[Math.min(revealIndex - 1, malekCharSpans.length - 1)];
    if (!span) return;
    const targetTop = span.offsetTop - malekStage.clientHeight * 0.55;
    if (targetTop > malekStage.scrollTop) {
        malekStage.scrollTo({ top: targetTop, behavior: "smooth" });
    }
}

function ensureRevealRunning() {
    if (revealTimer) return;

    revealTimer = setInterval(() => {
        if (!isPlaying) return;
        if (revealIndex >= malekCharSpans.length) {
            stopRevealTimer();
            return;
        }
        malekCharSpans[revealIndex].classList.add("revealed");
        revealIndex++;
        if (revealIndex % 14 === 0) {
            keepStageScrolledToCurrentLetter();
        }
    }, 24);

    if (!clockTimer) {
        clockTimer = setInterval(() => {
            if (!isPlaying) return;
            updateClock();
        }, 250);
    }
}

async function discoverVoicesFolder() {
    if (window.location.protocol === "file:") return;

    try {
        const dirUrl = new URL("Isagi'voices/", window.location.href).href;
        const res = await fetch(dirUrl);
        if (!res.ok) return;

        const html = await res.text();
        const doc = new DOMParser().parseFromString(html, "text/html");
        const hrefs = Array.from(doc.querySelectorAll("a[href]"))
            .map((a) => decodeURIComponent(a.getAttribute("href") || ""))
            .filter((h) => /\.mp3(?:$|[?#])/i.test(h))
            .map((h) => normalizeVoicePath(h));

        const unique = [...new Set(hrefs)].sort((a, b) => a.localeCompare(b));
        const isagiTracks = unique.filter((p) => /Isagi-Yoichi-2026-/i.test(p));

        if (isagiTracks.length >= TOTAL_PARTS) {
            MALEK_MP3_CHAIN = isagiTracks.slice(0, TOTAL_PARTS).map((src, i) => ({
                label: `Part ${i + 1}`,
                src
            }));
            partDurations = new Array(TOTAL_PARTS).fill(0);
            highlightActiveButton(chainIndex);
        }
    } catch {
        // Directory listing disabled; keep DEFAULT_MP3_CHAIN
    }
}

function playPart(idx, resetLetters = false) {
    relayToken += 1;
    const token = relayToken;

    chainIndex = Math.max(0, Math.min(idx, MALEK_MP3_CHAIN.length - 1));
    isPlaying = true;
    highlightActiveButton(chainIndex);

    if (resetLetters) {
        stopRevealTimer();
        revealIndex = 0;
        malekCharSpans.forEach((el) => el.classList.remove("revealed"));
        if (malekStage) malekStage.scrollTop = 0;
    }

    ensureRevealRunning();

    const part = MALEK_MP3_CHAIN[chainIndex];
    const cleanSrc = normalizeVoicePath(part.src);
    part.src = cleanSrc;

    malekAudio.pause();
    malekAudio.currentTime = 0;
    malekAudio.src = buildAudioUrl(cleanSrc);
    malekAudio.load();

    if (malekStatus) {
        malekStatus.textContent = `Playing ${part.label} (${chainIndex + 1}/${MALEK_MP3_CHAIN.length})`;
    }

    malekAudio.play().catch((err) => {
        if (token !== relayToken) return;
        if (malekStatus) {
            malekStatus.textContent = `Audio blocked/missing: ${cleanSrc} (${err?.name || "check path/server"})`;
        }
    });
}

function handlePlayClick() {
    const finishedAll = revealIndex >= malekCharSpans.length;
    playPart(finishedAll ? 0 : chainIndex, finishedAll);
}

function handleStopClick() {
    relayToken += 1;
    isPlaying = false;
    chainIndex = 0;
    revealIndex = 0;
    malekAudio.pause();
    malekAudio.currentTime = 0;
    stopRevealTimer();
    stopClockTimer();
    malekCharSpans.forEach((el) => el.classList.remove("revealed"));
    if (malekStage) malekStage.scrollTop = 0;
    highlightActiveButton(0);
    if (malekStatus) malekStatus.textContent = "Stopped";
    if (malekTime) malekTime.textContent = "0:00 / 0:00";
}

mp3Buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.mp3 || 0);
        playPart(idx, false);
        btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });
});

playButtons.forEach((btn) => btn.addEventListener("click", handlePlayClick));
stopButtons.forEach((btn) => btn.addEventListener("click", handleStopClick));

if (followToggleBtn) {
    followToggleBtn.addEventListener("click", () => {
        autoFollow = !autoFollow;
        followToggleBtn.setAttribute("aria-pressed", String(autoFollow));
        followToggleBtn.textContent = `Auto-Scroll: ${autoFollow ? "ON" : "OFF"}`;
        if (autoFollow) keepStageScrolledToCurrentLetter();
    });
}

malekAudio.addEventListener("loadedmetadata", () => {
    if (Number.isFinite(malekAudio.duration) && malekAudio.duration > 0) {
        partDurations[chainIndex] = malekAudio.duration;
        updateClock();
    }
});

malekAudio.addEventListener("ended", () => {
    if (!isPlaying) return;
    if (chainIndex + 1 < MALEK_MP3_CHAIN.length) {
        playPart(chainIndex + 1, false);
    } else {
        isPlaying = false;
        stopRevealTimer();
        stopClockTimer();
        malekCharSpans.forEach((el) => el.classList.add("revealed"));
        if (malekStatus) malekStatus.textContent = "Finished // All parts played";
        updateClock();
    }
});

malekAudio.addEventListener("error", () => {
    if (!isPlaying) return;
    const part = MALEK_MP3_CHAIN[chainIndex];
    const mediaErr = malekAudio.error?.code;
    if (chainIndex + 1 < MALEK_MP3_CHAIN.length) {
        if (malekStatus) {
            malekStatus.textContent = `Missing ${part.label} (MediaError ${mediaErr || "unknown"}) — skipping to Part ${chainIndex + 2}...`;
        }
        playPart(chainIndex + 1, false);
    } else {
        isPlaying = false;
        stopRevealTimer();
        stopClockTimer();
        if (malekStatus) {
            malekStatus.textContent = `Audio blocked/missing: ${part.src} (MediaError ${mediaErr || "unknown"})`;
        }
    }
});

renderMalekLetters();
highlightActiveButton(0);
discoverVoicesFolder();