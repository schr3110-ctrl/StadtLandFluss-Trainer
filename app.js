const categories = ["Stadt", "Land", "Fluss", "Beruf", "Tier", "Pflanze"];
const letters = ["A", "B", "D", "F", "K", "M", "S", "T"];

const vocabularies = {
  Stadt: ["Mainz", "München", "Marburg", "Mannheim", "Münster", "Moers"],
  Land: ["Mali", "Mexiko", "Marokko", "Malaysia", "Montenegro", "Moldau"],
  Fluss: ["Main", "Mosel", "Mur", "Moldau", "Mississippi", "Mariza"],
  Beruf: ["Maurer", "Mechaniker", "Maler", "Manager", "Mathematiker", "Moderator"],
  Tier: ["Maus", "Marder", "Mammut", "Makrele", "Marabu", "Mungo"],
  Pflanze: ["Maulbeerbaum", "Mohn", "Minze", "Mais", "Mangold", "Magnolie"]
};

const state = {
  letterIndex: 5,
  seconds: 60,
  timerId: null,
  todayScore: 0
};

const answerFields = document.querySelector("#answerFields");
const letterDisplay = document.querySelector("#letterDisplay");
const timerDisplay = document.querySelector("#timer");
const answerForm = document.querySelector("#answerForm");
const resultPanel = document.querySelector("#resultPanel");
const resultList = document.querySelector("#resultList");

function renderFields() {
  answerFields.innerHTML = categories.map((category) => `
    <div class="answer-field">
      <label for="answer-${category}">${category}</label>
      <input id="answer-${category}" name="${category}" autocomplete="off"
        placeholder="${letterDisplay.textContent}..." />
    </div>
  `).join("");
}

function setLetter(letter) {
  letterDisplay.textContent = letter;
  renderFields();
  resetTimer();
}

function resetTimer() {
  clearInterval(state.timerId);
  state.seconds = 60;
  updateTimer();
  state.timerId = setInterval(() => {
    state.seconds -= 1;
    updateTimer();
    if (state.seconds <= 0) {
      clearInterval(state.timerId);
      evaluateAnswers(true);
    }
  }, 1000);
}

function updateTimer() {
  const minutes = Math.floor(state.seconds / 60);
  const seconds = state.seconds % 60;
  timerDisplay.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function normalize(value) {
  return value.trim().toLocaleLowerCase("de-DE")
    .replace(/[ä]/g, "ae").replace(/[ö]/g, "oe").replace(/[ü]/g, "ue").replace(/ß/g, "ss");
}

function evaluateAnswer(category, answer) {
  if (!answer) return { valid: false, points: 0, reason: "Keine Antwort" };
  if (!normalize(answer).startsWith(normalize(letterDisplay.textContent))) {
    return { valid: false, points: 0, reason: "Falscher Anfangsbuchstabe" };
  }

  const knownAnswers = vocabularies[category].map(normalize);
  const isKnown = knownAnswers.includes(normalize(answer));
  const uniqueExtra = normalize(answer).length >= 3;
  if (!uniqueExtra) return { valid: false, points: 0, reason: "Zu kurz" };

  return {
    valid: true,
    points: isKnown ? 15 : 10,
    reason: isKnown ? "Bekannt und passend" : "Begriff plausible"
  };
}

function evaluateAnswers(timeExpired = false) {
  clearInterval(state.timerId);
  let total = 0;
  let weakCount = 0;

  resultList.innerHTML = categories.map((category) => {
    const input = document.querySelector(`#answer-${category}`);
    const answer = input.value.trim();
    const result = evaluateAnswer(category, answer);
    total += result.points;
    if (!result.valid) weakCount += 1;

    return `
      <div class="result-row">
        <span><strong>${category}:</strong> ${answer || "–"}<br><small>${result.reason}</small></span>
        <strong class="${result.valid ? "" : "weak"}">${result.points} P.</strong>
      </div>
    `;
  }).join("");

  state.todayScore += total;
  document.querySelector("#todayScore").textContent = state.todayScore;
  document.querySelector("#vocabScore").textContent = String(72 + Math.floor(total / 10));
  document.querySelector("#resultTitle").textContent =
    timeExpired ? `Zeit abgelaufen – ${total} Punkte` : `${total} Punkte erreicht`;
  resultPanel.hidden = false;

  if (weakCount > 2) {
    document.querySelector("#heroTitle").textContent = "Konzentriere dich auf deine Schwächen.";
  }
}

answerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  evaluateAnswers(false);
});

document.querySelector("#closeResult").addEventListener("click", () => {
  resultPanel.hidden = true;
});

document.querySelector("#themeButton").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

document.querySelectorAll(".training-card").forEach((card) => {
  card.addEventListener("click", () => {
    state.letterIndex = (state.letterIndex + 1) % letters.length;
    setLetter(letters[state.letterIndex]);
    document.querySelector("#heroTitle").textContent =
      `Training: ${card.dataset.category}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

setLetter(letters[state.letterIndex]);
