"use strict";

/*
  Each child has an independent record in localStorage.
  Changing the selected profile never mixes coins or activity history.
*/

const STORAGE_KEY = "myRewardWorldProfiles_v1";

const profiles = {
  abdullah: { name: "Abdullah Alom", greeting: "Your effort makes you shine!" },
  redwana: { name: "Redwana", greeting: "Every good deed helps you grow!" }
};

const goodActivities = [
  "Perform Fajr Prayer","Perform Dhuhr Prayer","Perform Asr Prayer",
  "Perform Maghrib Prayer","Perform Isha Prayer","Read the Holy Quran",
  "Give Salam to Others","Greet Your Parents with Salam","Help Someone in Need",
  "Finish Class Homework","Avoid Mischief","Read the Sleeping Dua",
  "Read the Morning Dua","Respect Your Parents","Speak the Truth",
  "Help Your Friends","Keep Your Room Clean","Listen to Your Parents",
  "Respect Your Teachers","Read Islamic Books","Share with Others",
  "Keep Your Promises","Study on Time","Be Kind to Everyone",
  "Perform Sunnah Prayers"
];

const badActivities = [
  "Miss Fajr Prayer","Miss Dhuhr Prayer","Miss Asr Prayer",
  "Miss Maghrib Prayer","Miss Isha Prayer","Skip Quran Reading",
  "Forget to Give Salam","Forget to Greet Your Parents","Refuse to Help Others",
  "Leave Homework Unfinished","Do Mischief","Skip the Sleeping Dua",
  "Skip the Morning Dua","Disrespect Your Parents","Tell Lies",
  "Fight with Friends","Leave Your Room Messy","Ignore Your Parents",
  "Disrespect Your Teachers","Waste Study Time","Refuse to Share",
  "Break Your Promises","Play During Study Time","Be Unkind to Others",
  "Skip Sunnah Prayers"
];

let activeProfile = "abdullah";
let toastTimer = null;
let audioContext = null;

function emptyProfileData() {
  return { coins: 0, history: [] };
}

function loadAllData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    return {
      abdullah: normalizeProfile(saved.abdullah),
      redwana: normalizeProfile(saved.redwana)
    };
  } catch {
    return { abdullah: emptyProfileData(), redwana: emptyProfileData() };
  }
}

function normalizeProfile(data) {
  if (!data || typeof data !== "object") return emptyProfileData();
  return {
    coins: Math.max(0, Number(data.coins) || 0),
    history: Array.isArray(data.history) ? data.history.slice(0, 100) : []
  };
}

let allData = loadAllData();

function currentData() {
  return allData[activeProfile];
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function playSound(type) {
  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    const now = audioContext.currentTime;
    oscillator.type = "sine";
    if (type === "good") {
      oscillator.frequency.setValueAtTime(900, now);
      oscillator.frequency.exponentialRampToValueAtTime(1450, now + 0.12);
    } else {
      oscillator.frequency.setValueAtTime(420, now);
      oscillator.frequency.exponentialRampToValueAtTime(240, now + 0.15);
    }
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    oscillator.start(now);
    oscillator.stop(now + 0.25);
  } catch (error) {
    // Sound is optional; the reward system works without it.
  }
}

function addActivity(activity, type) {
  const data = currentData();
  const amount = type === "positive" ? 5 : -2;

  if (type === "negative" && data.coins < 2) {
    showToast("Not enough coins for this deduction.");
    return;
  }

  data.coins += amount;
  data.history.unshift({
    amount,
    activity,
    type,
    date: new Date().toISOString()
  });
  data.history = data.history.slice(0, 100);

  saveData();
  playSound(type === "positive" ? "good" : "bad");
  renderDashboard();
  showToast(type === "positive" ? "🎉 Great job! +5 coins earned!" : "−2 coins recorded. Keep improving!");
}

