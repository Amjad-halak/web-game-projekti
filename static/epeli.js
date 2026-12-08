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
        console.log(i)
    })
    numbers.appendChild(button)
}

async function checkGuess(guess) {

    //lähettää HTTP requestin flask API endpointtiin
    const response = await fetch("/api/epeli/guess", { //lähettää HTTP requestin flask API endpointtiin
        method: "POST",
        headers: {
            "Content-Type": "application/json"   
        },

        body: JSON.stringify({guess: guess})

    });

    const data = await response.json();

    document.getElementById("p_result").textContent = data.result;
}

