// ============================================================================
// VISUAL NOVEL RANDI MOTOR (vn.js)
// ============================================================================

const vnState = {
    activeMatch: null,
    script: null,
    sceneIndex: 0,
    vibe: 50,
    selectedChoice: null,
    phase: "idle", // "loading" | "dialogue" | "choices" | "player_line" | "reaction" | "ending"
    typewriterTimer: null,
    fullText: "",
    isTyping: false
};

document.addEventListener("DOMContentLoaded", () => {
    const quitBtn = document.getElementById("btn-quit-vn");
    const dialogueArea = document.getElementById("vn-dialogue-area");
    const muteBtn = document.getElementById("btn-vn-mute");

    if (quitBtn) quitBtn.addEventListener("click", closeVisualNovelDate);
    if (dialogueArea) dialogueArea.addEventListener("click", handleVnBoxClick);
    if (muteBtn) {
        muteBtn.addEventListener("click", () => {
            const bgm = document.getElementById("vn-bgm");
            if (!bgm) return;
            bgm.muted = !bgm.muted;
            muteBtn.textContent = bgm.muted ? "🔇" : "🔊";
        });
    }
});

// ============================================================================
// 0. TYPEWRITER (ÍRÓGÉP) EFFEKT
// ============================================================================
function typeVnText(text, showArrowAfter = true) {
    clearInterval(vnState.typewriterTimer);
    const textEl = document.getElementById("vn-text");
    const arrowEl = document.getElementById("vn-next-arrow");

    vnState.fullText = String(text || "");
    vnState.isTyping = true;

    if (textEl) textEl.textContent = "";
    if (arrowEl) arrowEl.style.display = "none";

    let idx = 0;
    vnState.typewriterTimer = setInterval(() => {
        idx++;
        if (textEl) textEl.textContent = vnState.fullText.slice(0, idx);

        if (idx >= vnState.fullText.length) {
            finishVnTyping(showArrowAfter);
        }
    }, 22);
}

function finishVnTyping(showArrowAfter = true) {
    clearInterval(vnState.typewriterTimer);
    vnState.typewriterTimer = null;
    vnState.isTyping = false;

    const textEl = document.getElementById("vn-text");
    const arrowEl = document.getElementById("vn-next-arrow");

    if (textEl) textEl.textContent = vnState.fullText;
    if (arrowEl && showArrowAfter) arrowEl.style.display = "block";
}

// ============================================================================
// 1. INDÍTÁS ÉS BEZÁRÁS
// ============================================================================
async function startVisualNovelDate(matchId) {
    const match = state.matches.find(m => m.id === matchId);
    if (!match) return;

    const vnView = document.getElementById("view-date");
    if (!vnView) return;

    clearInterval(vnState.typewriterTimer);
    vnState.activeMatch = match;
    vnState.sceneIndex = 0;
    vnState.vibe = 50;
    vnState.selectedChoice = null;
    vnState.phase = "loading";
    vnState.isTyping = false;

    const fn = getFirstName(match.prof.name);
    const scenario = DATE_SCENARIOS[match.dateScenarioIndex || 0];

    document.getElementById("vn-location-name").textContent = scenario.title || "BGE Randi";
    document.getElementById("vn-scene-badge").textContent = "Betöltés...";
    setVnSpeaker(fn, false);
    document.getElementById("vn-narration").textContent = "Úton vagytok a találkozóra...";
    document.getElementById("vn-text").textContent = "Pillanat, mindjárt megérkeztek a helyszínre! ✨";
    document.getElementById("vn-next-arrow").style.display = "none";
    document.getElementById("vn-choices").classList.add("hidden");

    const bgEl = document.getElementById("vn-bg");
    bgEl.style.backgroundImage = "none";
    bgEl.style.background = scenario.bgStyle || "radial-gradient(circle at top, #1e3a8a, #0f172a)";

    const spriteWrap = document.getElementById("vn-sprite-wrap");
    if (spriteWrap) {
        spriteWrap.classList.remove("vn-zoom-in", "vn-zoom-out", "vn-bounce", "vn-shake");
    }

    const spriteEl = document.getElementById("vn-sprite");
    spriteEl.src = getSafeAvatar(match.prof.vnSprite || match.prof.image);

    // Háttérzene elindítása
    const bgm = document.getElementById("vn-bgm");
    if (bgm) {
        bgm.volume = 0.28;
        bgm.currentTime = 0;
        bgm.play().catch(() => {});
    }

    updateVnVibe(0);
    vnView.classList.remove("hidden");

    vnState.script = await fetchVnScript(match, scenario);
    renderVnScene();
}

