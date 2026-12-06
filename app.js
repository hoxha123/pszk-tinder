// ============================================================================
// 1. KONFIGURÁCIÓ
// ============================================================================
const WORKER_URL = "https://pszk-tinder.szuper00.workers.dev";

const MATCH_PROBABILITY = 0.40;
const MIN_TYPING_DELAY_MS = 3000;
const MIN_INITIAL_LIKES = 1;
const MAX_INITIAL_LIKES = 6;

const BLOCK_REASONS = [
    (fn) => `🚫 ${fn} letiltott téged (Indok: túl kevés kredit).`,
    (fn) => `🚫 ${fn} törölte a match-et, mert meglátta a Neptun-átlagodat.`,
    (fn) => `🚫 ${fn} letiltott téged. Találkoztok a pót-pót-zh-n!`,
    (fn) => `🚫 ${fn} letiltott téged (Indok: hiányzó aláírás a félév végén).`,
    (fn) => `🚫 ${fn} tiltott. Inkább ülj be a következő előadására!`
];

const DATE_SCENARIOS = [
    {
        title: "Zugló Gyöngye",
        bgStyle: "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.6)), url('pics/bg_zuglo.jpg') center/cover no-repeat, radial-gradient(circle at top, #78350f, #1c1917)",
        placeSummary: "meghívtad egy italra / sörre a legendás Zugló Gyöngye egyetemi sörözőbe",
        prompt: "Hívd el a beszélgetőpartneredet egy sörre vagy fröccsre a Zugló Gyöngyébe!",
        banner: (fn) => `🎉 RANDI MEGBESZÉLVE! ${fn} meghívott a Zugló Gyöngyébe! 🍻`,
        fallback: () => `Tudod mit? Szimpatikus vagy! Ugorjunk be egy italra a Zugló Gyöngyébe! 🍻`
    },
    {
        title: "Örs vezér téri IKEA",
        bgStyle: "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.6)), url('pics/bg_ikea.jpg') center/cover no-repeat, radial-gradient(circle at top, #1d4ed8, #1e293b)",
        placeSummary: "elhívtad az Örs vezér téri IKEA-ba svéd húsgolyózni",
        prompt: "Hívd el az Örs vezér téri IKEA-ba svéd húsgolyózni!",
        banner: (fn) => `🎉 RANDI MEGBESZÉLVE! ${fn} elhívott az Örs vezér téri IKEA-ba! 🛋️`,
        fallback: () => `Mit szólnál egy IKEA-randihoz az Örsön? A svéd húsgolyóra a vendégem vagy! 🛋️`
    },
    {
        title: "Aréna Pláza Mozi",
        bgStyle: "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.6)), url('pics/bg_arena.jpg') center/cover no-repeat, radial-gradient(circle at top, #7f1d1d, #09090b)",
        placeSummary: "elhívtad egy esti mozizásra az Aréna Plázába",
        prompt: "Hívd el egy esti mozizásra az Aréna Plázába!",
        banner: (fn) => `🎉 RANDI MEGBESZÉLVE! ${fn} elhívott mozizni az Aréna Plázába! 🎬`,
        fallback: () => `Bejössz nekem! Mit szólnál egy esti mozihoz az Aréna Plázában? 🎬`
    },
    {
        title: "Üres V. előadó",
        bgStyle: "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.6)), url('pics/bg_eloado.jpg') center/cover no-repeat, radial-gradient(circle at top, #312e81, #0f172a)",
        placeSummary: "randira hívtad az üres V. előadóba az utolsó óra után",
        prompt: "Hívd el egy privát randira az üres V. előadóba az utolsó óra után!",
        banner: (fn) => `🎉 RANDI MEGBESZÉLVE! ${fn} randira hívott az V. előadóba! 🏛️`,
        fallback: () => `Ha kiürült az V. előadó az utolsó óra után, maradj ott... van mit megbeszélnünk! 😉`
    },
    {
        title: "BGE Konditerem",
        bgStyle: "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.6)), url('pics/bg_kondi.jpg') center/cover no-repeat, radial-gradient(circle at top, #065f46, #0f172a)",
        placeSummary: "elhívtad egy közös edzésre a BGE konditerembe",
        prompt: "Hívd el egy közös edzésre a BGE konditerembe!",
        banner: (fn) => `🎉 RANDI MEGBESZÉLVE! ${fn} elhívott közösen edzeni a BGE konditerembe! 💪`,
        fallback: () => `Látom, formában vagy! Mit szólnál egy közös edzéshez a BGE konditeremben? 💪`
    }, 
    {
        title: "BGE Ebédlő",
        bgStyle: "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.6)), url('pics/bg_ebedlo.jpg') center/cover no-repeat, radial-gradient(circle at top, #9a3412, #1c1917)",
        placeSummary: "meghívtad egy jó ebédre a BGE ebédlőbe",
        prompt: "Hívd meg egy ebédre a BGE ebédlőbe!",
        banner: (fn) => `🎉 RANDI MEGBESZÉLVE! ${fn} meghívott ebédelni a BGE ebédlőbe! 🍽️`,
        fallback: () => `Holnap délben a vendégem vagy egy jó menüre a BGE ebédlőben! 🍽️`
    },
    {
        title: "BGE Könyvtár hátsó sor",
        bgStyle: "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.6)), url('pics/bg_konyvtar.jpg') center/cover no-repeat, radial-gradient(circle at top, #4c1d95, #0f172a)",
        placeSummary: "elhívtad a BGE könyvtár hátsó polcaihoz közösen tanulni és flörtölni",
        prompt: "Hívd el a BGE könyvtár hátsó polcaihoz 'közösen tanulni'!",
        banner: (fn) => `🎉 RANDI MEGBESZÉLVE! ${fn} elhívott a BGE könyvtár hátsó polcaihoz! 📚`,
        fallback: () => `Találkozzunk a BGE könyvtár leghátsó polcsoránál... ígérem, nem csak tanulni fogunk! 📚`
    },
    {
        title: "BGE Büfé",
        bgStyle: "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.6)), url('pics/bg_bufe.jpg') center/cover no-repeat, radial-gradient(circle at top, #3f6212, #18181b)",
        placeSummary: "elhívtad egy gyors harapnivalóra és üdítőre a BGE büfébe két óra között",
        prompt: "Hívd el egy melegszendvicsre és üdítőre a BGE büfébe két óra között!",
        banner: (fn) => `🎉 RANDI MEGBESZÉLVE! ${fn} elhívott a BGE büfébe! 🥪`,
        fallback: () => `Szimpatikus vagy! Ugorjunk le a BGE büfébe két óra között egy gyors szendvicsre! 🥪`
    }
];

