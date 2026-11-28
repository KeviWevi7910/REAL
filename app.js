
let calendarOffset = 0;
const STORAGE_KEY = "real-workout-app-v1";

const workouts = {
  "Upper A": [
    { name: "Push-ups", weight: 0, reps: 10 },
    { name: "Dumbbell Row", weight: 0, reps: 10 },
    { name: "Shoulder Press", weight: 0, reps: 10 },
  ],
  "Lower A": [
    { name: "Squats", weight: 0, reps: 10 },
    { name: "Glute Bridge", weight: 0, reps: 10 },
    { name: "Calf Raises", weight: 0, reps: 12 },
  ],
  "Upper B": [
    { name: "Incline Push-ups", weight: 0, reps: 10 },
    { name: "Dumbbell Row", weight: 0, reps: 10 },
    { name: "Lateral Raises", weight: 0, reps: 10 },
  ],
  "Lower B": [
    { name: "Reverse Lunges", weight: 0, reps: 10 },
    { name: "Glute Bridge", weight: 0, reps: 10 },
    { name: "Calf Raises", weight: 0, reps: 12 },
  ]
};

const schedule = {
  1: "Upper A",
  2: "Lower A",
  4: "Upper B",
  5: "Lower B"
};

let savedData = loadData();
let currentWorkoutName = null;
let currentExercises = [];
let completedSets = {};
let setDetails = {};
let currentScreen = "home-screen";

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
      history: [],
      customWorkouts: {},
      settings: {}
    };
  } catch {
    return { history: [], customWorkouts: {}, settings: {} };
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(savedData));
}

function getWorkoutForDay(day = new Date().getDay()) {
  return schedule[day] || null;
}

function getExercises(workoutName) {
  return savedData.customWorkouts[workoutName] || workouts[workoutName] || [];
}

function getDateString(date = new Date()) {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
}

function getNextWorkout() {
  const today = new Date().getDay();

  for (let offset = 1; offset <= 7; offset++) {
    const day = (today + offset) % 7;
    if (schedule[day]) {
      return {
        name: schedule[day],
        date: new Date(Date.now() + offset * 86400000)
      };
    }
  }
  return null;
}

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  const target = document.getElementById(screenId);
  if (target) target.classList.add("active");

  document.querySelectorAll(".nav-button").forEach(button => {
    button.classList.toggle("active", button.dataset.screen === screenId);
  });

  currentScreen = screenId;

  if (screenId === "history-screen") renderHistory();
  if (screenId === "progress-screen") renderProgress();
  if (screenId === "settings-screen") renderSettings();
}

function renderHome() {
  const today = new Date();
  const workoutName = getWorkoutForDay(today.getDay());

  document.getElementById("today-date").textContent =
    getDateString(today).toUpperCase();

  const titleElement = document.getElementById("today-workout");
  const descriptionElement = document.getElementById("workout-description");
  const countElement = document.getElementById("exercise-count");
  const startButton = document.getElementById("start-workout");
  const tagElement = document.getElementById("workout-tag");
  const typeElement = document.getElementById("workout-type");

  if (workoutName) {
    const exercises = getExercises(workoutName);

    titleElement.textContent = workoutName;
    descriptionElement.textContent = "Your scheduled training session.";
    countElement.textContent = `${exercises.length} exercises`;
    tagElement.textContent = "TODAY";
    typeElement.textContent = "TRAINING DAY";

    startButton.disabled = false;
    startButton.textContent = "Start workout →";
    startButton.onclick = () => startWorkout(workoutName);
  } else {
    titleElement.textContent = "Rest day";
    descriptionElement.textContent = "Today is a day away from scheduled training.";
    countElement.textContent = "Recovery day";
    tagElement.textContent = "REST";
    typeElement.textContent = "RECOVERY";

    startButton.disabled = false;
    startButton.textContent = "View workouts →";
    startButton.onclick = () => showScreen("settings-screen");
  }

  const next = getNextWorkout();

  document.getElementById("next-workout").textContent =
    next ? next.name : "No upcoming workout";

  document.getElementById("next-workout-date").textContent =
    next ? next.date.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric"
    }) : "";

  updateWeeklyStats();
}

