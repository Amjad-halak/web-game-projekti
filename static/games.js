"use strict";

const gameRoutes = {
    game1: "/ShbShb",      // amjad
    game2: "/epeli",       // Elias
    game3: "/minigame"     // Jussi 
};

const pisteetTeksti = document.getElementById("player-score");
const nimiTeksti    = document.getElementById("player-name");
const pelaajaNimi   = (nimiTeksti ? nimiTeksti.textContent.trim() : "") || localStorage.getItem("nickname") || "pelaaja";

// هي لجلب النقاط تبع الاعب من السيرفر 
async function haePisteet() {
    const vastaus = await fetch("/api/player", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname: pelaajaNimi })
    });

    const data = await vastaus.json();
    pisteetTeksti.textContent = data.total_score + " pts";
}
haePisteet();   // نستدعي مباشره لحتي تظهر النقاط اول ما يفتح الصفحه 


//بهي الداله منختار الصعوبه  من خلال (remove , add)
function setupDifficultyButtons() {
    const diffButtons = document.querySelectorAll(".diff-btn");
    for (const btn of diffButtons) {
        btn.addEventListener("click", function () {
            const groupButtons = btn.parentElement.querySelectorAll(".diff-btn");
            for (const button of groupButtons) {
                button.classList.remove("active");
            }
            btn.classList.add("active");
        });
    }
}
setupDifficultyButtons();

//تشغيل اللعبه وحفظ الاعدادات 
function setupStartButtons() {
    const startButtons = document.querySelectorAll(".start-btn");
    for (const btn of startButtons) {
        btn.addEventListener("click", function () {
            const card = btn.closest(".game-card");
            const difficulty = card.querySelector(".diff-btn.active").dataset.diff;
            const game = card.dataset.game;

            localStorage.setItem("selectedGame", game);
            localStorage.setItem("selectedDifficulty", difficulty);
            window.location.href = gameRoutes[game];

            /*välittää vain epelin vaikeusasteen URL parametrinä  */
            if (game === "game2") {
                window.location.href = `${gameRoutes[game]}?diff=${difficulty}`;
            } else {
                window.location.href = gameRoutes[game];
            }


        });
    }
}
setupStartButtons();