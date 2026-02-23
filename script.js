const taskInput = document.getElementById("taskInput");
const dueDateInput = document.getElementById("dueDate");
const addTaskBtn = document.getElementById("addTaskBtn");
const voiceBtn = document.getElementById("voiceBtn");
const taskContainer = document.getElementById("taskContainer");
const taskCount = document.getElementById("taskCount");
const clock = document.getElementById("clock");
const filters = document.querySelectorAll(".filter");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function speak(text) {
  const msg = new SpeechSynthesisUtterance(text);
  speechSynthesis.speak(msg);
}

function renderTasks() {
  taskContainer.innerHTML = "";

  let filtered = tasks.filter(task => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  filtered.forEach((task, index) => {
    const card = document.createElement("div");
    card.className = "task-card";
    if (task.completed) card.classList.add("completed");

    card.innerHTML = `
      <h3>${task.text}</h3>
      <small>Due: ${task.dueDate || "No date"}</small>
      <div class="actions">
        <button class="complete-btn">✔</button>
        <button class="delete-btn">✖</button>
      </div>
    `;

    card.querySelector(".complete-btn").onclick = () => {
      tasks[index].completed = !tasks[index].completed;
      saveTasks();
      renderTasks();
    };

    card.querySelector(".delete-btn").onclick = () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    };

    taskContainer.appendChild(card);
  });

  taskCount.textContent = `${tasks.length} Tasks`;
}

addTaskBtn.onclick = () => {
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({
    text,
    dueDate: dueDateInput.value,
    completed: false,
    notified: false
  });

  taskInput.value = "";
  dueDateInput.value = "";
  saveTasks();
  renderTasks();
};

filters.forEach(btn => {
  btn.onclick = () => {
    filters.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  };
});

renderTasks();


// CLOCK
function updateClock() {
  const now = new Date();
  clock.textContent = now.toLocaleTimeString();
}
setInterval(updateClock, 1000);
updateClock();


// ALARM SYSTEM
setInterval(() => {
  const now = new Date().getTime();

  tasks.forEach(task => {
    if (task.dueDate && !task.notified && !task.completed) {
      const due = new Date(task.dueDate).getTime();

      if (now >= due) {
        alert("Task due: " + task.text);
        speak("Reminder. Your task " + task.text + " is due now.");
        task.notified = true;
        saveTasks();
      }
    }
  });
}, 30000);


// SPEECH TO TEXT
let recognition;

if ('webkitSpeechRecognition' in window) {
  recognition = new webkitSpeechRecognition();
  recognition.continuous = false;
  recognition.lang = "en-US";

  recognition.onresult = function (event) {
    const transcript = event.results[0][0].transcript;
    taskInput.value = transcript;
  };
}

voiceBtn.onclick = () => {
  if (recognition) {
    recognition.start();
  } else {
    alert("Speech recognition not supported in this browser.");
  }
};