function closeVisualNovelDate() {
    clearInterval(vnState.typewriterTimer);
    vnState.isTyping = false;

    // Háttérzene leállítása
    const bgm = document.getElementById("vn-bgm");
    if (bgm) {
        bgm.pause();
        bgm.currentTime = 0;
    }

    const vnView = document.getElementById("view-date");
    if (vnView) {
        vnView.classList.add("hidden");
        vnView.classList.remove("mood-romantic", "mood-cold", "vn-screen-shake");
    }
    vnState.phase = "idle";

    if (vnState.activeMatch && state.activeMatchId === vnState.activeMatch.id) {
        renderMessages(vnState.activeMatch);
    }
}

function setVnSpeaker(name, isPlayer = false) {
    const speakerBox = document.getElementById("vn-speaker-box");
    const spriteWrap = document.getElementById("vn-sprite-wrap");
    if (!speakerBox) return;

    speakerBox.textContent = name;
    if (isPlayer) {
        speakerBox.style.borderColor = "#f472b6";
        speakerBox.style.background = "linear-gradient(180deg, rgba(131, 24, 67, 0.85), rgba(80, 7, 36, 0.9))";
        if (spriteWrap) spriteWrap.classList.add("vn-dimmed");
    } else {
        speakerBox.style.borderColor = "rgba(186, 230, 253, 0.7)";
        speakerBox.style.background = "linear-gradient(180deg, rgba(30, 58, 75, 0.78), rgba(15, 35, 48, 0.85))";
        if (spriteWrap) spriteWrap.classList.remove("vn-dimmed");
    }
}

// ============================================================================
// 2. JELENETEK ÉS INTERAKCIÓ KEZELÉSE
// ============================================================================
function renderVnScene() {
    const scene = vnState.script.scenes[vnState.sceneIndex];
    const total = vnState.script.scenes.length;
    const fn = getFirstName(vnState.activeMatch.prof.name);

    const spriteWrap = document.getElementById("vn-sprite-wrap");
    if (spriteWrap) {
        spriteWrap.classList.remove("vn-zoom-in", "vn-zoom-out", "vn-bounce", "vn-shake");
    }

    vnState.phase = "dialogue";
    setVnSpeaker(fn, false);
    document.getElementById("vn-scene-badge").textContent = `${vnState.sceneIndex + 1} / ${total}`;
    document.getElementById("vn-narration").textContent = scene.narration;
    document.getElementById("vn-choices").classList.add("hidden");

    typeVnText(scene.dialogue, true);
}

function handleVnBoxClick() {
    if (vnState.phase === "loading" || vnState.phase === "choices") return;

    // Ha még folyik a betűről betűre írás, kattintásra azonnal megjelenik a teljes mondat!
    if (vnState.isTyping) {
        finishVnTyping(true);
        return;
    }

    if (vnState.phase === "dialogue") {
        showVnChoices();
    } else if (vnState.phase === "player_line") {
        showProfReaction();
    } else if (vnState.phase === "reaction") {
        vnState.sceneIndex++;
        if (vnState.sceneIndex < vnState.script.scenes.length) {
            renderVnScene();
        } else {
            showVnEnding();
        }
    } else if (vnState.phase === "ending") {
        closeVisualNovelDate();
    }
}

function showVnChoices() {
    const scene = vnState.script.scenes[vnState.sceneIndex];
    const choicesBox = document.getElementById("vn-choices");

    vnState.phase = "choices";
    document.getElementById("vn-next-arrow").style.display = "none";

    const shuffledChoices = shuffle(scene.choices);

    choicesBox.innerHTML = shuffledChoices.map((ch, idx) => `
        <button class="vn-choice-btn" data-choice-idx="${idx}">
            ${escapeHTML(ch.text)}
        </button>
    `).join("");

    choicesBox.classList.remove("hidden");

    choicesBox.querySelectorAll(".vn-choice-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const idx = Number(btn.dataset.choiceIdx);
            handleVnChoiceSelect(shuffledChoices[idx]);
        });
    });
}