function startWorkout(workoutName) {
  currentWorkoutName = workoutName;
  currentExercises = getExercises(workoutName).map(exercise => ({ ...exercise }));
  completedSets = {};
  setDetails = {};

  currentExercises.forEach((exercise, index) => {
  completedSets[index] = [false, false, false];

  setDetails[index] = [
    { reps: exercise.reps, weight: exercise.weight },
    { reps: exercise.reps, weight: exercise.weight },
    { reps: exercise.reps, weight: exercise.weight }
  ];
});

  document.getElementById("workout-title").textContent = workoutName;
  document.getElementById("workout-day-label").textContent =
    getDateString().toUpperCase();

  document.getElementById("workout-subtitle").textContent =
    "Complete each set at your own pace.";

  renderWorkout();
  showScreen("workout-screen");
}

function renderWorkout() {
  const list = document.getElementById("exercise-list");
  list.innerHTML = "";

  currentExercises.forEach((exercise, exerciseIndex) => {
    const card = document.createElement("article");
    card.className = "exercise-card";

    const heading = document.createElement("h3");
    heading.textContent = exercise.name;
    card.appendChild(heading);

    const details = document.createElement("div");
    details.className = "exercise-details";

    const weightBox = document.createElement("div");
    weightBox.className = "detail-box";
    weightBox.innerHTML = `<span>Weight (lbs)</span><strong></strong>`;

    weightBox.querySelector("strong").textContent =
      exercise.weight === 0 ? "Bodyweight" : `${exercise.weight} lbs`;

    const repsBox = document.createElement("div");
    repsBox.className = "detail-box";
    repsBox.innerHTML = `<span>Target reps</span><strong></strong>`;

    repsBox.querySelector("strong").textContent = exercise.reps;

    details.appendChild(weightBox);
    details.appendChild(repsBox);
    card.appendChild(details);

    const setRow = document.createElement("div");
setRow.className = "set-row";

for (let setIndex = 0; setIndex < 3; setIndex++) {
  const setBox = document.createElement("div");
  setBox.className = "detail-box";

  const setData = setDetails[exerciseIndex][setIndex];

  setBox.innerHTML = `
    <strong>Set ${setIndex + 1}</strong>
    <label>Reps</label>
    <input type="number" min="1" class="set-reps" value="${setData.reps}">
    <label>Weight (lbs)</label>
    <input type="number" min="0" step="0.5" class="set-weight" value="${setData.weight}">
    <button class="set-button">${completedSets[exerciseIndex][setIndex] ? "✓ Completed" : "Complete set"}</button>
  `;

  const repsInput = setBox.querySelector(".set-reps");
  const weightInput = setBox.querySelector(".set-weight");
  const completeButton = setBox.querySelector(".set-button");

  repsInput.oninput = () => {
    setData.reps = Number(repsInput.value);
  };

  weightInput.oninput = () => {
    setData.weight = Number(weightInput.value);
  };

  completeButton.onclick = () => {
    completedSets[exerciseIndex][setIndex] =
      !completedSets[exerciseIndex][setIndex];

    renderWorkout();
  };

  setRow.appendChild(setBox);
}

card.appendChild(setRow);

    const restButton = document.createElement("button");
    restButton.className = "rest-button";
    restButton.textContent = "Start 60-second rest timer";

    restButton.onclick = () => startRestTimer(restButton);

    card.appendChild(restButton);
    list.appendChild(card);
  });

  updateWorkoutProgress();
}

function updateWorkoutProgress() {
  let total = 0;
  let completed = 0;

  Object.values(completedSets).forEach(sets => {
    total += sets.length;
    completed += sets.filter(Boolean).length;
  });

  document.getElementById("progress-text").textContent =
    `${completed} / ${total} sets`;

  document.getElementById("progress-fill").style.width =
    total ? `${(completed / total) * 100}%` : "0%";
}

function startRestTimer(button) {
  let remaining = 60;
  button.disabled = true;
  button.textContent = `Rest: ${remaining}s`;

  const timer = setInterval(() => {
    remaining--;

    if (remaining <= 0) {
      clearInterval(timer);
      button.disabled = false;
      button.textContent = "Rest complete — start again";
    } else {
      button.textContent = `Rest: ${remaining}s`;
    }
  }, 1000);
}

