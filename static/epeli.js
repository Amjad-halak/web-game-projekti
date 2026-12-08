const numbers = document.getElementById("numbers");

//Luetaan vaikeustaso suoraan elementin datasta
const difficulty = numbers.dataset.difficulty;

let max; //vaihtoehtojen määrä

if (difficulty === "Easy") {
    max = 10;
}

else if (difficulty === "Medium") {
    max = 50;
}

else if (difficulty === "Hard") {
    max = 100;
}

for (let i = 1; i <= max; i++) {
    const button = document.createElement("button")
    button.textContent = i; //numero joka vastaa vaihtoehtoa
    numbers.appendChild(button)
}