// 1. lépés a választás után: A játékos ("Te") kimondja a mondatot
function handleVnChoiceSelect(choice) {
    vnState.selectedChoice = choice;
    vnState.phase = "player_line";

    document.getElementById("vn-choices").classList.add("hidden");

    setVnSpeaker("Te", true);
    document.getElementById("vn-narration").textContent = "A te válaszod:";
    typeVnText(choice.text, true);
}

// 2. lépés: Kattintásra jön az oktató reakciója és a Vibe változás
function showProfReaction() {
    const choice = vnState.selectedChoice;
    const fn = getFirstName(vnState.activeMatch.prof.name);
    vnState.phase = "reaction";

    setVnSpeaker(fn, false);

    const delta = Number(choice.vibeDelta) || 0;
    updateVnVibe(delta);
    triggerSpriteReaction(delta);

    document.getElementById("vn-narration").textContent = delta > 0
        ? "✨ Ez betalált!"
        : (delta < 0 ? "❄️ Kicsit fagyos lett a levegő..." : "🤔 Érdekes reakció...");

    typeVnText(choice.reaction, true);
}

function showVnEnding() {
    const fn = getFirstName(vnState.activeMatch.prof.name);
    vnState.phase = "ending";
    setVnSpeaker(fn, false);

    const endings = vnState.script.endings;
    let result;

    if (vnState.vibe >= 75) {
        result = endings.good;
        triggerSpriteReaction(25);
    } else if (vnState.vibe >= 40) {
        result = endings.neutral;
        triggerSpriteReaction(5);
    } else {
        result = endings.bad;
        triggerSpriteReaction(-20);
    }

    document.getElementById("vn-scene-badge").textContent = `VÉGE (${vnState.vibe}%)`;
    document.getElementById("vn-narration").textContent = `🏆 EREDMÉNY: ${result.title}`;
    typeVnText(`${result.text} (Kattints a dobozra a visszatéréshez!)`, true);

    if (vnState.activeMatch && !vnState.activeMatch.dateCompleted) {
        vnState.activeMatch.dateCompleted = true;
        vnState.activeMatch.dateResult = {
            vibe: vnState.vibe,
            tier: vnState.vibe >= 75 ? "good" : (vnState.vibe >= 40 ? "neutral" : "bad"),
            title: result.title,
            text: result.text
        };
        vnState.activeMatch.messages.push({
            sender: "system",
            text: `🎭 Randi lezárult (${vnState.vibe}%): ${result.title}`
        });
    }
}

// ============================================================================
// 3. VIBE-MÉRŐ, HANGULAT-SZŰRŐK ÉS KARAKTER ANIMÁCIÓK
// ============================================================================
function updateVnVibe(delta) {
    vnState.vibe = Math.max(0, Math.min(100, vnState.vibe + delta));
    const fill = document.getElementById("vn-vibe-fill");
    if (fill) fill.style.width = `${vnState.vibe}%`;

    const vnView = document.getElementById("view-date");
    if (!vnView) return;

    vnView.classList.remove("mood-romantic", "mood-cold");
    if (vnState.vibe >= 75) {
        vnView.classList.add("mood-romantic");
    } else if (vnState.vibe < 30) {
        vnView.classList.add("mood-cold");
    }
}

function triggerSpriteReaction(delta) {
    const vnView = document.getElementById("view-date");
    const wrap = document.getElementById("vn-sprite-wrap");
    const emote = document.getElementById("vn-emote");
    if (!wrap || !emote) return;

    wrap.classList.remove("vn-bounce", "vn-shake", "vn-zoom-in", "vn-zoom-out");
    if (vnView) vnView.classList.remove("vn-screen-shake");
    void wrap.offsetWidth;

    if (delta > 10) {
        wrap.classList.add("vn-zoom-in", "vn-bounce");
        emote.textContent = "💖";
    } else if (delta > 0) {
        wrap.classList.add("vn-zoom-in");
        emote.textContent = "😊";
    } else if (delta < 0) {
        wrap.classList.add("vn-zoom-out", "vn-shake");
        if (vnView) vnView.classList.add("vn-screen-shake");
        emote.textContent = "💦";
    } else {
        emote.textContent = "💬";
    }

    emote.classList.add("show");
    setTimeout(() => {
        emote.classList.remove("show");
        if (vnView) vnView.classList.remove("vn-screen-shake");
    }, 1600);
}

