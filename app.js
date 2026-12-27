const categories = ["Stadt", "Land", "Fluss", "Beruf", "Tier", "Pflanze"];
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const state = {
  letterIndex: 12,
  seconds: 60,
  timerId: null,
  todayScore: 0,
  mode: "challenge"
};

const answerFields = document.querySelector("#answerFields");
const letterDisplay = document.querySelector("#letterDisplay");
const timerDisplay = document.querySelector("#timer");
const answerForm = document.querySelector("#answerForm");
const resultPanel = document.querySelector("#resultPanel");
const resultList = document.querySelector("#resultList");
const challengeCard = document.querySelector("#challengeCard");
const trainingPanel = document.querySelector("#trainingPanel");
const trainingLetter = document.querySelector("#trainingLetter");
const trainingCategory = document.querySelector("#trainingCategory");
const exampleList = document.querySelector("#exampleList");
const trainingCount = document.querySelector("#trainingCount");
const emptyExamples = document.querySelector("#emptyExamples");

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
  if (state.mode === "challenge") resetTimer();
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

  const knownAnswers = vocabularies[category].map((word) => normalize(word.replace(/\*+$/, "")));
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
  if (state.mode !== "challenge") return;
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

function renderTrainingExamples() {
  const letter = trainingLetter.value;
  const category = trainingCategory.value;
  const examples = vocabularies[category]
    .filter((word) => normalize(word).startsWith(normalize(letter)))
    .slice(0, 20);

  document.querySelector("#trainingTitle").textContent = `${category} mit ${letter}`;
  trainingCount.textContent = `${examples.length} ${examples.length === 1 ? "Beispiel" : "Beispiele"}`;
  exampleList.replaceChildren(...examples.map((word) => {
    const item = document.createElement("li");
    item.textContent = word;
    return item;
  }));
  emptyExamples.hidden = examples.length > 0;
  exampleList.hidden = examples.length === 0;
  document.querySelector("#scientificNameNote").hidden =
    !examples.some((word) => /\*$/.test(word));
}

function setMode(mode) {
  state.mode = mode;
  const isTraining = mode === "training";
  clearInterval(state.timerId);
  challengeCard.hidden = isTraining;
  trainingPanel.hidden = !isTraining;
  document.querySelector("#challengeModeButton").classList.toggle("active", !isTraining);
  document.querySelector("#challengeModeButton").setAttribute("aria-pressed", String(!isTraining));
  document.querySelector("#trainingModeButton").classList.toggle("active", isTraining);
  document.querySelector("#trainingModeButton").setAttribute("aria-pressed", String(isTraining));

  if (isTraining) {
    renderTrainingExamples();
  } else {
    resetTimer();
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

letters.forEach((letter) => {
  const option = document.createElement("option");
  option.value = letter;
  option.textContent = letter;
  trainingLetter.append(option);
});

categories.forEach((category) => {
  const option = document.createElement("option");
  option.value = category;
  option.textContent = category;
  trainingCategory.append(option);
});

trainingLetter.value = "M";
trainingLetter.addEventListener("change", renderTrainingExamples);
trainingCategory.addEventListener("change", renderTrainingExamples);
document.querySelector("#challengeModeButton").addEventListener("click", () => setMode("challenge"));
document.querySelector("#trainingModeButton").addEventListener("click", () => setMode("training"));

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