// ============================================================================
// 2. ÁLLAPOT ÉS DOM CACHE
// ============================================================================
const state = {
    deck: [],
    currentIndex: 0,
    matches: [],
    preLikedProfs: [],
    isGoldUnlocked: false,
    activeMatchId: null,
    latestMatchId: null,
    isSending: false,
    superLikesLeft: 1,
    memory: {
        active: false,
        cards: [],
        flippedIndices: [],
        matchedPairs: 0,
        lockBoard: false
    }
};

const dom = {};

document.addEventListener("DOMContentLoaded", () => {
    cacheDOM();
    bindEvents();
    initGame();
});

function cacheDOM() {
    const ids = [
        "tab-btn-swipe", "tab-btn-likes", "tab-btn-matches",
        "likes-tab-count", "match-count",
        "view-swipe", "view-likes", "view-matches",
        "swipe-area", "empty-deck",
        "counter", "card", "stamp-smash", "stamp-pass", "stamp-super",
        "card-img", "card-name",
        "btn-pass", "btn-smash", "btn-superlike", "btn-restart",
        "likes-you-box", "likes-you-count", "likes-you-sub", "btn-unlock-gold", "likes-you-grid",
        "memory-game-box", "memory-pairs", "btn-quit-memory", "memory-grid",
        "matches-list", "chat-box", "btn-close-chat",
        "chat-img", "chat-name",
        "chat-messages", "typing-indicator", "chat-input", "chat-send",
        "match-modal", "modal-name", "modal-img",
        "btn-modal-chat", "btn-modal-keep"
    ];
    ids.forEach(id => dom[id] = document.getElementById(id));
}

