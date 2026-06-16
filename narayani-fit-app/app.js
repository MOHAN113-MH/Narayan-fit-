const state = {
  activeScreen: "onboarding",
  step: 0,
  profile: null,
  planSeed: 0,
  streak: 7,
  caloriesLogged: 940,
  water: 5,
  workoutComplete: false,
  diet: "Vegetarian",
  joinedChallenge: false,
  timerSeconds: 45,
  timerId: null,
  breathId: null,
};

const screens = [...document.querySelectorAll(".screen")];
const tabs = [...document.querySelectorAll(".tab")];
const titles = {
  onboarding: ["Your wellness journey", "Narayani Fit"],
  dashboard: ["Your wellness journey", "Home"],
  workout: ["Train with intention", "Workout"],
  nutrition: ["Indian meal planning", "Nutrition"],
  wellness: ["Mind and recovery", "Wellness"],
  community: ["Stay accountable", "Community"],
  analytics: ["Progress report", "Analytics"],
};

const profileForm = document.querySelector("#profileForm");
const nextStep = document.querySelector("#nextStep");
const prevStep = document.querySelector("#prevStep");
const generatePlan = document.querySelector("#generatePlan");
const daysRange = profileForm.elements.days;
const minutesRange = profileForm.elements.minutes;

const workouts = {
  "Weight loss": [
    ["D1", "Metabolic circuit", "Squat to press, step-ups, incline pushups, mountain climbers"],
    ["D2", "Yoga mobility", "Sun salutations, hip openers, deep breathing"],
    ["D3", "Core and walk", "Plank ladder, dead bugs, 25-minute brisk walk"],
    ["D4", "Lower body burn", "Glute bridges, lunges, calf raises, wall sit"],
  ],
  Strength: [
    ["D1", "Push strength", "Pushups, shoulder taps, pike press, triceps dips"],
    ["D2", "Leg foundation", "Goblet squats, split squats, hinges, calf raises"],
    ["D3", "Pull and core", "Rows, reverse snow angels, planks, bird dogs"],
    ["D4", "Progressive overload", "Tempo reps, pauses, controlled finishers"],
  ],
  Flexibility: [
    ["D1", "Spine and hips", "Cat-cow, lunges, hamstring floss, pigeon"],
    ["D2", "Yoga flow", "Sun A, warrior sequence, balance practice"],
    ["D3", "Shoulder reset", "Wall slides, thread the needle, chest opener"],
    ["D4", "Recovery stretch", "Long holds, breath-led cooldown"],
  ],
  "Stress balance": [
    ["D1", "Calm strength", "Low-impact circuit, long exhales between sets"],
    ["D2", "Breath yoga", "Box breathing, gentle flow, guided relaxation"],
    ["D3", "Walk reset", "Zone-2 walk, gratitude note, mobility"],
    ["D4", "Sleep prep", "Stretching, body scan, screen-off ritual"],
  ],
};

const vegMeals = [
  ["Mon", "Moong dal chilla, curd, cucumber salad"],
  ["Tue", "Paneer bhurji bowl with millet roti"],
  ["Wed", "Rajma rice, sprouts, lemon chaas"],
  ["Thu", "Dosa with sambar and coconut chutney"],
  ["Fri", "Chole, quinoa, carrot kachumber"],
  ["Sat", "Tofu tikka wrap with mint yoghurt"],
  ["Sun", "Khichdi, roasted papad, beet raita"],
];

const nonVegMeals = [
  ["Mon", "Egg bhurji, millet roti, fruit"],
  ["Tue", "Chicken tikka bowl with salad"],
  ["Wed", "Fish curry, rice, cucumber raita"],
  ["Thu", "Omelette dosa with sambar"],
  ["Fri", "Keema lettuce cups and dal soup"],
  ["Sat", "Grilled chicken wrap with curd dip"],
  ["Sun", "Prawn pulao, sprouts, lemon chaas"],
];

const exerciseBank = [
  ["01", "Bodyweight squats", "3 sets x 12 reps", "Legs"],
  ["02", "Incline pushups", "3 sets x 10 reps", "Push"],
  ["03", "Reverse lunges", "3 sets x 8 each", "Balance"],
  ["04", "Plank shoulder taps", "3 sets x 20 taps", "Core"],
  ["05", "Sun salutation", "5 slow rounds", "Yoga"],
];

function saveState() {
  const persistable = { ...state, timerId: null, breathId: null };
  localStorage.setItem("narayaniFitState", JSON.stringify(persistable));
}

function loadState() {
  const saved = localStorage.getItem("narayaniFitState");
  if (!saved) return;
  Object.assign(state, JSON.parse(saved));
  if (state.profile) state.activeScreen = "dashboard";
}

