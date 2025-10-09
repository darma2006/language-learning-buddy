// ====================== CONFIG ======================
const UNSPLASH_ACCESS_KEY = "MbiFRJPwdjP1eXM9z_ciDWsZZq4x6sBgyFIoEAZhg4k"; // optional
const LOCAL_FAV_KEY = "llb_favorites_v2";
const LOCAL_DAILY_KEY = "llb_daily_v2";

// ====================== DOM ELEMENTS ======================
const dailyWordEl = document.getElementById("daily-word");
const definitionEl = document.getElementById("definition");
const exampleEl = document.getElementById("example-sentence");
const wordImageEl = document.getElementById("word-image");
const playAudioBtn = document.getElementById("play-audio");
const saveWordBtn = document.getElementById("save-word");
const newDailyBtn = document.getElementById("new-daily");
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const searchResultsEl = document.getElementById("search-results");
const favoritesListEl = document.getElementById("favorites-list");

// ====================== LOCAL STORAGE ======================
function loadFavorites() {
  return JSON.parse(localStorage.getItem(LOCAL_FAV_KEY)) || [];
}

function saveFavorites(list) {
  localStorage.setItem(LOCAL_FAV_KEY, JSON.stringify(list));
}

// ====================== FETCH WORD ======================
async function fetchWordDetails(word) {
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
    if (!res.ok) throw new Error("Word not found");
    const data = await res.json();
    const entry = data[0];
    const meaning = entry.meanings[0];
    return {
      word: entry.word,
      definition: meaning.definitions[0].definition,
      example: meaning.definitions[0].example || "",
      audio: entry.phonetics[0]?.audio || null,
    };
  } catch (err) {
    console.error(err);
    return {
      word,
      definition: "Definition not found.",
      example: "",
      audio: null,
    };
  }
}

// ====================== FETCH IMAGE ======================
async function fetchImageForWord(word) {
  if (!UNSPLASH_ACCESS_KEY) return "assets/images/example.jpg";
  try {
    const res = await fetch(
      `https://api.unsplash.com/photos/random?query=${word}&client_id=${UNSPLASH_ACCESS_KEY}`
    );
    const data = await res.json();
    return data.urls.small;
  } catch {
    return "assets/images/example.jpg";
  }
}

// ====================== SPEECH API ======================
function speakText(word) {
  const utter = new SpeechSynthesisUtterance(word);
  utter.lang = "en-US";
  window.speechSynthesis.speak(utter);
}

// ====================== DAILY WORD ======================
const fallbackWords = ["journey", "culture", "memory", "practice", "adventure"];

async function setDailyWord(useNew = false) {
  const today = new Date().toISOString().slice(0, 10);
  const saved = JSON.parse(localStorage.getItem(LOCAL_DAILY_KEY));
  if (!useNew && saved && saved.date === today) {
    renderWordCard(saved.word, saved.definition, saved.example, saved.image);
    return;
  }

  const randomWord = fallbackWords[Math.floor(Math.random() * fallbackWords.length)];
  const data = await fetchWordDetails(randomWord);
  const image = await fetchImageForWord(randomWord);
  renderWordCard(data.word, data.definition, data.example, image);
  localStorage.setItem(
    LOCAL_DAILY_KEY,
    JSON.stringify({ date: today, ...data, image })
  );
}

// ====================== RENDER WORD ======================
function renderWordCard(word, def, ex, image) {
  dailyWordEl.textContent = `Word of the Day: ${word}`;
  definitionEl.textContent = `Definition: ${def}`;
  exampleEl.textContent = ex ? `Example: ${ex}` : "";
  wordImageEl.src = image;
}

// ====================== FAVORITES ======================
function renderFavorites() {
  const favs = loadFavorites();
  favoritesListEl.innerHTML = favs.length
    ? ""
    : "<li>No favorites yet. Add one from the home or search.</li>";

  favs.forEach((f, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span><strong>${f.word}</strong> - ${f.definition}</span>
      <button data-i="${i}" class="remove">Remove</button>
    `;
    favoritesListEl.appendChild(li);
  });

  favoritesListEl.querySelectorAll(".remove").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      const idx = e.target.getAttribute("data-i");
      favs.splice(idx, 1);
      saveFavorites(favs);
      renderFavorites();
    })
  );
}

function saveCurrentDailyToFavorites() {
  const word = dailyWordEl.textContent.replace("Word of the Day: ", "").trim();
  const def = definitionEl.textContent.replace("Definition: ", "").trim();
  const ex = exampleEl.textContent.replace("Example: ", "").trim();
  const img = wordImageEl.src;

  const favs = loadFavorites();
  if (favs.some((f) => f.word === word)) return alert("Already in favorites!");
  favs.push({ word, definition: def, example: ex, image: img });
  saveFavorites(favs);
  renderFavorites();
  alert("Word saved!");
}

// ====================== SEARCH ======================
async function handleSearch() {
  const query = searchInput.value.trim();
  if (!query) return alert("Enter a word first!");
  searchResultsEl.innerHTML = "<p>Loading...</p>";

  const data = await fetchWordDetails(query);
  const img = await fetchImageForWord(query);

  searchResultsEl.innerHTML = `
    <div class="result-card">
      <h3>${data.word}</h3>
      <p>${data.definition}</p>
      <p>${data.example ? "Example: " + data.example : ""}</p>
      <img src="${img}" alt="${data.word}">
      <button onclick="speakText('${data.word}')">🔊</button>
      <button onclick="addToFavorites('${data.word}', '${data.definition.replace(/'/g, "")}', '${img}')">Save</button>
    </div>
  `;
}

function addToFavorites(word, definition, image) {
  const favs = loadFavorites();
  if (favs.some((f) => f.word === word)) return alert("Already in favorites!");
  favs.push({ word, definition, image });
  saveFavorites(favs);
  renderFavorites();
  alert("Added to favorites!");
}

// ====================== EVENTS ======================
playAudioBtn.addEventListener("click", () => {
  const word = dailyWordEl.textContent.replace("Word of the Day: ", "");
  speakText(word);
});
saveWordBtn.addEventListener("click", saveCurrentDailyToFavorites);
newDailyBtn.addEventListener("click", () => setDailyWord(true));
searchBtn.addEventListener("click", handleSearch);

// ====================== INIT ======================
setDailyWord();
renderFavorites();