function finishWorkout() {
  if (!currentWorkoutName || currentExercises.length === 0) {
    alert("There is no workout to save.");
    return;
  }

  let completedCount = 0;

  Object.values(completedSets).forEach(sets => {
    completedCount += sets.filter(Boolean).length;
  });

  if (completedCount === 0) {
    alert("Complete at least one set before saving.");
    return;
  }

  if (!confirm("Save this workout to your history?")) return;

 const session = {
  id: Date.now(),
  date: new Date().toISOString(),
  workoutName: currentWorkoutName,
  exercises: currentExercises.map((exercise, index) => ({
    name: exercise.name,
    sets: completedSets[index].map((completed, setIndex) => ({
      completed,
      reps: setDetails[index][setIndex].reps,
      weight: setDetails[index][setIndex].weight
    }))
  }))
};

  savedData.history.unshift(session);
  saveData();

  alert("Workout saved!");

  currentWorkoutName = null;
  currentExercises = [];
  completedSets = {};

  renderHome();
  showScreen("home-screen");
}

function renderHistory() {
  const list = document.getElementById("history-list");
  list.innerHTML = "";

  if (!savedData.history.length) {
    list.innerHTML = `
      <div class="empty-state">
        Completed workouts will appear here.
      </div>
    `;
    return;
  }

  savedData.history.forEach(session => {
    const card = document.createElement("article");
    card.className = "history-card";

    const title = document.createElement("h3");
    title.textContent = session.workoutName;
    card.appendChild(title);

    const date = document.createElement("p");
    date.textContent = new Date(session.date).toLocaleString();
    card.appendChild(date);

    const listElement = document.createElement("ul");

    session.exercises.forEach(exercise => {
  const completed = exercise.sets.filter(set => set.completed).length;
  const item = document.createElement("li");

  const setSummary = exercise.sets.map((set, index) =>
    `Set ${index + 1}: ${set.reps} reps × ${set.weight} lbs`
  ).join(" | ");

  item.textContent =
    `${exercise.name} — ${completed}/3 sets completed. ${setSummary}`;

  listElement.appendChild(item);
});

    card.appendChild(listElement);
    list.appendChild(card);
  });
}

function updateWeeklyStats() {
  const now = new Date();
  const startOfWeek = new Date(now);
  const day = now.getDay();
  const daysFromMonday = (day + 6) % 7;

  startOfWeek.setDate(now.getDate() - daysFromMonday);
  startOfWeek.setHours(0, 0, 0, 0);

  const weeklySessions = savedData.history.filter(session => {
    return new Date(session.date) >= startOfWeek;
  });

  const weeklySets = weeklySessions.reduce((total, session) => {
    return total + session.exercises.reduce((exerciseTotal, exercise) => {
      return exerciseTotal + exercise.sets.filter(Boolean).length;
    }, 0);
  }, 0);

  document.getElementById("weekly-workouts").textContent =
    weeklySessions.length;

  document.getElementById("weekly-sets").textContent = weeklySets;
}