// ============================================================================
// 4. AI FORGATÓKÖNYV GENERÁLÁS + VÉSZTARTALÉK
// ============================================================================
async function fetchVnScript(match, scenario) {
    const fn = getFirstName(match.prof.name);
    const subj = match.prof.subject || "közgazdaságtan";

    const prompt = `Írj egy pontosan 3 jelenetes, szórakoztató, flörtölős, könnyed Visual Novel randi-forgatókönyvet magyarul!
SZEREPLŐK:
- Oktató: ${fn} (a BGE PSZK egyik oktatója; háttérinfóként a szakterülete: ${subj}, de most NEM előadáson van!).
- Partner: egy egyetemista hallgató.
- Helyszín: ${scenario.title} (${scenario.placeSummary}).

SZIGORÚ SZABÁLYOK:
1. TILOS A SZAKMÁZÁS! ${fn} NE beszéljen a tantárgyáról (${subj}), ne hozzon szakmai példákat, szakkifejezéseket vagy tananyagot a randira! Legfeljebb 1 apró, vicces félmondatos utalás lehet az egész randi alatt, de a fókusz a valódi ismerkedésen, flörtölésen, humorn, zenén, kaján/pián, filmeken vagy a helyszín hangulatán legyen.
2. ${fn} viselkedjen úgy, mint egy laza, sármos/bájos, humoros felnőtt egy igazi randin, aki élvezi a társaságot.
3. A "scenes" tömbben PONTOSAN 3 jelenet legyen!
4. Minden jelenetben 3 válaszopció legyen: egy bevállalós/flörtölős (+20 vibeDelta), egy humoros/laza (+5 vibeDelta), és egy kínos/bénább (-15 vibeDelta).
5. Ne legyen benne klisés "kávézás" szöveg, ha nem kávézóban vannak.

Válaszolj KIZÁRÓLAG érvényes JSON formátumban (semmi más szöveget ne írj köré), pontosan ezzel a szerkezettel:
{
  "scenes": [
    {
      "narration": "1 mondatos környezetleírás",
      "dialogue": "Az oktató 1-2 mondatos nyitószövege",
      "choices": [
        { "text": "1. opció", "vibeDelta": 20, "reaction": "Oktató 1 mondatos reakciója" },
        { "text": "2. opció", "vibeDelta": 5, "reaction": "Oktató 1 mondatos reakciója" },
        { "text": "3. opció", "vibeDelta": -15, "reaction": "Oktató 1 mondatos reakciója" }
      ]
    }
  ],
  "endings": {
    "good": { "title": "Tökéletes kémia", "text": "1-2 mondatos vicces lezárás" },
    "neutral": { "title": "Haveri zóna", "text": "1-2 mondatos vicces lezárás" },
    "bad": { "title": "Kínos búcsú", "text": "1-2 mondatos vicces lezárás" }
  }
}`;

    if (!WORKER_URL || WORKER_URL.includes("felhasznaloneved")) {
        return buildFallbackVnScript(fn, subj, scenario);
    }

    try {
        const res = await fetch(WORKER_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: prompt }] }],
                safetySettings: [
                    { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
                    { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
                    { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
                    { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
                ],
                generationConfig: {
                    maxOutputTokens: 2500,
                    temperature: 0.9,
                    thinkingConfig: { thinkingLevel: "minimal" }
                }
            })
        });

        if (!res.ok) {
            console.warn("VN Worker HTTP hiba:", res.status);
            return buildFallbackVnScript(fn, subj, scenario);
        }

        const data = await res.json();
        const rawText = (data?.candidates?.[0]?.content?.parts || [])
            .filter(p => typeof p.text === "string" && !p.thought)
            .map(p => p.text)
            .join("")
            .trim();

        const firstBrace = rawText.indexOf("{");
        const lastBrace = rawText.lastIndexOf("}");
        if (firstBrace === -1 || lastBrace === -1) {
            console.warn("VN nem JSON választ kapott:", rawText);
            return buildFallbackVnScript(fn, subj, scenario);
        }

        const cleanJson = rawText.slice(firstBrace, lastBrace + 1);
        const parsed = JSON.parse(cleanJson);

        if (Array.isArray(parsed.scenes) && parsed.scenes.length >= 3 && parsed.endings) {
            return parsed;
        }

        console.warn("VN hiányos JSON szerkezet:", parsed);
        return buildFallbackVnScript(fn, subj, scenario);
    } catch (err) {
        console.warn("VN parse/hálózati hiba:", err);
        return buildFallbackVnScript(fn, subj, scenario);
    }
}

