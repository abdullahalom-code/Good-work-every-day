"use strict";

// =====================================
// ABDULLAH ALOM - REWARD SYSTEM
// =====================================

const STORAGE_COINS = "abdullahCoins";
const STORAGE_HISTORY = "abdullahHistory";

let coins = Number(localStorage.getItem(STORAGE_COINS)) || 0;

let historyList = [];

try {
    historyList = JSON.parse(
        localStorage.getItem(STORAGE_HISTORY)
    ) || [];
} catch {
    historyList = [];
}


// =====================================
// GOOD ACTIVITIES
// =====================================

const goodActivities = [
    "Perform Fajr Prayer",
    "Perform Dhuhr Prayer",
    "Perform Asr Prayer",
    "Perform Maghrib Prayer",
    "Perform Isha Prayer",
    "Read the Holy Quran",
    "Give Salam to Others",
    "Greet Your Parents with Salam",
    "Help Someone in Need",
    "Finish Class Homework",
    "Avoid Mischief",
    "Read the Sleeping Dua",
    "Read the Morning Dua",
    "Respect Your Parents",
    "Speak the Truth",
    "Help Your Friends",
    "Keep Your Room Clean",
    "Listen to Your Parents",
    "Respect Your Teachers",
    "Read Islamic Books",
    "Share with Others",
    "Keep Your Promises",
    "Study on Time",
    "Be Kind to Everyone",
    "Perform Sunnah Prayers"
];


// =====================================
// BAD ACTIVITIES
// =====================================

const badActivities = [
    "Miss Fajr Prayer",
    "Miss Dhuhr Prayer",
    "Miss Asr Prayer",
    "Miss Maghrib Prayer",
    "Miss Isha Prayer",
    "Do Not Read the Holy Quran",
    "Do Not Give Salam",
    "Do Not Greet Your Parents",
    "Refuse to Help Others",
    "Leave Homework Unfinished",
    "Do Mischief",
    "Skip the Sleeping Dua",
    "Skip the Morning Dua",
    "Disrespect Your Parents",
    "Tell Lies",
    "Fight with Friends",
    "Keep Your Room Messy",
    "Disobey Your Parents",
    "Disrespect Your Teachers",
    "Waste Study Time",
    "Refuse to Share",
    "Break Your Promises",
    "Play During Study Time",
    "Be Unkind to Others",
    "Skip Sunnah Prayers"
];


// =====================================
// HELPER FUNCTIONS
// =====================================

function todayKey() {
    const d = new Date();

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function saveData() {
    localStorage.setItem(STORAGE_COINS, String(coins));
    localStorage.setItem(STORAGE_HISTORY, JSON.stringify(historyList));
}

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);
}


// =====================================
// COIN SOUND
// =====================================

let audioContext = null;

function playSound(type) {
    try {
        audioContext = audioContext ||
            new (window.AudioContext || window.webkitAudioContext)();

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        const now = audioContext.currentTime;

        oscillator.type = "sine";

        if (type === "good") {
            oscillator.frequency.setValueAtTime(950, now);
            oscillator.frequency.exponentialRampToValueAtTime(
                1550, now + 0.12
            );
        } else {
            oscillator.frequency.setValueAtTime(420, now);
            oscillator.frequency.exponentialRampToValueAtTime(
                230, now + 0.18
            );
        }

        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(
            0.001, now + 0.3
        );

        oscillator.start(now);
        oscillator.stop(now + 0.3);

    } catch (error) {
        console.log("Sound unavailable", error);
    }
}


// =====================================
// UPDATE COIN BALANCE
// =====================================

function updateCoins() {
    document.getElementById("coins").textContent =
        coins.toLocaleString("en-US");
}


// =====================================
// ADD HISTORY
// =====================================

function addHistory(amount, activity, type) {

    historyList.unshift({
        amount,
        activity,
        type,
        date: new Date().toISOString()
    });

    historyList = historyList.slice(0, 100);

    saveData();
    renderHistory();
    updateStats();
}


// =====================================
// ADD COINS
// =====================================

function addCoins(activity) {

    coins += 5;

    saveData();
    updateCoins();

    playSound("good");

    addHistory("+5", activity, "positive");

    showToast("🎉 Great Job! +5 Coins Earned!");

}


// =====================================
// REMOVE COINS
// =====================================

