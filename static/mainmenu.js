"use strict"

const scoreText = document.getElementById("player-score");
        const nameText = document.getElementById("player-name");
        const playerName = nameText.textContent.trim() || "pelaaja";

        fetch("/api/player", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nickname: playerName })
        })
        .then(function (res) { return res.json(); })
        .then(function (data) {
            if (data.total_score !== undefined) {
                scoreText.textContent = data.total_score + " pts";
            }
        });