function buildFallbackVnScript(fn, subj, scenario) {
    return {
        scenes: [
            {
                narration: `Megérkeztek a helyszínre (${scenario.title}). ${fn} mosolyogva vár rád.`,
                dialogue: `Na végre, hogy ideértél! Azt hittem, még mindig a Neptunnal küzdesz. Mivel kezdjük az estét?`,
                choices: [
                    {
                        text: "Veled bárhogy, csak ne kelljen ma képleteket számolni! 😉",
                        vibeDelta: 20,
                        reaction: "Na ez a beszéd! Ma este szigorúan tilos minden szakmai téma."
                    },
                    {
                        text: "Épp időben jöttem, mint egy reggel 8-as katalógusos órára!",
                        vibeDelta: 5,
                        reaction: "Haha, ezt a lelkesedést a félév végén is szívesen látom majd!"
                    },
                    {
                        text: `Igazából hoztam magammal a ${subj} jegyzeteimet, átnézzük?`,
                        vibeDelta: -15,
                        reaction: "Ugye most csak viccelsz?! Tedd el azt a mappát azonnal!"
                    }
                ]
            },
            {
                narration: "A beszélgetés közepén váratlanul felbukkan két csoporttársad az ajtóban.",
                dialogue: `Hopplá, ott a fél évfolyamod! Most mi legyen, elrejtőzünk vagy felvállaljuk?`,
                choices: [
                    {
                        text: "Hadd nézzenek, legalább tudják, kinek lesz megajánlott ötöse! 😎",
                        vibeDelta: 20,
                        reaction: "Imádom ezt a magabiztosságot! De az ötösért még meg kell dolgoznod..."
                    },
                    {
                        text: "Forduljunk el gyorsan, és tegyünk úgy, mintha konzultálnánk!",
                        vibeDelta: 5,
                        reaction: "Klasszikus trükk, de szerintem nem vették be!"
                    },
                    {
                        text: "Bocsi, gyorsan elbújok az asztal alá!",
                        vibeDelta: -15,
                        reaction: "Komolyan?! Ennyire azért nem ciki velem mutatkozni..."
                    }
                ]
            },
            {
                narration: "Az este lassan a végéhez ér, már csak ti ketten maradtatok az asztalnál.",
                dialogue: `Bevallom, sokkal jobban éreztem magam, mint egy tanszéki értekezleten. Mit mondasz búcsúzóul?`,
                choices: [
                    {
                        text: "Ez még csak az első felvonás volt, jövő héten én hívlak meg! ✨",
                        vibeDelta: 20,
                        reaction: "Áll az alku! Már most várom a folytatást."
                    },
                    {
                        text: "Tényleg szuper volt, köszi a meghívást!",
                        vibeDelta: 5,
                        reaction: "Én is köszönöm, hogy eljöttél!"
                    },
                    {
                        text: "Akkor most már biztosan megvan az aláírásom, ugye?",
                        vibeDelta: -15,
                        reaction: "Szóval végig csak ezért jöttél el?! Kellemes vizsgaidőszakot!"
                    }
                ]
            }
        ],
        endings: {
            good: {
                title: "Legendás kémia 💖",
                text: `${fn} teljesen le van nyűgözve! Megvan a következő randi, és valószínűleg a féléved is sínre került.`
            },
            neutral: {
                title: "Kellemes este 😊",
                text: `Jót beszélgettetek (${scenario.title}), bár a szikra még várat magára. Egy jó jegyre azért biztosan számíthatsz!`
            },
            bad: {
                title: "Pót-pót-ZH gyanús 😅",
                text: `Hát, ez nem úgy sült el, ahogy tervezted. ${fn} gyorsan elköszönt – jobb, ha elkezdesz tanulni!`
            }
        }
    };
}