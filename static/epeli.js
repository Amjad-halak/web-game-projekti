const numbers = document.getElementById("numbers");

//Luetaan vaikeustaso suoraan elementin datasta
const diff = numbers.dataset.diff;

let max; //vaihtoehtojen määrä

if (diff === "Easy") {
    max = 10;
}

else if (diffy === "Medium") {
    max = 50;
}

else if (diff === "Hard") {
    max = 100;
}

for (let i = 1; i <= max; i++) {
    const button = document.createElement("button")
    button.textContent = i; 
    numbers.appendChild(button)
}

