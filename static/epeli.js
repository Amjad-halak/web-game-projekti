const numbers = document.getElementById("numbers");

//Luetaan vaikeustaso data-diff atributesta
const diff = numbers.dataset.diff;

let max;

if (diff === "Easy") {
    max = 10;
}

else if (diff === "Medium") {
    max = 50;
}

else if (diff === "Hard") {
    max = 100;
}

for (let i = 1; i <= max; i++) {
    const button = document.createElement("button")
    button.textContent = i; 

    button.addEventListener("click", () => {
        //lähetetään valittu numero tarkistukseen
        checkGuess(i)
    })
    numbers.appendChild(button)
}

async function checkGuess(guess) {
    //lähettää HTTP requestin flask API endpointtiin
    const response = await fetch("/api/epeli/guess", { //lähettää HTTP requestin flask API endpointtiin

        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({guess: guess})
    });
    if (!response.ok) {return;}

    const data = await response.json();

    document.getElementById("p_result").textContent = data.result; //arvauksen tulos

    const hearts = document.getElementById("hearts");
    hearts.textContent = "♥ ".repeat(data.lives);

    //poistaa nappeja käytöstä kun on oleellista

    const buttons = document.querySelectorAll("#numbers button")

    for (const button of buttons) {
        const number = Number(button.textContent)
    if (data.result === "Wrong. Too low!" && number <= guess) {
        button.disabled = true;
    }

    else if (data.result === "Wrong. Too high!" && number >= guess) {
        button.disabled = true;
    }

    if (data.end) {
        button.disabled = true;
    }}
    updateRange()

    if (data.end) {

        const won = data.result === "Correct guess";

        await endGame(won);
    }
}

function updateRange() {

    const buttons = document.querySelectorAll(
        "#numbers button:not(:disabled)"
    )
    if (buttons.length === 0) {
        return;
    }
    //palkille alin käytössä oleva luku
    const lower = Number(buttons[0].textContent);
    
    const upper = Number(buttons[buttons.length - 1].textContent);

    const fill = document.getElementById("p_range_fill");

    //palkin aloitus %
    fill.style.left = ((lower - 1) / max * 100) + "%";

    fill.style.width = ((upper - lower + 1) / max * 100) + "%";

    document.getElementById("p_range_text").textContent =
    lower + " - " + upper;
}


const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayText = document.getElementById("overlay-text");
const againBtn = document.getElementById("again-btn");

const playerName = document.getElementById("player-name").textContent;
const scoreText = document.getElementById("player-score");

async function endGame(won) {

    if (won) {
        overlayTitle.textContent = "VICTORY!";
        overlayText.textContent = "You guessed correctly!";
    } else {
        overlayTitle.textContent = "GAME OVER!";
        overlayText.textContent = "You ran out of lives!";
    }

    // pelin loppuikkuna
    overlay.classList.remove("hidden");

    // tallennetaan pisteet
    const response = await fetch("/api/score", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            nickname: playerName,
            game: "game2",
            diff: diff,
            won: won
        })
    });

    if (!response.ok) {
        return;
    }

    //pisteet flaskille
    const data = await response.json();

    scoreText.textContent = data.total_score + " pts";

    //voitosta saadut pisteet
    if (won) {
        overlayText.textContent += " (+" + data.earned + " pts)";
    }
}
//ladataan sivu uudelleen kun painetaan play again
againBtn.addEventListener("click", () => {
    window.location.reload();
});



// Haetaan pelaajan aikaisemmat kokonaispisteet
async function loadScore() {
    const response = await fetch("/api/player", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            nickname: playerName.trim()
        })
    });

    const data = await response.json();

    // Päivitetään pelaajan pisteet
    if (response.ok) {
        scoreText.textContent = data.total_score + " pts";
    }
}

// Haetaan pisteet heti sivun latautuessa
loadScore();

updateRange();