// ============================================================================
// 3. SEGÉDFÜGGVÉNYEK
// ============================================================================
function escapeHTML(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function getProfId(prof) {
    return String(prof.id ?? prof.name);
}

function getFirstName(fullName) {
    if (!fullName) return "Oktató";
    const cleaned = fullName.replace(/^(Dr\.|Prof\.|dr\.|prof\.)\s*/gi, "").trim();
    const parts = cleaned.split(/\s+/);
    return parts.length > 1 ? parts[1] : parts[0];
}

function getSafeAvatar(imgUrl) {
    if (imgUrl && imgUrl.trim()) return imgUrl;
    return typeof fallbackAvatar !== "undefined" ? fallbackAvatar : "";
}

function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// ============================================================================
// 4. ESEMÉNYKEZELŐK ÉS NAVIGÁCIÓ
// ============================================================================
function bindEvents() {
    dom["tab-btn-swipe"].addEventListener("click", () => switchTab("swipe"));
    dom["tab-btn-likes"].addEventListener("click", () => switchTab("likes"));
    dom["tab-btn-matches"].addEventListener("click", () => switchTab("matches"));

    dom["btn-pass"].addEventListener("click", () => makeChoice("pass"));
    dom["btn-smash"].addEventListener("click", () => makeChoice("smash"));
    if (dom["btn-superlike"]) {
        dom["btn-superlike"].addEventListener("click", () => makeChoice("super"));
    }
    dom["btn-restart"].addEventListener("click", initGame);

    if (dom["btn-unlock-gold"]) {
        dom["btn-unlock-gold"].addEventListener("click", startMemoryGame);
    }
    if (dom["btn-quit-memory"]) {
        dom["btn-quit-memory"].addEventListener("click", quitMemoryGame);
    }

    dom["btn-close-chat"].addEventListener("click", closeChat);
    dom["chat-send"].addEventListener("click", sendMessage);
    dom["chat-input"].addEventListener("keydown", (e) => {
        if (e.key === "Enter") sendMessage();
    });

    dom["btn-modal-chat"].addEventListener("click", () => closeMatchModal(true));
    dom["btn-modal-keep"].addEventListener("click", () => closeMatchModal(false));

    dom["card-img"].addEventListener("error", () => {
        if (typeof fallbackAvatar !== "undefined") dom["card-img"].src = fallbackAvatar;
    });

    document.addEventListener("keydown", (e) => {
        const isSwipeActive = dom["view-swipe"].classList.contains("active");
        const isModalOpen = dom["match-modal"].classList.contains("active");
        const vnEl = document.getElementById("view-date");
        const isVnOpen = vnEl && !vnEl.classList.contains("hidden");
        if (!isSwipeActive || isModalOpen || isVnOpen) return;

        if (e.key === "ArrowLeft") makeChoice("pass");
        if (e.key === "ArrowRight") makeChoice("smash");
        if (e.key === "ArrowUp" && state.superLikesLeft > 0) makeChoice("super");
    });

    setupCardDrag();
}

function switchTab(tab) {
    dom["tab-btn-swipe"].classList.toggle("active", tab === "swipe");
    dom["tab-btn-likes"].classList.toggle("active", tab === "likes");
    dom["tab-btn-matches"].classList.toggle("active", tab === "matches");

    dom["view-swipe"].classList.toggle("active", tab === "swipe");
    dom["view-likes"].classList.toggle("active", tab === "likes");
    dom["view-matches"].classList.toggle("active", tab === "matches");

    if (tab === "likes") {
        renderLikesYou();
    } else if (tab === "matches") {
        renderMatchesList();
    }
}

// ============================================================================
// 5. JÁTÉKMENET ÉS KÁRTYAKEZELÉS (ID ALAPÚ)
// ============================================================================
function initGame() {
    if (typeof professors === "undefined" || !Array.isArray(professors)) {
        console.error("Hiba: A professors tömb nem található!");
        return;
    }
    const validProfessors = professors.filter(p => p && p.name && p.name.trim() !== "");
    state.deck = shuffle(validProfessors);
    state.currentIndex = 0;
    state.superLikesLeft = 1;
    state.isGoldUnlocked = false;
    state.memory.active = false;

    const alreadyMatchedIds = new Set(state.matches.map(m => getProfId(m.prof)));
    const candidates = state.deck.filter(p => !alreadyMatchedIds.has(getProfId(p)));
    const randomLikesCount = Math.floor(Math.random() * (MAX_INITIAL_LIKES - MIN_INITIAL_LIKES + 1)) + MIN_INITIAL_LIKES;
    state.preLikedProfs = shuffle(candidates).slice(0, randomLikesCount);

    updateSuperLikeButton();
    renderLikesYou();

    dom["empty-deck"].classList.remove("active");
    dom["swipe-area"].style.display = "flex";
    renderCard();
}

// ============================================================================
// 5/B. LÁJKOK ÉS 4x4 MEMÓRIA MINI-JÁTÉK (ID ALAPÚ)
// ============================================================================
function startMemoryGame() {
    if (state.isGoldUnlocked || state.memory.active) return;

    const validProfs = professors.filter(p => p && p.name && p.name.trim() !== "");
    const selectedEight = shuffle(validProfs).slice(0, 8);
    const pairedDeck = shuffle([...selectedEight, ...selectedEight]).map((prof, idx) => ({
        index: idx,
        pairId: getProfId(prof),
        prof
    }));

    state.memory = {
        active: true,
        cards: pairedDeck,
        flippedIndices: [],
        matchedPairs: 0,
        lockBoard: false
    };

    dom["btn-unlock-gold"].disabled = true;
    dom["btn-unlock-gold"].textContent = "Memóriajáték folyamatban...";
    if (dom["likes-you-sub"]) {
        dom["likes-you-sub"].textContent = "Találd meg mind a 8 oktató-párt a PSZK Gold aktiválásához!";
    }

    dom["likes-you-grid"].classList.add("hidden-grid");
    dom["memory-game-box"].classList.add("active");
    dom["memory-pairs"].textContent = "0 / 8";

    renderMemoryBoard();
}

function quitMemoryGame() {
    state.memory.active = false;
    dom["memory-game-box"].classList.remove("active");
    dom["likes-you-grid"].classList.remove("hidden-grid");
    renderLikesYou();
}

function renderMemoryBoard() {
    dom["memory-grid"].innerHTML = state.memory.cards.map((card, i) => `
        <div class="memory-card" data-mem-idx="${i}">
            <div class="memory-card-inner">
                <div class="memory-front">PSZK</div>
                <div class="memory-back">
                    <img src="${escapeHTML(getSafeAvatar(card.prof.image))}" alt="${escapeHTML(getFirstName(card.prof.name))}">
                </div>
            </div>
        </div>
    `).join("");

    dom["memory-grid"].querySelectorAll(".memory-card").forEach(el => {
        el.addEventListener("click", () => handleMemoryCardClick(Number(el.dataset.memIdx)));
    });
}

function handleMemoryCardClick(idx) {
    const mem = state.memory;
    if (!mem.active || mem.lockBoard) return;
    if (mem.flippedIndices.includes(idx)) return;

    const cardEls = dom["memory-grid"].querySelectorAll(".memory-card");
    const clickedEl = cardEls[idx];
    if (!clickedEl || clickedEl.classList.contains("matched")) return;

    clickedEl.classList.add("flipped");
    mem.flippedIndices.push(idx);

    if (mem.flippedIndices.length === 2) {
        mem.lockBoard = true;
        const [firstIdx, secondIdx] = mem.flippedIndices;
        const isMatch = mem.cards[firstIdx].pairId === mem.cards[secondIdx].pairId;

        if (isMatch) {
            setTimeout(() => {
                cardEls[firstIdx].classList.add("matched");
                cardEls[secondIdx].classList.add("matched");
                mem.matchedPairs++;
                dom["memory-pairs"].textContent = `${mem.matchedPairs} / 8`;
                mem.flippedIndices = [];
                mem.lockBoard = false;

                if (mem.matchedPairs === 8) {
                    completeMemoryGame();
                }
            }, 350);
        } else {
            setTimeout(() => {
                cardEls[firstIdx].classList.remove("flipped");
                cardEls[secondIdx].classList.remove("flipped");
                mem.flippedIndices = [];
                mem.lockBoard = false;
            }, 850);
        }
    }
}

function completeMemoryGame() {
    setTimeout(() => {
        state.memory.active = false;
        state.isGoldUnlocked = true;
        dom["memory-game-box"].classList.remove("active");
        dom["likes-you-grid"].classList.remove("hidden-grid");
        renderLikesYou();
    }, 550);
}

function renderLikesYou() {
    if (dom["likes-tab-count"]) {
        dom["likes-tab-count"].textContent = state.preLikedProfs.length;
    }
    if (!dom["likes-you-box"]) return;

    dom["likes-you-count"].textContent = state.preLikedProfs.length;

    if (dom["likes-you-sub"] && !state.memory.active) {
        dom["likes-you-sub"].textContent = state.isGoldUnlocked
            ? "PSZK Gold aktív! Húzd őket jobbra a Pörgetés fülön az azonnali match-hez!"
            : "Oldd fel a PSZK Goldot egy gyors memóriajátékkal, hogy lásd, kik ők!";
    }

    if (dom["btn-unlock-gold"] && !state.memory.active) {
        dom["btn-unlock-gold"].disabled = state.isGoldUnlocked;
        dom["btn-unlock-gold"].textContent = state.isGoldUnlocked ? "✓ Gold aktív" : "PSZK Gold feloldása";
    }

    if (!state.preLikedProfs.length) {
        dom["likes-you-grid"].innerHTML = `<p class="empty-matches-msg" style="grid-column: 1 / -1;">Mindenkit megtaláltál, aki jobbra húzott!</p>`;
        return;
    }

    const blurClass = state.isGoldUnlocked ? "" : " blurred";
    dom["likes-you-grid"].innerHTML = state.preLikedProfs.map(prof => {
        const fn = getFirstName(prof.name);
        return `
            <div class="like-teaser-card${blurClass}" title="${state.isGoldUnlocked ? escapeHTML(fn) : 'Aktiváld a PSZK Goldot a megtekintéshez!'}">
                <img src="${escapeHTML(getSafeAvatar(prof.image))}" alt="Lájk">
                <div class="like-teaser-lock">💛</div>
                <div class="like-teaser-name">${escapeHTML(fn)}</div>
            </div>
        `;
    }).join("");
}

function updateSuperLikeButton() {
    if (!dom["btn-superlike"]) return;
    dom["btn-superlike"].disabled = state.superLikesLeft <= 0;
}

function renderCard() {
    const total = state.deck.length;

    if (state.currentIndex >= total) {
        dom["swipe-area"].style.display = "none";
        dom["empty-deck"].classList.add("active");
        return;
    }

    const prof = state.deck[state.currentIndex];
    const card = dom["card"];

    dom["counter"].textContent = `${state.currentIndex + 1} / ${total}`;
    card.classList.remove("swipe-right", "swipe-left", "swipe-up", "dragging");
    card.style.transform = "";
    dom["stamp-smash"].style.opacity = 0;
    dom["stamp-pass"].style.opacity = 0;
    if (dom["stamp-super"]) dom["stamp-super"].style.opacity = 0;

    dom["card-img"].src = getSafeAvatar(prof.image);
    dom["card-name"].textContent = getFirstName(prof.name);
}

function setupCardDrag() {
    const card = dom["card"];
    let startX = 0;
    let currentX = 0;
    let dragging = false;

    const start = (x) => {
        dragging = true;
        startX = x;
        card.classList.add("dragging");
    };

    const move = (x) => {
        if (!dragging) return;
        currentX = x - startX;
        card.style.transform = `translateX(${currentX}px) rotate(${currentX * 0.05}deg)`;
        dom["stamp-smash"].style.opacity = currentX > 20 ? Math.min(currentX / 100, 1) : 0;
        dom["stamp-pass"].style.opacity = currentX < -20 ? Math.min(Math.abs(currentX) / 100, 1) : 0;
    };

    const end = () => {
        if (!dragging) return;
        dragging = false;
        card.classList.remove("dragging");

        if (currentX > 100) {
            makeChoice("smash");
        } else if (currentX < -100) {
            makeChoice("pass");
        } else {
            card.style.transform = "";
            dom["stamp-smash"].style.opacity = 0;
            dom["stamp-pass"].style.opacity = 0;
        }
        currentX = 0;
    };

    card.addEventListener("mousedown", (e) => start(e.clientX));
    window.addEventListener("mousemove", (e) => move(e.clientX));
    window.addEventListener("mouseup", end);

    card.addEventListener("touchstart", (e) => start(e.touches[0].clientX), { passive: true });
    card.addEventListener("touchmove", (e) => move(e.touches[0].clientX), { passive: true });
    card.addEventListener("touchend", end);
}

function makeChoice(action) {
    if (state.currentIndex >= state.deck.length) return;
    if (action === "super" && state.superLikesLeft <= 0) return;

    const prof = state.deck[state.currentIndex];
    const profId = getProfId(prof);
    const card = dom["card"];

    card.classList.remove("dragging");

    if (action === "super") {
        state.superLikesLeft--;
        updateSuperLikeButton();
        if (dom["stamp-super"]) dom["stamp-super"].style.opacity = 1;
        card.classList.add("swipe-up");
    } else {
        card.classList.add(action === "smash" ? "swipe-right" : "swipe-left");
    }

    state.currentIndex++;

    const wasPreLiked = state.preLikedProfs.some(p => getProfId(p) === profId);
    if (wasPreLiked) {
        state.preLikedProfs = state.preLikedProfs.filter(p => getProfId(p) !== profId);
        renderLikesYou();
    }

    const isMatch = action === "super" || (action === "smash" && (wasPreLiked || Math.random() < MATCH_PROBABILITY));
    if (isMatch) {
        registerMatch(prof, action === "super");
    }

    setTimeout(renderCard, 300);
}

// ============================================================================
// 6. MATCHEK ÉS MODAL (ID ALAPÚ)
// ============================================================================
function registerMatch(prof, isSuperLike = false) {
    const id = getProfId(prof);
    if (state.matches.some(m => m.id === id)) return;

    state.matches.unshift({
        id,
        prof,
        isSuperLike,
        messages: [],
        userMsgCount: 0,
        status: "active",
        hasDate: false,
        dateCompleted: false,
        dateResult: null,
        dateScenarioIndex: null,
        showSeen: false
    });

    state.latestMatchId = id;
    dom["match-count"].textContent = state.matches.length;

    dom["modal-name"].textContent = getFirstName(prof.name);
    dom["modal-img"].src = getSafeAvatar(prof.image);
    dom["match-modal"].classList.add("active");
}

function closeMatchModal(openDirectChat) {
    dom["match-modal"].classList.remove("active");

    if (openDirectChat && state.latestMatchId) {
        switchTab("matches");
        openChat(state.latestMatchId);
    }
}

function renderMatchesList() {
    const list = dom["matches-list"];
    if (!state.matches.length) {
        list.innerHTML = `<p class="empty-matches-msg">Még nincs match-ed. Húzz jobbra valakit!</p>`;
        return;
    }

    list.innerHTML = state.matches.map(m => {
        const fn = getFirstName(m.prof.name);
        const lastText = m.messages.length
            ? escapeHTML(m.messages[m.messages.length - 1].text)
            : (m.isSuperLike ? "★ Super Like match! Írj neki..." : "Új match! Írj neki valamit...");

        const rowClass = m.status === "blocked" ? "match-row blocked-row" : "match-row";

        let tagHtml = "";
        if (m.isSuperLike && m.status === "active") tagHtml = `<span class="status-tag">★</span>`;
        if (m.hasDate && m.status !== "blocked") tagHtml = `<span class="status-tag date">Randi 🎉</span>`;
        if (m.status === "blocked") tagHtml = `<span class="status-tag blocked">Tiltva</span>`;
        if (m.status === "finished" && !m.hasDate) tagHtml = `<span class="status-tag finished">Vége</span>`;

        return `
            <div class="${rowClass}" data-match-id="${escapeHTML(m.id)}">
                <img src="${escapeHTML(getSafeAvatar(m.prof.image))}" alt="${escapeHTML(fn)}">
                <div class="match-info">
                    <div class="match-info-name">${escapeHTML(fn)} ${tagHtml}</div>
                    <div class="match-info-preview">${lastText}</div>
                </div>
            </div>
        `;
    }).join("");

    list.querySelectorAll(".match-row").forEach(row => {
        row.addEventListener("click", () => openChat(row.dataset.matchId));
    });
}

// ============================================================================
// 7. CHAT RENDSZER
// ============================================================================
function openChat(matchId) {
    const match = state.matches.find(m => m.id === matchId);
    if (!match) return;

    state.activeMatchId = match.id;
    dom["matches-list"].style.display = "none";
    dom["chat-box"].classList.add("active");

    dom["chat-img"].src = getSafeAvatar(match.prof.image);
    dom["chat-name"].textContent = getFirstName(match.prof.name);

    renderMessages(match);
    syncInputState(match);
}

function closeChat() {
    state.activeMatchId = null;
    dom["chat-box"].classList.remove("active");
    dom["matches-list"].style.display = "flex";
    renderMatchesList();
}

function syncInputState(match) {
    const locked = match.status === "blocked" || match.status === "finished" || state.isSending;
    dom["chat-input"].disabled = locked;
    dom["chat-send"].disabled = locked;

    if (match.status === "blocked") {
        dom["chat-input"].placeholder = "Ez a felhasználó letiltott téged.";
    } else if (match.status === "finished") {
        dom["chat-input"].placeholder = "A beszélgetés véget ért.";
    } else if (state.isSending) {
        dom["chat-input"].placeholder = "Válaszra várás...";
    } else {
        dom["chat-input"].placeholder = "Írj üzenetet...";
    }
}

function renderMessages(match) {
    const box = dom["chat-messages"];
    const fn = getFirstName(match.prof.name);

    if (!match.messages.length) {
        const intro = match.isSuperLike
            ? `Elhasználtad a Super Like-odat rá: <strong>${escapeHTML(fn)}</strong> ★`
            : `Match-eltél vele: <strong>${escapeHTML(fn)}</strong>. Kezdd el a beszélgetést!`;
        box.innerHTML = `<div class="msg system-banner">${intro}</div>`;
        return;
    }

    let html = match.messages.map(msg => {
        if (msg.sender === "system") {
            const extra = msg.isBlocked ? " blocked" : "";
            return `<div class="msg system-banner${extra}">${escapeHTML(msg.text)}</div>`;
        }
        const cls = msg.sender === "user" ? "user" : "bot";
        return `<div class="msg ${cls}">${escapeHTML(msg.text)}</div>`;
    }).join("");

    // Ha megvan a randi (és még nincs lejátszva, illetve nincs letiltva), megjelenik az Indulás randira gomb
    if (match.hasDate && !match.dateCompleted && match.status !== "blocked") {
        html += `
            <div style="text-align: center; margin: 12px 0;">
                <button class="primary-btn btn-start-date" data-date-match="${escapeHTML(match.id)}" style="background: linear-gradient(135deg, #ec4899, #8b5cf6); border: none; padding: 12px 24px; font-weight: 700; box-shadow: 0 4px 15px rgba(236, 72, 153, 0.4);">
                    🎉 Indulás randira
                </button>
            </div>
        `;
    }

    const lastMsg = match.messages[match.messages.length - 1];
    if (lastMsg && lastMsg.sender === "user" && match.showSeen) {
        html += `<div class="msg-seen">✓✓ Látta</div>`;
    }

    box.innerHTML = html;
    box.scrollTop = box.scrollHeight;

    const dateBtn = box.querySelector(".btn-start-date");
    if (dateBtn) {
        dateBtn.addEventListener("click", () => {
            if (typeof startVisualNovelDate === "function") {
                startVisualNovelDate(match.id);
            } else {
                alert("Hiba: A vn.js fájl nincs betöltve!");
            }
        });
    }
}

async function sendMessage() {
    if (state.isSending || !state.activeMatchId) return;

    const match = state.matches.find(m => m.id === state.activeMatchId);
    if (!match || match.status === "blocked" || match.status === "finished") return;

    const text = dom["chat-input"].value.trim();
    if (!text) return;

    const fn = getFirstName(match.prof.name);
    state.isSending = true;
    match.showSeen = false;
    dom["chat-input"].value = "";
    match.userMsgCount++;
    match.messages.push({ sender: "user", text });

    renderMessages(match);
    syncInputState(match);

    const startTime = Date.now();

    if (match.userMsgCount === 5 && match.status === "active") {
        match.dateScenarioIndex = Math.floor(Math.random() * DATE_SCENARIOS.length);
    }

    const seenTimer = setTimeout(() => {
        if (state.isSending) {
            match.showSeen = true;
            if (state.activeMatchId === match.id) {
                renderMessages(match);
                dom["typing-indicator"].textContent = `${fn} éppen gépel...`;
                dom["typing-indicator"].style.display = "block";
            }
        }
    }, 900);

    try {
        const timeoutPromise = new Promise(resolve =>
            setTimeout(() => resolve(buildFallbackObject(
                match.prof.subject || "közgazdaságtan",
                match,
                match.userMsgCount === 5 && match.status === "active",
                match.dateScenarioIndex !== null ? DATE_SCENARIOS[match.dateScenarioIndex] : null
            )), 12000)
        );

        const result = await Promise.race([generateGeminiReply(match), timeoutPromise]);

        const elapsed = Date.now() - startTime;
        if (elapsed < MIN_TYPING_DELAY_MS) {
            await sleep(MIN_TYPING_DELAY_MS - elapsed);
        }

        match.messages.push({ sender: "ai", text: result.text });

        if (result.outcome === "blocked") {
            match.status = "blocked";
            const randomBlockFn = BLOCK_REASONS[Math.floor(Math.random() * BLOCK_REASONS.length)];
            match.messages.push({
                sender: "system",
                isBlocked: true,
                text: randomBlockFn(fn)
            });
        } else if (match.userMsgCount === 5 && match.status === "active") {
            match.status = "date";
            match.hasDate = true;
            match.messages.push({
                sender: "system",
                text: DATE_SCENARIOS[match.dateScenarioIndex].banner(fn)
            });
        }

        if (match.userMsgCount >= 7 && match.status !== "blocked") {
            match.status = "finished";
            match.messages.push({
                sender: "system",
                text: `🔒 Elértétek a beszélgetési limitet (7 üzenet). A chat lezárult!`
            });
        }
    } finally {
        clearTimeout(seenTimer);
        match.showSeen = false;
        dom["typing-indicator"].style.display = "none";
        state.isSending = false;

        if (state.activeMatchId === match.id) {
            renderMessages(match);
            syncInputState(match);
            if (!dom["chat-input"].disabled) dom["chat-input"].focus();
        }
    }
}

// ============================================================================
// 8. CLOUDFLARE WORKER / GEMINI API HÍVÁS
// ============================================================================
async function generateGeminiReply(m) {
    const fn = getFirstName(m.prof.name);
    const subj = m.prof.subject || "közgazdaságtan";
    const chosenDate = m.dateScenarioIndex !== null ? DATE_SCENARIOS[m.dateScenarioIndex] : null;
    const isDecisionTurn = m.userMsgCount === 5 && m.status === "active";

    let directive = "";
    const farewellNote = m.userMsgCount >= 7
        ? " FONTOS: Ez az utolsó üzeneted, a válasz végén köszönj is el, mert indulsz órát tartani!"
        : "";

    if (isDecisionTurn && chosenDate) {
        directive = `DÖNTÉSI KÖR: Értékeld a partner eddigi stílusát!
- Ha sértő, trágár, rasszista vagy bunkó volt, kezdd a válaszodat pontosan ezzel a címkével: [TILT] majd 1 mondatban küldd el és tiltsd le!
- Ha kedves, szellemes vagy rendes volt, kezdd a válaszodat pontosan ezzel a címkével: [RANDI] majd 1-2 laza mondatban teljesítsd ezt: ${chosenDate.prompt} 
(Ha a partner már javasolt egy másik helyszínt, röviden reagálhatsz arra is, miközben erre a helyszínre hívod el.)`;
    } else if (m.dateCompleted && m.dateResult && chosenDate) {
        let moodHint = "";
        if (m.dateResult.tier === "good") {
            moodHint = "Szuperül sikerült a randi, nagyon bejött neked a partner, flörtölj vele lelkesen!";
        } else if (m.dateResult.tier === "neutral") {
            moodHint = "Kellemes, haveri hangulatú volt a randi, de még nem volt meg az igazi szikra – legyél kedves, de kicsit visszafogottabb.";
        } else {
            moodHint = "Eléggé kínosan sikerült a randi, csalódott vagy picit fagyos vagy emiatt.";
        }

        directive = `KONTEXTUS: MÁR TÚL VAGYTOK A RANDIN!
- Helyszín: ${chosenDate.title} (${chosenDate.placeSummary}).
- Eredmény: ${m.dateResult.vibe}% (${m.dateResult.title} – "${m.dateResult.text}").
- Hangulatod: ${moodHint}
Reagálj arra, hogy már megtörtént a randi, és ne úgy beszélj róla, mintha még csak ezután lenne!${farewellNote}`;
    } else if (m.hasDate && chosenDate) {
        directive = `KONTEXTUS: Már megbeszéltétek a randit (${chosenDate.placeSummary}), de még nem történt meg. Erre reagálj, ne találj ki új helyszínt.${farewellNote}`;
    } else if (m.userMsgCount >= 7) {
        directive = "FELADAT MOST: Köszönj el kedvesen 1-2 mondatban, mert most indulsz órát tartani.";
    } else {
        directive = "Ha a partner sértő, trágár vagy rasszista, kezdd a választ a [TILT] címkével és csípősen utasítsd el 1 mondatban!";
    }

    const systemPrompt = `Te ${fn} vagy, a BGE PSZK egyik oktatója (szakterületed: ${subj}). Egy Tinder-szerű appon csetelsz egy hallgatóval.
SZABÁLYOK:
1. Választékos, természetes magyarsággal, magabiztos, szellemes és flörtölős felnőttként írj.
2. Csak ritkán utalj a tantárgyadra (${subj}), inkább hétköznapi dolgokról, zenéről, sorozatokról vagy a BGE-s életről beszélgess.
3. Mindig teljes, lezárt mondatokkal válaszolj, MAXIMUM 1-2 rövid mondatban!
4. Ne vidd túlzásba a "kávé", "kávézás" vagy "kávézó" szavak említését!
5. Soha ne írj aláírást vagy zárójeles megjegyzést a válasz végére!
${directive}`;

    const recentChat = m.messages
        .filter(msg => msg.sender === "user" || msg.sender === "ai")
        .slice(-6)
        .map(msg => ({
            role: msg.sender === "user" ? "user" : "model",
            parts: [{ text: msg.text }]
        }));

    if (!WORKER_URL || WORKER_URL.includes("felhasznaloneved")) {
        return buildFallbackObject(subj, m, isDecisionTurn, chosenDate);
    }

    try {
        const res = await fetch(WORKER_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                systemInstruction: { parts: [{ text: systemPrompt }] },
                contents: recentChat,
                safetySettings: [
                    { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
                    { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
                    { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
                    { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
                ],
                generationConfig: {
                    maxOutputTokens: 350,
                    temperature: 0.95,
                    thinkingConfig: { thinkingLevel: "minimal" }
                }
            })
        });

        if (!res.ok) return buildFallbackObject(subj, m, isDecisionTurn, chosenDate);

        const data = await res.json();
        const candidate = data?.candidates?.[0];

        if (!candidate || candidate.finishReason === "SAFETY" || candidate.finishReason === "MAX_TOKENS") {
            return buildFallbackObject(subj, m, isDecisionTurn, chosenDate);
        }

        let raw = (candidate?.content?.parts || [])
            .filter(p => typeof p.text === "string" && !p.thought)
            .map(p => p.text)
            .join("")
            .trim();
        let outcome = isDecisionTurn ? "date" : "continue";

        if (/\[TILT\]/i.test(raw)) {
            outcome = "blocked";
            raw = raw.replace(/\[TILT\]\s*/gi, "").trim();
        } else if (/\[RANDI\]/i.test(raw)) {
            outcome = "date";
            raw = raw.replace(/\[RANDI\]\s*/gi, "").trim();
        }

        const signatureRegex = new RegExp(`\\s*\\([^)]*(?:BGE|${fn})[^)]*\\)\\s*$`, "i");
        const clean = raw.replace(signatureRegex, "").trim();

        if (clean.length < 4 || !/[.!?…\p{Extended_Pictographic}]$/u.test(clean)) {
            return buildFallbackObject(subj, m, isDecisionTurn, chosenDate);
        }

        return { text: clean, outcome };
    } catch {
        return buildFallbackObject(subj, m, isDecisionTurn, chosenDate);
    }
}

function buildFallbackObject(subj, m, isDecisionTurn, chosenDate) {
    if (isDecisionTurn) {
        if (Math.random() < 0.55 && chosenDate) {
            return { text: chosenDate.fallback(), outcome: "date" };
        }
        return {
            text: `Ne haragudj, de ez most nem az én világom, inkább maradok a jegyzeteimnél. Szia!`,
            outcome: "blocked"
        };
    }
    if (m.userMsgCount >= 7) {
        return {
            text: `Most sajnos rohannom kell a következő előadásra, de folytassuk hamarosan élőben! 😉`,
            outcome: "continue"
        };
    }
    const casualFallbacks = [
        `Ezen még elgondolkodom a következő előadásomig... 😉`,
        `Hm, határozottan van benned fantázia! Mesélj még.`,
        `Na, erre most nem számítottam! 😄`,
        `Látom, nem csak a kreditjeidre hajtasz. 😉`
    ];
    return {
        text: casualFallbacks[Math.floor(Math.random() * casualFallbacks.length)],
        outcome: "continue"
    };
}