

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

const allCount = document.getElementById("allCount");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");

const currentDate = document.getElementById("currentDate");
const filterButtons = document.querySelectorAll(".filter-button");

currentDate.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

const defaultTasks = [
    { id: 1, text: "Complete HTML assignment", completed: false },
    { id: 2, text: "Practice JavaScript arrays", completed: false },
    { id: 3, text: "Review CSS Flexbox", completed: true },
    { id: 4, text: "Push project to GitLab", completed: false },
    { id: 5, text: "Revise interview questions", completed: true }
];

let tasks;

try {
    const savedTasks = localStorage.getItem("taskflowTasks");
    tasks = savedTasks === null ? defaultTasks : JSON.parse(savedTasks);

    if (!Array.isArray(tasks)) {
        tasks = defaultTasks;
    }
} catch {
    tasks = defaultTasks;
}

let currentFilter = "all";

let nextId = tasks.reduce((largest, task) => {
    return Math.max(largest, Number(task.id) || 0);
}, 0) + 1;

function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

function displayTasks() {
    taskList.innerHTML = "";

    let visibleTasks = tasks;

    if (currentFilter === "pending") {
        visibleTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === "completed") {
        visibleTasks = tasks.filter(task => task.completed);
    }

    visibleTasks.forEach(task => {
        const taskItem = document.createElement("div");
        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Complete task");

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        const taskText = document.createElement("span");
        taskText.className = "task-text";
        taskText.textContent = task.text;

        const status = document.createElement("span");
        status.className = task.completed
            ? "task-status completed"
            : "task-status pending";
        status.textContent = task.completed ? "Completed" : "Pending";

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.type = "button";
        deleteButton.textContent = "♜";
        deleteButton.setAttribute("aria-label", "Delete task");
        deleteButton.title = "Delete task";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        taskItem.append(checkbox, taskText, status, deleteButton);
        taskList.appendChild(taskItem);
    });

    emptyMessage.hidden = visibleTasks.length !== 0;

    updateCounts();
}

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (text === "") {
        taskInput.focus();
        return;
    }

    tasks.push({
        id: nextId++,
        text: text,
        completed: false
    });

    currentFilter = "all";

    saveTasks();
    updateActiveFilter();
    displayTasks();

    taskInput.value = "";
    taskInput.focus();
});

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    displayTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    displayTasks();
}

function updateCounts() {
    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    allCount.textContent = tasks.length;
    pendingCount.textContent = pending;
    completedCount.textContent = completed;
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;
        updateActiveFilter();
        displayTasks();
    });
});

function updateActiveFilter() {
    filterButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );
    });
}

displayTasks();