function renderTasks() {
  const goodDiv = document.getElementById("goodTasks");
  const badDiv = document.getElementById("badTasks");
  goodDiv.replaceChildren();
  badDiv.replaceChildren();

  goodActivities.forEach(activity => {
    const card = document.createElement("article");
    card.className = "task";
    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = "🌟 " + activity;
    const button = document.createElement("button");
    button.className = "good-btn";
    button.type = "button";
    button.textContent = "+5 Coins";
    button.addEventListener("click", () => addActivity(activity, "positive"));
    card.append(name, button);
    goodDiv.appendChild(card);
  });

  badActivities.forEach(activity => {
    const card = document.createElement("article");
    card.className = "task";
    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = "💡 " + activity;
    const button = document.createElement("button");
    button.className = "bad-btn";
    button.type = "button";
    button.textContent = "−2 Coins";
    button.addEventListener("click", () => addActivity(activity, "negative"));
    card.append(name, button);
    badDiv.appendChild(card);
  });
}

function renderHistory() {
  const historyDiv = document.getElementById("history");
  historyDiv.replaceChildren();
  const history = currentData().history;

  if (!history.length) {
    const empty = document.createElement("p");
    empty.className = "history-empty";
    empty.textContent = "No activities yet. Start your journey! ✨";
    historyDiv.appendChild(empty);
    return;
  }

  history.slice(0, 10).forEach(item => {
    const row = document.createElement("div");
    row.className = `history-item ${item.type === "positive" ? "positive" : "negative"}`;

    const symbol = document.createElement("span");
    symbol.className = "history-symbol";
    symbol.textContent = item.type === "positive" ? "🪙" : "💡";

    const content = document.createElement("div");
    const title = document.createElement("div");
    const amount = Number(item.amount);
    title.textContent = `${amount > 0 ? "+" : ""}${amount} Coins — ${item.activity}`;

    const date = document.createElement("small");
    const parsed = new Date(item.date);
    date.textContent = Number.isNaN(parsed.getTime()) ? "Previous activity" : parsed.toLocaleString();

    content.append(title, date);
    row.append(symbol, content);
    historyDiv.appendChild(row);
  });
}

function renderDashboard() {
  const data = currentData();
  const profile = profiles[activeProfile];
  document.getElementById("selectedName").textContent = profile.name;
  document.getElementById("welcomeText").textContent = profile.greeting;
  document.getElementById("coins").textContent = data.coins.toLocaleString("en-US");

  const today = todayKey();
  const todayHistory = data.history.filter(item => item.date && item.date.slice(0, 10) === today);
  const goodCount = todayHistory.filter(item => item.type === "positive").length;
  const badCount = todayHistory.filter(item => item.type === "negative").length;
  const todayCoins = todayHistory.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  document.getElementById("goodCount").textContent = goodCount;
  document.getElementById("badCount").textContent = badCount;
  document.getElementById("todayCoins").textContent = todayCoins > 0 ? `+${todayCoins}` : String(todayCoins);

  const target = 10;
  const percent = Math.min(100, Math.round((goodCount / target) * 100));
  document.getElementById("progressFill").style.width = `${percent}%`;
  document.getElementById("progressPercent").textContent = `${percent}%`;
  document.getElementById("progressText").textContent = `${goodCount} good deeds completed`;

  renderHistory();
}

function selectProfile(profileId) {
  if (!profiles[profileId]) return;
  activeProfile = profileId;
  document.querySelectorAll(".profile-card").forEach(button => {
    const selected = button.dataset.profile === activeProfile;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderDashboard();
}

document.querySelectorAll(".profile-card").forEach(button => {
  button.addEventListener("click", () => selectProfile(button.dataset.profile));
});

document.getElementById("resetButton").addEventListener("click", () => {
  const name = profiles[activeProfile].name;
  const confirmed = confirm(`Reset ${name}'s coins and activity history? The other profile will not be changed.`);
  if (!confirmed) return;

  allData[activeProfile] = emptyProfileData();
  saveData();
  renderDashboard();
  showToast(`${name}'s reward account has been reset.`);
});

renderTasks();
selectProfile("abdullah");
