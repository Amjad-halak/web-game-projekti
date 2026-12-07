document.addEventListener("DOMContentLoaded", function () {

    // 1. إعدادات مستويات الصعوبة
    const SETTINGS = {
        easy:   { pads: 4, cols: 2, lengths: [3, 4, 5], speed: 650, time: 12, points: 10 },
        medium: { pads: 6, cols: 3, lengths: [4, 5, 6], speed: 550, time: 11, points: 20 },
        hard:   { pads: 8, cols: 4, lengths: [5, 6, 8], speed: 450, time: 10, points: 30 }
    };

    const diff = (localStorage.getItem("selectedDifficulty") || "medium").toLowerCase();
    const config = SETTINGS[diff];

    // 2. جلب عناصر الصفحة (HTML)
    const diffText     = document.getElementById("chosen-diff");
    const roundText    = document.getElementById("round");
    const heartsText   = document.getElementById("hearts");
    const timerText    = document.getElementById("timer");
    const statusText   = document.getElementById("status");
    const startBtn     = document.getElementById("start-btn");
    const scoreText    = document.getElementById("player-score");

    const catBox       = document.getElementById("cat-box");
    const catFace      = document.getElementById("cat-face");
    const catSleep     = document.getElementById("cat-sleep");
    const catHappy     = document.getElementById("cat-happy");
    const catAngry     = document.getElementById("cat-angry");
    const catWake      = document.getElementById("cat-wake");

    const board        = document.querySelector(".board");
    const allPads      = document.querySelectorAll(".pad");

    const overlay      = document.getElementById("overlay");
    const overlayTitle = document.getElementById("overlay-title");
    const overlayText  = document.getElementById("overlay-text");
    const againBtn     = document.getElementById("again-btn");

    const catWarning   = document.getElementById("cat-warning");
    const warningBtn   = document.getElementById("warning-btn");

    const playerName   = document.body.dataset.user || localStorage.getItem("nickname") || "pelaaja";

    // 3. تجهيز لوحة اللعب حسب الصعوبة
    diffText.textContent = diff.toUpperCase();
    board.style.setProperty("--cols", config.cols);

    const activePads = [];
    for (let i = 0; i < allPads.length; i++) {
        if (i < config.pads) {
            activePads.push(allPads[i]);
        } else {
            allPads[i].style.display = "none";
        }
    }

    // 4. متغيرات حالة اللعبة
    let round = 0;
    let hearts = 3;
    let sequence = [];
    let playerStep = 0;
    let playerTurn = false;
    let showingLights = false;
    let timer = null;
    let timeLeft = config.time;

    // 5. جلب نقاط اللاعب من السيرفر عند فتح الصفحة
    function loadScore() {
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

    // 6. دوال القطة والشبشب والشاشة
    function setCat(state) {
        catSleep.classList.remove("active");
        catHappy.classList.remove("active");
        catAngry.classList.remove("active");
        catWake.classList.remove("active");

        if (state === "sleep") catSleep.classList.add("active");
        if (state === "happy") catHappy.classList.add("active");
        if (state === "angry") catAngry.classList.add("active");
        if (state === "wake")  catWake.classList.add("active");
    }

    function shakeCat() {
        catBox.classList.remove("shake");
        void catBox.offsetWidth;
        catBox.classList.add("shake");
    }

    function smackCursor() {
        document.body.classList.add("smacking");
        setTimeout(function () {
            document.body.classList.remove("smacking");
        }, 150);
    }

    function updateScreen() {
        roundText.textContent = "Round " + (round + 1) + "/3";

        if (hearts === 3) heartsText.textContent = "❤️❤️❤️";
        else if (hearts === 2) heartsText.textContent = "❤️❤️";
        else if (hearts === 1) heartsText.textContent = "❤️";
        else heartsText.textContent = "💔";
    }

    function wait(ms) {
        return new Promise(function (resolve) {
            setTimeout(resolve, ms);
        });
    }

    // 7. توليد الألوان العشوائية وعرضها
    function makeSequence(length) {
        const list = [];
        for (let i = 0; i < length; i++) {
            const randomIndex = Math.floor(Math.random() * activePads.length);
            list.push(randomIndex);
        }
        return list;
    }

    function lightPad(index, duration) {
        const pad = activePads[index];
        pad.classList.add("lit");
        setTimeout(function () {
            pad.classList.remove("lit");
        }, duration);
    }

    async function startRound() {
        clearInterval(timer);
        playerTurn = false;
        showingLights = true;
        playerStep = 0;
        document.body.classList.remove("smash");
        startBtn.disabled = true;

        updateScreen();
        setCat("sleep");
        statusText.textContent = "Zzz... Watch the lights!";
        timerText.textContent = "--";

        const length = config.lengths[round];
        sequence = makeSequence(length);

        await wait(700);

        for (let i = 0; i < sequence.length; i++) {
            if (!showingLights) return;
            lightPad(sequence[i], config.speed * 0.65);
            await wait(config.speed);
        }

        showingLights = false;
        playerTurn = true;
        document.body.classList.add("smash");
        statusText.textContent = "SMASH IN ORDER!";
        startTimer();
    }

    // 8. مؤقت العد التنازلي
    function startTimer() {
        clearInterval(timer);
        timeLeft = config.time;
        timerText.textContent = timeLeft + "s";

        timer = setInterval(function () {
            timeLeft--;
            timerText.textContent = timeLeft + "s";

            if (timeLeft === 3 && playerTurn) {
                setCat("wake");
                statusText.textContent = "Hurry! Shbshb is waking up!";
            }

            if (timeLeft <= 0) {
                clearInterval(timer);
                wrongMove("Time is up! Shbshb woke up!");
            }
        }, 1000);
    }

    // 9. عند ضغط اللاعب على الأزرار الملونة
    for (let i = 0; i < activePads.length; i++) {
        activePads[i].addEventListener("click", function () {
            smackCursor();

            if (!playerTurn) return;

            lightPad(i, 220);

            if (i === sequence[playerStep]) {
                playerStep++;
                setCat("happy");
                statusText.textContent = "Nice hit! (" + playerStep + "/" + sequence.length + ")";

                if (playerStep === sequence.length) {
                    clearInterval(timer);
                    playerTurn = false;
                    document.body.classList.remove("smash");

                    if (round < 2) {
                        round++;
                        statusText.textContent = "Round cleared! Get ready...";
                        setTimeout(startRound, 1200);
                    } else {
                        winGame();
                    }
                }
            } else {
                clearInterval(timer);
                wrongMove("Wrong pad! -1 ❤️");
            }
        });
    }

    // 10. عند لمس القطة بالخطأ
    catFace.addEventListener("click", function () {
        smackCursor();
        shakeCat();
        clearInterval(timer);
        playerTurn = false;
        showingLights = false;
        document.body.classList.remove("smash");

        setCat("angry");
        catWarning.classList.remove("hidden");
    });

    warningBtn.addEventListener("click", function () {
        catWarning.classList.add("hidden");
        startRound();
    });

    // 11. الخسارة أو الفوز وحفظ النقاط
    function wrongMove(message) {
        playerTurn = false;
        document.body.classList.remove("smash");
        hearts--;
        updateScreen();
        setCat("angry");
        shakeCat();

        if (hearts <= 0) {
            overlayTitle.textContent = "GAME OVER!";
            overlayText.textContent = "Shbshb is angry and wide awake! Try again.";
            overlay.classList.remove("hidden");
            startBtn.disabled = false;
        } else {
            statusText.textContent = message + " Watch again...";
            setTimeout(startRound, 1500);
        }
    }

    function winGame() {
        setCat("happy");
        statusText.textContent = "YOU WON!";
        startBtn.disabled = false;

        fetch("/api/score", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nickname: playerName,
                game: "game1",
                difficulty: diff,
                won: true
            })
        })
        .then(function (res) { return res.json(); })
        .then(function (data) {
            if (scoreText && data.total_score !== undefined) {
                scoreText.textContent = data.total_score + " pts";
            }
        });

        overlayTitle.textContent = "VICTORY! 🎉";
        overlayText.textContent = "You kept Shbshb happy on " + diff.toUpperCase() + " (+" + config.points + " pts)!";
        overlay.classList.remove("hidden");
    }

    // 12. بدء لعبة جديدة
    function newGame() {
        round = 0;
        hearts = 3;
        updateScreen();
        overlay.classList.add("hidden");
        catWarning.classList.add("hidden");
        startRound();
    }

    startBtn.addEventListener("click", newGame);
    againBtn.addEventListener("click", newGame);
});