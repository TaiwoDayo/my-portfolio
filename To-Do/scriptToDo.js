const taskInput = document.querySelector('#taskInput');
const addButton = document.querySelector('#addButton');
const taskList = document.querySelector('#taskList');
const clearAllButton = document.querySelector("#clearAllButton");

const allButton = document.querySelector("#allButton");
const activeButton = document.querySelector("#activeButton");
const completedButton = document.querySelector("#completedButton");

const taskCount = document.querySelector("#taskCount");


const tasks = []

let currentFilter = localStorage.getItem("currentFilter") || "all";

const priorityOrder = {
    high: 1,
    medium: 2,
    low: 3
};

function renderTask() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter((task) => task.completed === true);
    }

    if (currentFilter === "active") {
        filteredTasks = tasks.filter((task) => task.completed === false);
    }

    filteredTasks.sort ((a, b) => {
        const priorityDifference = priorityOrder[a.priority] - priorityOrder[b.priority];

        if (priorityDifference !== 0) {
            return priorityDifference;
        }

        return tasks.indexOf(b) - tasks.indexOf(a);
    });

    updateFilterButtons();

    taskCount.innerHTML = `<span>${tasks.length}</span> ${tasks.length === 1 ? "Task" : "Tasks"}`;

    if (filteredTasks.length === 0) {
        if (currentFilter === "completed") {
            taskList.textContent = "No completed tasks yet.";
        } else if (currentFilter === "active") {
            taskList.textContent = "No active tasks yet.";
        } else {
            taskList.textContent = "No tasks found";
        }

        return;
    }

    filteredTasks.forEach((task) => {
        displayTask(task);
    });
}

function displayTask(taskData) {
    const task = document.createElement("li");
    
    const taskTextElement = document.createElement("span");
    taskTextElement.textContent = taskData.text;

    const priorityElement = document.createElement("span");
    priorityElement.textContent = taskData.priority.toUpperCase() + " -";

    if (taskData.priority === "high") {
        priorityElement.classList.add("highPriority");
    } else if (taskData.priority === "medium") {
        priorityElement.classList.add("mediumPriority");
    } else if (taskData.priority === "low") {
        priorityElement.classList.add("lowPriority");
    }

    if (taskData.completed === true) {
        task.classList.toggle("completed");
    }

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.classList.add("deleteButton");

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.classList.add("editButton");

    task.appendChild(priorityElement);
    task.appendChild(taskTextElement);
    task.appendChild(editButton);
    task.appendChild(deleteButton);

    taskList.appendChild(task);

    task.addEventListener("click", () => {
        taskData.completed = !taskData.completed;
        
        localStorage.setItem("tasks", JSON.stringify(tasks));

        task.classList.toggle("completed");
    });

    editButton.addEventListener("click", (event) => {
        event.stopPropagation();

        const editInput = document.createElement("input");

        editInput.addEventListener("click", (event) => {
            event.stopPropagation();
        });
        editInput.value = taskData.text;

        taskTextElement.replaceWith(editInput);

        const saveButton = document.createElement("button");
        saveButton.textContent = "save";
        saveButton.classList.add("saveButton");

        const cancelButton = document.createElement("button");
        cancelButton.textContent = "Cancel";
        cancelButton.classList.add("cancelButton");

        editInput.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                saveButton.click();
            }
        })

        editInput.after(saveButton);
        saveButton.after(cancelButton);

        editButton.style.display = "none";
        deleteButton.style.display = "none";

        saveButton.addEventListener("click", (event) => {
            event.stopPropagation();

            const newText = editInput.value

            if (newText.trim() !== "") {
                taskData.text = newText;

                localStorage.setItem("tasks", JSON.stringify(tasks));

                taskTextElement.textContent = newText;

                editInput.replaceWith(taskTextElement);

                saveButton.remove();
                cancelButton.remove();

                editButton.style.display = "inline-block";
                deleteButton.style.display = "inline-block";
            }

            if (newText.trim() === "") {
                editInput.replaceWith(taskTextElement);
                saveButton.remove();
                cancelButton.remove();
            }
        });

        cancelButton.addEventListener("click", (event) => {
            event.stopPropagation();

            editInput.replaceWith(taskTextElement);

            saveButton.remove();
            cancelButton.remove();

            editButton.style.display = "inline-block";
            deleteButton.style.display = "inline-block";
        });
    });

    deleteButton.addEventListener("click", (event) => {
        event.stopPropagation();

        const confirmDelete = confirm("Are you sure you want to delete this task?");

        if (confirmDelete === false) {
            return;
        }

        const index = tasks.indexOf(taskData);
        
        tasks.splice(index, 1);

        localStorage.setItem("tasks", JSON.stringify(tasks));
        
        task.remove();

       taskCount.innerHTML = `<span>${tasks.length}</span> ${tasks.length === 1 ? "Task" : "Tasks"}`;
    });
}

function addTask(taskText, completed = false, priority = null) {
    if (taskText.trim() === "") {
    alert("Please enter a task!");
    return;
}

if (priority === null) {
    priority = prompt("Enter task priority: high, medium, or low");
}

if (
    priority !== "high" &&
    priority !== "medium" &&
    priority !== "low"
) {
    alert("please enter high, medium, low");
    return
}

tasks.push({
    text: taskText,
    completed: completed,
    priority: priority
});

taskCount.innerHTML = `<span>${tasks.length}</span> ${tasks.length === 1 ? "Task" : "Tasks"}`;

localStorage.setItem("tasks", JSON.stringify(tasks));

taskInput.value = "";

renderTask();
}

function updateFilterButtons() {

    allButton.classList.remove("active-filter");
    activeButton.classList.remove("active-filter");
    completedButton.classList.remove("active-filter");

    if (currentFilter === "all") {
        allButton.classList.add("active-filter");
    } else if (currentFilter === "active") {
        activeButton.classList.add("active-filter");
    } else if (currentFilter === "completed") {
        completedButton.classList.add("active-filter");
    }
}

allButton.addEventListener("click", () => {
    currentFilter = "all";
    localStorage.setItem("currentFilter", currentFilter);
    renderTask();
});

activeButton.addEventListener("click", () => {
    currentFilter = "active";
    localStorage.setItem("currentFilter", currentFilter);
    renderTask();
});

completedButton.addEventListener("click", () => {
    currentFilter = "completed";
    localStorage.setItem("currentFilter", currentFilter);
    renderTask();
});

const savedTasks = JSON.parse(localStorage.getItem("tasks")) || [];

savedTasks.forEach((task) => {
    addTask(task.text, task.completed, task.priority); 
});

renderTask();

addButton.addEventListener("click", () => {
addTask(taskInput.value);
});

clearAllButton.addEventListener("click", () => { 
    const confirmClear = confirm("Are you sure you want to delete all tasks?");

    if (confirmClear === false) {
        return
    }

    tasks.length = 0;
    taskList.innerHTML = "";
    localStorage.removeItem("tasks");
    taskCount.innerHTML = `<span>${tasks.length}</span> ${tasks.length === 1 ? "Task" : "Tasks"}`;
    renderTask();
});

taskInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        addTask(taskInput.value);
    }
});