function renderProgress() {
  const container = document.getElementById("progress-content");

if (!savedData.history.length) {
  container.innerHTML = `
    <div class="empty-state">
      <h3>🏆 Your journey starts here</h3>
      <p>Complete your first workout to unlock your stats and personal records.</p>
    </div>

    <div class="settings-group" style="margin-top:20px">
      <h3>📅 Workout Calendar</h3>
      <div id="workout-calendar"></div>
    </div>
  `;

  renderWorkoutCalendar();
  return;
}

  const totalSessions = savedData.history.length;
const workoutWeeks = new Set(
  savedData.history.map(session => {
    const date = new Date(session.date);
    const startOfWeek = new Date(date);

    startOfWeek.setDate(date.getDate() - date.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    return startOfWeek.toISOString().split("T")[0];
  })
);

let weeklyStreak = 0;
const currentWeek = new Date();

while (true) {
  const weekStart = new Date(currentWeek);
  weekStart.setDate(currentWeek.getDate() - currentWeek.getDay());
  weekStart.setHours(0, 0, 0, 0);

  const weekKey = weekStart.toISOString().split("T")[0];

  if (!workoutWeeks.has(weekKey)) break;

  weeklyStreak++;
  currentWeek.setDate(currentWeek.getDate() - 7);
}
  let totalSets = 0;
  let totalCompletedSets = 0;

  savedData.history.forEach(session => {
    session.exercises.forEach(exercise => {
      totalSets += exercise.sets.length;
      totalCompletedSets += exercise.sets.filter(set =>
        typeof set === "object" ? set.completed : set
      ).length;
    });
  });

  const exerciseNames = [
    ...new Set(
      savedData.history.flatMap(session =>
        session.exercises.map(exercise => exercise.name)
      )
    )
  ];

 container.innerHTML = `
  <div class="stats-grid">
    <article class="stat-card">
      <span class="stat-label">TOTAL WORKOUTS</span>
      <strong>${totalSessions}</strong>
      <span class="stat-foot">saved sessions</span>
    </article>

    <article class="stat-card">
      <span class="stat-label">COMPLETED SETS</span>
      <strong>${totalCompletedSets}</strong>
      <span class="stat-foot">sets completed</span>
    </article>

    <article class="stat-card">
      <span class="stat-label">WEEKLY STREAK</span>
      <strong>${weeklyStreak}</strong>
      <span class="stat-foot">consecutive weeks</span>
    </article>
  </div>

  <div class="settings-group" style="margin-top:20px">
    <h3>🏆 Personal Records</h3>
    <div id="exercise-progress-list"></div>
  </div>

  <div class="settings-group" style="margin-top:20px">
    <h3>📅 Workout Calendar</h3>
    <div id="workout-calendar"></div>
  </div>
`;

  const exerciseList = document.getElementById("exercise-progress-list");

  exerciseNames.forEach(name => {
    let bestWeight = 0;
    let bestReps = 0;
    let appearances = 0;

    savedData.history.forEach(session => {
      session.exercises.forEach(exercise => {
        if (exercise.name !== name) return;

        appearances++;

        exercise.sets.forEach(set => {
          if (typeof set !== "object" || !set.completed) return;

          if (set.weight > bestWeight) {
            bestWeight = set.weight;
            bestReps = set.reps;
          }
        });
      });
    });

    const item = document.createElement("div");
    item.className = "history-card";

    const heading = document.createElement("h3");
    heading.textContent = name;

    const details = document.createElement("p");
   details.textContent =
  `Personal record: ${bestWeight} lbs × ${bestReps} reps · Logged ${appearances} times`;

    item.appendChild(heading);
    item.appendChild(details);

       exerciseList.appendChild(item);
  });

  renderWorkoutCalendar();
}

function renderSettings() {
  const container = document.getElementById("settings-content");

  container.innerHTML = `
    <div class="settings-group">
      <h3>Workout schedule</h3>
      <p>Monday — Upper A</p>
      <p>Tuesday — Lower A</p>
      <p>Thursday — Upper B</p>
      <p>Friday — Lower B</p>
    </div>

    <div class="settings-group">
      <h3>Data</h3>
      <p>Your workout history is stored locally in this browser.</p>
      <button class="secondary-button" id="export-data">
        Export backup
      </button>
      <button class="secondary-button" id="clear-history">
  Clear workout history
</button>
    </div>
  `;

  document.getElementById("export-data").onclick = exportData;
document.getElementById("clear-history").onclick = () => {
  if (!confirm("Delete all workout history? This cannot be undone.")) return;

  savedData.history = [];
  saveData();

  renderHome();
  renderProgress();

  alert("Workout history cleared!");
};
}

function exportData() {
  const file = new Blob(
    [JSON.stringify(savedData, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = "REAL-workout-backup.json";
  link.click();

  URL.revokeObjectURL(url);
}

document.querySelectorAll(".nav-button").forEach(button => {
  button.addEventListener("click", () => {
    showScreen(button.dataset.screen);
  });
});

document.getElementById("finish-workout").addEventListener("click", finishWorkout);

document.getElementById("back-home").addEventListener("click", () => {
  renderHome();
  showScreen("home-screen");
});

renderHome();
showScreen("home-screen");
// ===== REAL EXERCISE EDITOR =====

let editingExercises = [];

function renderEditor() {
  const workoutName = document.getElementById("edit-workout").value;
  editingExercises = getExercises(workoutName).map(exercise => ({ ...exercise }));

  drawEditorExercises();
}

function drawEditorExercises() {
  const container = document.getElementById("editor-exercises");
  container.innerHTML = "";

  editingExercises.forEach((exercise, index) => {
    const card = document.createElement("div");
    card.className = "exercise-card";

    card.innerHTML = `
      <label>Exercise name</label>
      <input type="text" class="editor-name" placeholder="Exercise name">

      <label>Weight (lbs — use 0 for bodyweight)</label>
      <input type="number" class="editor-weight" min="0" value="0">

      <label>Target reps</label>
      <input type="number" class="editor-reps" min="1" value="10">

      <button class="secondary-button remove-exercise">
        Remove exercise
      </button>
    `;

    card.querySelector(".editor-name").value = exercise.name;
    card.querySelector(".editor-weight").value = exercise.weight;
    card.querySelector(".editor-reps").value = exercise.reps;

    card.querySelector(".editor-name").oninput = event => {
      editingExercises[index].name = event.target.value;
    };

    card.querySelector(".editor-weight").oninput = event => {
      editingExercises[index].weight = Number(event.target.value);
    };

    card.querySelector(".editor-reps").oninput = event => {
      editingExercises[index].reps = Number(event.target.value);
    };

    card.querySelector(".remove-exercise").onclick = () => {
      editingExercises.splice(index, 1);
      drawEditorExercises();
    };

    container.appendChild(card);
  });
}

document.getElementById("edit-workout").onchange = renderEditor;

document.getElementById("add-exercise").onclick = () => {
  editingExercises.push({
    name: "",
    weight: 0,
    reps: 10
  });

  drawEditorExercises();
};

document.getElementById("save-exercises").onclick = () => {
  const workoutName = document.getElementById("edit-workout").value;

  if (editingExercises.some(exercise => !exercise.name.trim())) {
    alert("Please give every exercise a name.");
    return;
  }

  savedData.customWorkouts[workoutName] = editingExercises.map(exercise => ({
    name: exercise.name.trim(),
    weight: Number(exercise.weight),
    reps: Number(exercise.reps)
  }));

  saveData();
  renderHome();

  alert(`${workoutName} saved successfully!`);
};

renderEditor();
function renderWorkoutCalendar() {
  const calendar = document.getElementById("workout-calendar");
  if (!calendar) return;

 const today = new Date();

if (typeof calendarOffset === "undefined") {
  calendarOffset = 0;
}

const displayedDate = new Date(
  today.getFullYear(),
  today.getMonth() + calendarOffset,
  1
);

const year = displayedDate.getFullYear();
const month = displayedDate.getMonth();

  const workoutDates = new Set(
    savedData.history.map(session => {
      const date = new Date(session.date);
      return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    })
  );

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let html = `
    <div class="calendar-header">
      <button id="calendar-prev">←</button>
      <h3>${displayedDate.toLocaleString("default", { month: "long" })} ${year}</h3>
      <button id="calendar-next">→</button>
    </div>

    <div class="calendar-grid">
      <div>Sun</div><div>Mon</div><div>Tue</div>
      <div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
  `;

  for (let i = 0; i < firstDay; i++) {
    html += `<div></div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${year}-${month}-${day}`;
    const workedOut = workoutDates.has(dateKey);

    html += `
  <div
    class="calendar-day ${workedOut ? "workout-day" : ""}"
    data-day="${day}"
  >
    ${day}
  </div>
`;
  }

  html += `
  </div>
  <div id="calendar-details" class="calendar-details">
    <p>Select a green day to view your workout.</p>
  </div>
`;
  calendar.innerHTML = html;
  document.querySelectorAll(".calendar-day.workout-day").forEach(dayElement => {
  dayElement.onclick = () => {
    const selectedDay = Number(dayElement.dataset.day);

    const sessions = savedData.history.filter(session => {
      const date = new Date(session.date);

      return (
        date.getFullYear() === year &&
        date.getMonth() === month &&
        date.getDate() === selectedDay
      );
    });

    const details = document.getElementById("calendar-details");
details.innerHTML = "";

const heading = document.createElement("h4");
heading.textContent = `Workout on ${month + 1}/${selectedDay}/${year}`;
details.appendChild(heading);

sessions.forEach(session => {
  const workout = document.createElement("p");
  workout.textContent = session.workoutName;
  details.appendChild(workout);
});
  };
});
  document.getElementById("calendar-prev").onclick = () => {
  calendarOffset--;
  renderWorkoutCalendar();
};

document.getElementById("calendar-next").onclick = () => {
  calendarOffset++;
  renderWorkoutCalendar();
};
}