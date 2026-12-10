"use strict";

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
    if (pisteetTeksti && data.total_score !== undefined) {
        pisteetTeksti.textContent = data.total_score + " pts";
    }
}
haePisteet();   // نستدعي مباشره لحتي تظهر النقاط اول ما يفتح الصفحه