"use strict";

const difficulty = localStorage.getItem("selectedDifficulty") || "medium";
document.getElementById("chosen-diff").textContent = "Difficulty: " + difficulty.toUpperCase();