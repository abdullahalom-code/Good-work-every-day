/* =====================================
   TWO PERSON COIN REWARD SYSTEM
===================================== */

// PROFILES

const profiles = {
    abdullah: {
        name: "Abdullah Alom",
        photo: "images/abdullah.jpg"
    },

    redwana: {
        name: "Redwana",
        photo: "images/redwana.jpg"
    }
};

let currentPerson = "abdullah";

// STORAGE KEY

const STORAGE_KEY = "twoPersonCoinRewardV1";

let allData = {};

try {
    allData = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
    ) || {};
} catch {
    allData = {};
}

// MIGRATE OLD ABDULLAH DATA

if (!allData.abdullah) {
    let oldCoins = Number(
        localStorage.getItem("abdullahCoins")
    ) || 0;

    let oldHistory = [];

    try {
        oldHistory = JSON.parse(
            localStorage.getItem("abdullahHistory")
        ) || [];
    } catch {
        oldHistory = [];
    }

    allData.abdullah = {
        coins: oldCoins,
        history: oldHistory
    };
}

// INITIALIZE BOTH PROFILES

Object.keys(profiles).forEach(person => {

    if (!allData[person]) {
        allData[person] = {
            coins: 0,
            history: []
        };
    }

});

function saveData() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(allData)
    );

}

function getCurrentData() {
    return allData[currentPerson];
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

    "Skip Reading the Holy Quran",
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
// COIN SOUND
// =====================================

let audioContext;

function playCoinSound(type) {

    try {

        audioContext = audioContext ||
            new (window.AudioContext ||
            window.webkitAudioContext)();

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator =
            audioContext.createOscillator();

        const gain = audioContext.createGain();

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        const now = audioContext.currentTime;

        if (type === "good") {

            oscillator.type = "sine";

            oscillator.frequency.setValueAtTime(
                900, now
            );

            oscillator.frequency.exponentialRampToValueAtTime(
                1600, now + 0.12
            );

        } else {

            oscillator.type = "triangle";

            oscillator.frequency.setValueAtTime(
                500, now
            );

            oscillator.frequency.exponentialRampToValueAtTime(
                180, now + 0.20
            );

        }

        gain.gain.setValueAtTime(0.2, now);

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
// UPDATE COINS
// =====================================

function updateCoins() {

    const data = getCurrentData();

    document.getElementById("coins").textContent =
        data.coins;

    saveData();

}


// =====================================
// ADD COINS
// =====================================

function addCoins(activity) {

    const data = getCurrentData();

    data.coins += 5;

    playCoinSound("good");

    addHistory("+5", activity, "positive");

    updateCoins();

    document.getElementById("coinMessage").textContent =
        "🎉 Excellent! You earned 5 coins!";

}


// =====================================
// REMOVE COINS
// =====================================

function removeCoins(activity) {

    const data = getCurrentData();

    if (data.coins < 2) {

        alert("Not enough coins!");

        return;
    }

    data.coins -= 2;

    playCoinSound("bad");

    addHistory("-2", activity, "negative");

    updateCoins();

    document.getElementById("coinMessage").textContent =
        "Try to make better choices!";

}


// =====================================
// ACTIVITY HISTORY
// =====================================

function addHistory(amount, activity, type) {

    const data = getCurrentData();

    data.history.unshift({

        amount: amount,

        activity: activity,

        type: type,

        date: new Date().toLocaleString()

    });

    data.history = data.history.slice(0, 100);

    saveData();

    renderHistory();

}


function renderHistory() {

    const historyDiv =
        document.getElementById("history");

    historyDiv.replaceChildren();

    const history = getCurrentData().history;

    if (history.length === 0) {

        const empty = document.createElement("p");

        empty.textContent = "No activities yet.";

        historyDiv.appendChild(empty);

        return;
    }

    history.forEach(item => {

        const row = document.createElement("div");

        row.className =
            "history-item " + item.type;

        row.textContent =
            item.amount + " Coins — " +
            item.activity + " | " +
            item.date;

        historyDiv.appendChild(row);

    });

}


// =====================================
// RENDER ACTIVITIES
// =====================================

function renderTasks() {

    const goodDiv =
        document.getElementById("goodTasks");

    const badDiv =
        document.getElementById("badTasks");

    goodDiv.replaceChildren();
    badDiv.replaceChildren();


    // GOOD ACTIVITIES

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


    // BAD ACTIVITIES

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
// SWITCH PROFILE
// =====================================

function switchProfile(person) {

    if (!profiles[person]) return;

    currentPerson = person;

    const profile = profiles[person];

    document.getElementById("profileName").textContent =
        profile.name;

    const photo =
        document.getElementById("profilePhoto");

    photo.style.display = "block";
    photo.src = profile.photo;

    document.querySelectorAll(".profile-btn")
        .forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.person === person
            );

        });

    document.getElementById("coinMessage").textContent =
        "Keep doing good things!";

    updateCoins();

    renderHistory();

}


// =====================================
// PROFILE BUTTONS
// =====================================

document.querySelectorAll(".profile-btn")
    .forEach(button => {

        button.addEventListener("click", () => {

            switchProfile(button.dataset.person);

        });

    });


// =====================================
// RESET CURRENT PROFILE
// =====================================

document.getElementById("resetButton")
    .addEventListener("click", () => {

        const profileName =
            profiles[currentPerson].name;

        const confirmed = confirm(
            "Reset all coins and history for " +
            profileName + "?"
        );

        if (confirmed) {

            allData[currentPerson] = {
                coins: 0,
                history: []
            };

            saveData();

            updateCoins();

            renderHistory();

            document.getElementById("coinMessage")
                .textContent = "Your coins have been reset.";

        }

    });


// =====================================
// START WEBSITE
// =====================================

saveData();

renderTasks();

switchProfile("abdullah");