function navigate(screen) {
  state.activeScreen = screen;
  screens.forEach((item) => item.classList.toggle("active", item.id === screen));
  tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.nav === screen));
  document.querySelector(".tabbar").classList.toggle("visible", screen !== "onboarding");
  document.querySelector("#backButton").style.visibility = screen === "onboarding" ? "hidden" : "visible";
  document.querySelector("#sectionEyebrow").textContent = titles[screen][0];
  document.querySelector("#screenTitle").textContent = titles[screen][1];
  saveState();
}

function getProfileData() {
  const data = new FormData(profileForm);
  return {
    goal: data.get("goal"),
    age: Number(data.get("age")),
    height: Number(data.get("height")),
    weight: Number(data.get("weight")),
    target: Number(data.get("target")),
    activity: data.get("activity"),
    diet: data.get("diet"),
    days: Number(data.get("days")),
    minutes: Number(data.get("minutes")),
  };
}

function showStep(step) {
  state.step = Math.max(0, Math.min(4, step));
  document.querySelectorAll(".step").forEach((node, index) => {
    node.classList.toggle("active", index === state.step);
  });
  document.querySelectorAll(".progress-dot").forEach((node, index) => {
    node.classList.toggle("active", index <= state.step);
  });
  prevStep.disabled = state.step === 0;
  nextStep.classList.toggle("hidden", state.step === 4);
  generatePlan.classList.toggle("hidden", state.step !== 4);
}

function buildPlan() {
  const profile = state.profile || getProfileData();
  const source = workouts[profile.goal] || workouts["Weight loss"];
  const shift = state.planSeed % source.length;
  return [...source.slice(shift), ...source.slice(0, shift)].slice(0, profile.days);
}

function renderPlan() {
  const profile = state.profile || getProfileData();
  const plan = buildPlan();
  document.querySelector("#todayFocus").textContent = plan[0][1];
  document.querySelector("#todayMeta").textContent = `${profile.minutes} min - ${plan.length} days/week - ${profile.activity}`;
  document.querySelector("#workoutName").textContent = plan[0][1];
  document.querySelector("#workoutDescription").textContent = `${profile.goal} plan for ${profile.minutes} minutes with ${profile.activity.toLowerCase()} pacing.`;
  document.querySelector("#caloriesGoal").textContent = estimateCalories(profile).toString();
  document.querySelector("#calorieValue").textContent = estimateCalories(profile).toLocaleString("en-IN");

  document.querySelector("#planList").innerHTML = plan
    .map(
      ([day, title, detail]) => `
      <article class="plan-item">
        <span class="tag">${day}</span>
        <div><strong>${title}</strong><p>${detail}</p></div>
        <span>${profile.minutes}m</span>
      </article>`
    )
    .join("");
}

function estimateCalories(profile) {
  const base = profile.goal === "Weight loss" ? 1620 : profile.goal === "Strength" ? 2050 : 1780;
  return base + (profile.activity === "Advanced" ? 180 : profile.activity === "Moderate" ? 80 : 0);
}

function renderExercises() {
  document.querySelector("#exerciseList").innerHTML = exerciseBank
    .map(
      ([id, name, reps, focus]) => `
      <label class="exercise-item">
        <span class="tag">${id}</span>
        <div><strong>${name}</strong><p>${reps} - ${focus}</p></div>
        <input type="checkbox" />
      </label>`
    )
    .join("");
}

function renderMeals() {
  const entries = JSON.parse(localStorage.getItem("narayaniMeals") || "[]");
  document.querySelector("#caloriesLogged").textContent = state.caloriesLogged.toString();
  document.querySelector("#mealList").innerHTML =
    entries.length === 0
      ? `<article class="meal-item"><span class="tag">AM</span><div><strong>Masala oats</strong><p>320 kcal - breakfast logged</p></div><span>Done</span></article>
         <article class="meal-item"><span class="tag">PM</span><div><strong>Paneer rice bowl</strong><p>620 kcal - lunch logged</p></div><span>Done</span></article>`
      : entries
          .map(
            (meal) => `<article class="meal-item"><span class="tag">+</span><div><strong>${meal.name}</strong><p>${meal.calories} kcal - added now</p></div><span>Done</span></article>`
          )
          .join("");
}

function renderMealPlan() {
  const meals = state.diet === "Vegetarian" ? vegMeals : nonVegMeals;
  document.querySelector("#toggleDiet").textContent = state.diet;
  document.querySelector("#mealPlan").innerHTML = meals
    .map(([day, meal]) => `<article class="meal-day"><strong>${day}</strong><span>${meal}</span></article>`)
    .join("");
}