function removeCoins(activity) {

    if (coins < 2) {
        showToast("Not enough coins!");
        return;
    }

    coins -= 2;

    saveData();
    updateCoins();

    playSound("bad");

    addHistory("-2", activity, "negative");

    showToast("⚠️ -2 Coins Deducted");

}


// =====================================
// DAILY STATISTICS
// =====================================

function updateStats() {

    const today = todayKey();

    const todayHistory = historyList.filter(item => {
        return item.date &&
            item.date.slice(0, 10) === today;
    });

    const goodCount = todayHistory.filter(
        item => item.type === "positive"
    ).length;

    const badCount = todayHistory.filter(
        item => item.type === "negative"
    ).length;

    const todayCoins = todayHistory.reduce(
        (sum, item) => sum + Number(item.amount),
        0
    );

    document.getElementById("goodCount").textContent = goodCount;

    document.getElementById("badCount").textContent = badCount;

    document.getElementById("todayCoins").textContent =
        todayCoins > 0 ? "+" + todayCoins :
        String(todayCoins);

    // Daily target: 10 good deeds

    const target = 10;

    const percentage = Math.min(
        100,
        Math.round((goodCount / target) * 100)
    );

    document.getElementById("progressFill").style.width =
        percentage + "%";

    document.getElementById("progressPercent").textContent =
        percentage + "%";

    document.getElementById("progressText").textContent =
        `${goodCount} good deeds completed`;

}


// =====================================
// RENDER ACTIVITY HISTORY
// =====================================

function renderHistory() {

    const historyDiv = document.getElementById("history");

    historyDiv.replaceChildren();

    if (historyList.length === 0) {

        const empty = document.createElement("p");

        empty.textContent = "No activities yet. Start your journey! 🌟";

        empty.style.cssText =
            "text-align:center;padding:20px;color:#8993a8;font-size:12px;";

        historyDiv.appendChild(empty);

        return;
    }

    historyList.slice(0, 10).forEach(item => {

        const row = document.createElement("div");

        row.className = "history-item " + item.type;

        const symbol = document.createElement("span");

        symbol.className = "history-symbol";

        symbol.textContent =
            item.type === "positive" ? "🪙" : "⚠️";

        const content = document.createElement("div");

        const title = document.createElement("div");

        title.textContent =
            `${item.amount} Coins — ${item.activity}`;

        const date = document.createElement("small");

        const parsedDate = new Date(item.date);

        date.textContent = isNaN(parsedDate.getTime())
            ? "Previous activity"
            : parsedDate.toLocaleString();

        content.append(title, date);

        row.append(symbol, content);

        historyDiv.appendChild(row);

    });

}


// =====================================
// RENDER ACTIVITY BUTTONS
// =====================================

function renderTasks() {

    const goodDiv = document.getElementById("goodTasks");
    const badDiv = document.getElementById("badTasks");

    goodDiv.replaceChildren();
    badDiv.replaceChildren();

    goodActivities.forEach(activity => {

        const task = document.createElement("div");
        task.className = "task";

        const name = document.createElement("span");
        name.className = "task-name";
        name.textContent = "🌟 " + activity;

        const button = document.createElement("button");
        button.className = "good-btn";
        button.textContent = "+5 Coins";

        button.addEventListener("click", () => {
            addCoins(activity);
        });

        task.append(name, button);
        goodDiv.appendChild(task);

    });

    badActivities.forEach(activity => {

        const task = document.createElement("div");
        task.className = "task";

        const name = document.createElement("span");
        name.className = "task-name";
        name.textContent = "⚠️ " + activity;

        const button = document.createElement("button");
        button.className = "bad-btn";
        button.textContent = "-2 Coins";

        button.addEventListener("click", () => {
            removeCoins(activity);
        });

        task.append(name, button);
        badDiv.appendChild(task);

    });

}


// =====================================
// RESET COINS AND HISTORY
// =====================================

document.getElementById("resetButton")
    .addEventListener("click", () => {

        const confirmReset = confirm(
            "Are you sure you want to reset all coins and history?"
        );

        if (!confirmReset) return;

        coins = 0;
        historyList = [];

        saveData();

        updateCoins();
        renderHistory();
        updateStats();

        showToast("All coins and history reset!");

    });


// =====================================
// START WEBSITE
// =====================================

renderTasks();

updateCoins();

renderHistory();

updateStats();
