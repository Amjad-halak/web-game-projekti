"use strict";

const gameRoutes = {
    game1: "/ShbShb",      // amjad
    game2: "/epeli",       // Elias
    game3: "/minigame"     // Jussi 
};

function loadScore() {
    const scoreText = document.getElementById("player-score");
    const nameText = document.getElementById("player-name");
    const playerName = (nameText ? nameText.textContent.trim() : "") || localStorage.getItem("nickname") || "pelaaja";

    fetch("/api/player", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname: playerName })
    })
    .then(function (res) { return res.json(); })
    .then(function (data) {
        if (scoreText && data.total_score !== undefined) {
            scoreText.textContent = data.total_score + " pts";
        }
    });
}
loadScore();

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