function renderHabits() {
  const completed = [true, true, true, true, false, true, false];
  document.querySelector("#habitRow").innerHTML = completed.map((done) => `<span class="habit ${done ? "done" : ""}"></span>`).join("");
}

function renderWellness() {
  const sessions = [
    ["Yoga", "Beginner hip opening - 18 min"],
    ["Meditation", "Body scan for sleep - 12 min"],
    ["Breath", "4-4-4-4 box breathing - 5 min"],
  ];
  document.querySelector("#sessionGrid").innerHTML = sessions
    .map(([name, detail]) => `<article class="session-item"><span class="tag">${name.slice(0, 2)}</span><div><strong>${name}</strong><p>${detail}</p></div><span>Play</span></article>`)
    .join("");
}

function renderCommunity() {
  const leaders = [
    ["1", "Ananya", "2,840 pts"],
    ["2", "Rohan", "2,510 pts"],
    ["3", "You", state.joinedChallenge ? "2,260 pts" : "1,980 pts"],
  ];
  document.querySelector("#joinChallenge").textContent = state.joinedChallenge ? "Joined" : "Join Challenge";
  document.querySelector("#leaderboard").innerHTML = leaders
    .map(([rank, name, points]) => `<article class="leader-row"><span class="tag">${rank}</span><div><strong>${name}</strong><p>Weekly leaderboard</p></div><span>${points}</span></article>`)
    .join("");
  document.querySelector("#badges").innerHTML = ["7-day streak", "Hydration hero", "Yoga starter"]
    .map((badge) => `<div class="badge">${badge}</div>`)
    .join("");
}

function renderAnalytics() {
  const values = [1320, 1740, 1510, 1880, 1640, 1990, 1760];
  const out = [1680, 1840, 1740, 1920, 1810, 2070, 1900];
  const max = 2200;
  const xStep = 300 / (values.length - 1);
  const line = (items) => items.map((value, index) => `${10 + index * xStep},${140 - (value / max) * 120}`).join(" ");
  document.querySelector("#calorieChart").innerHTML = `
    <polyline points="${line(out)}" fill="none" stroke="#1f9d76" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></polyline>
    <polyline points="${line(values)}" fill="none" stroke="#e76455" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></polyline>
    ${values.map((value, index) => `<circle cx="${10 + index * xStep}" cy="${140 - (value / max) * 120}" r="4" fill="#e76455"></circle>`).join("")}
  `;
  const levels = [3, 2, 3, 3, 1, 2, 0, 3, 3, 2, 1, 3, 2, 3, 0, 1, 3, 3, 2, 2, 3, 1, 2, 3, 3, 2, 1, 3];
  document.querySelector("#heatmap").innerHTML = levels.map((level) => `<span class="heat level-${level}"></span>`).join("");
}

function formatTimer(seconds) {
  return `00:${String(seconds).padStart(2, "0")}`;
}

function setTimer(seconds) {
  state.timerSeconds = seconds;
  document.querySelector("#timerDisplay").textContent = formatTimer(state.timerSeconds);
}

function startTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
    document.querySelector("#timerToggle").textContent = "Start";
    return;
  }
  document.querySelector("#timerToggle").textContent = "Pause";
  state.timerId = setInterval(() => {
    setTimer(Math.max(0, state.timerSeconds - 1));
    if (state.timerSeconds === 0) {
      clearInterval(state.timerId);
      state.timerId = null;
      document.querySelector("#timerToggle").textContent = "Restart";
      setTimeout(() => setTimer(45), 800);
    }
  }, 1000);
}

function renderChatIntro() {
  document.querySelector("#chatLog").innerHTML = `
    <div class="chat-bubble">Can I eat rice at dinner?</div>
    <div class="chat-bubble coach">Yes. Keep the portion measured, add dal or paneer for protein, and finish with vegetables.</div>
  `;
}

function renderAll() {
  renderPlan();
  renderExercises();
  renderMeals();
  renderMealPlan();
  renderHabits();
  renderWellness();
  renderCommunity();
  renderAnalytics();
  renderChatIntro();
  document.querySelector("#streakValue").textContent = state.streak.toString();
  document.querySelector("#waterCount").textContent = state.water.toString();
  document.querySelector("#dailyScore").textContent = state.workoutComplete ? "91" : "82";
}

nextStep.addEventListener("click", () => showStep(state.step + 1));
prevStep.addEventListener("click", () => showStep(state.step - 1));
daysRange.addEventListener("input", () => (document.querySelector("#daysOutput").textContent = `${daysRange.value} days per week`));
minutesRange.addEventListener("input", () => (document.querySelector("#minutesOutput").textContent = `${minutesRange.value} minutes per day`));

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.profile = getProfileData();
  state.diet = state.profile.diet === "Non-vegetarian" ? "Non-vegetarian" : "Vegetarian";
  renderAll();
  navigate("dashboard");
});

document.querySelector("#regeneratePlan").addEventListener("click", () => {
  state.planSeed += 1;
  renderPlan();
  saveState();
});

document.querySelector("#timerToggle").addEventListener("click", startTimer);
document.querySelector("#completeWorkout").addEventListener("click", () => {
  state.workoutComplete = true;
  state.streak += 1;
  document.querySelector("#dailyScore").textContent = "91";
  document.querySelector("#streakValue").textContent = state.streak.toString();
  saveState();
});

document.querySelector("#mealForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const name = data.get("meal")?.toString().trim();
  const calories = Number(data.get("calories"));
  if (!name || !calories) return;
  const entries = JSON.parse(localStorage.getItem("narayaniMeals") || "[]");
  entries.unshift({ name, calories });
  localStorage.setItem("narayaniMeals", JSON.stringify(entries.slice(0, 5)));
  state.caloriesLogged += calories;
  event.currentTarget.reset();
  renderMeals();
  saveState();
});

document.querySelector("#addWater").addEventListener("click", () => {
  state.water = Math.min(8, state.water + 1);
  document.querySelector("#waterCount").textContent = state.water.toString();
  saveState();
});

document.querySelector("#toggleDiet").addEventListener("click", () => {
  state.diet = state.diet === "Vegetarian" ? "Non-vegetarian" : "Vegetarian";
  renderMealPlan();
  saveState();
});

document.querySelector("#moodForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const mood = Number(data.get("mood"));
  const stress = Number(data.get("stress"));
  const tips = [
    "Tip: Keep today's session gentle and prioritize sleep.",
    "Tip: Try 5 minutes of box breathing before your next meal.",
    "Tip: Energy looks good. Add a short strength finisher today.",
    "Tip: Pair lunch with a walk to improve glucose control and mood.",
  ];
  document.querySelector("#wellnessTip").textContent = stress > 3 ? tips[0] : mood > 3 ? tips[2] : tips[1];
  saveState();
});

document.querySelector("#breathButton").addEventListener("click", () => {
  const orb = document.querySelector("#breathOrb");
  const labels = ["Inhale", "Hold", "Exhale", "Hold"];
  let index = 0;
  clearInterval(state.breathId);
  orb.textContent = labels[index];
  orb.classList.add("expand");
  state.breathId = setInterval(() => {
    index = (index + 1) % labels.length;
    orb.textContent = labels[index];
    orb.classList.toggle("expand", labels[index] === "Inhale" || labels[index] === "Hold");
  }, 3500);
  setTimeout(() => {
    clearInterval(state.breathId);
    orb.textContent = "Done";
    orb.classList.remove("expand");
  }, 60000);
});

document.querySelector("#joinChallenge").addEventListener("click", () => {
  state.joinedChallenge = true;
  renderCommunity();
  saveState();
});

document.querySelector("#chatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = event.currentTarget.elements.message;
  const message = input.value.trim();
  if (!message) return;
  const log = document.querySelector("#chatLog");
  log.insertAdjacentHTML("beforeend", `<div class="chat-bubble">${message}</div>`);
  const lower = message.toLowerCase();
  const reply = lower.includes("meal")
    ? "Try a balanced plate: half vegetables, one quarter protein, one quarter carbs, plus curd if it suits you."
    : lower.includes("workout")
      ? "Keep the session short today: 3 rounds, clean form, and stop two reps before failure."
      : "I would keep it simple today: one clear workout, enough water, and a sleep wind-down alarm.";
  log.insertAdjacentHTML("beforeend", `<div class="chat-bubble coach">${reply}</div>`);
  input.value = "";
  log.scrollTop = log.scrollHeight;
});

document.querySelector("#downloadReport").addEventListener("click", (event) => {
  event.currentTarget.textContent = "Report Ready";
  document.querySelector("#reportText").textContent = "PDF export is staged in the product flow. In production this connects to a monthly report generator.";
});

document.querySelector("#resetButton").addEventListener("click", () => {
  localStorage.removeItem("narayaniFitState");
  localStorage.removeItem("narayaniMeals");
  window.location.reload();
});

document.querySelector("#backButton").addEventListener("click", () => navigate("dashboard"));
document.querySelectorAll("[data-nav]").forEach((node) => node.addEventListener("click", () => navigate(node.dataset.nav)));

loadState();
showStep(state.step);
if (!state.profile) state.profile = getProfileData();
renderAll();
navigate(state.activeScreen);
setTimer(state.timerSeconds);
