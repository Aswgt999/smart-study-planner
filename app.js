// Smart Study Planner - app.js

document.addEventListener('DOMContentLoaded', () => {
    const taskForm = document.getElementById('task-form');
    const taskList = document.getElementById('task-list');
    const timeline = document.getElementById('timeline');

    let tasks = JSON.parse(localStorage.getItem('studyTasks')) || [];

    function saveTasks() {
        localStorage.setItem('studyTasks', JSON.stringify(tasks));
    }

    function renderTasks() {
        taskList.innerHTML = '';
        tasks.forEach((task, idx) => {
            const li = document.createElement('li');
            li.className = task.completed ? 'completed' : '';
            li.innerHTML = `
                <span>${task.title} <small>(${task.date}${task.time ? ' ' + task.time : ''})</small></span>
                <span class="task-actions">
                    <button onclick="editTask(${idx})" class="edit">Edit</button>
                    <button onclick="deleteTask(${idx})">Delete</button>
                    <button onclick="toggleComplete(${idx})">${task.completed ? 'Undo' : 'Done'}</button>
                </span>
            `;
            taskList.appendChild(li);
        });
        renderTimeline();
    }

    function renderTimeline() {
        timeline.innerHTML = '';
        const sorted = [...tasks].sort((a, b) => (a.date + (a.time||'')).localeCompare(b.date + (b.time||'')));
        sorted.forEach(task => {
            const div = document.createElement('div');
            div.className = 'timeline-item' + (task.completed ? ' completed' : '');
            div.innerHTML = `<strong>${task.title}</strong><br><small>${task.date}${task.time ? ' ' + task.time : ''}</small>`;
            timeline.appendChild(div);
        });
    }

    window.editTask = function(idx) {
        const task = tasks[idx];
        document.getElementById('task-title').value = task.title;
        document.getElementById('task-date').value = task.date;
        document.getElementById('task-time').value = task.time || '';
        taskForm.onsubmit = function(e) {
            e.preventDefault();
            tasks[idx] = {
                title: document.getElementById('task-title').value,
                date: document.getElementById('task-date').value,
                time: document.getElementById('task-time').value,
                completed: task.completed
            };
            saveTasks();
            renderTasks();
            taskForm.reset();
            taskForm.onsubmit = addTask;
        };
    };

    window.deleteTask = function(idx) {
        if (confirm('Delete this task?')) {
            tasks.splice(idx, 1);
            saveTasks();
            renderTasks();
        }
    };

    window.toggleComplete = function(idx) {
        tasks[idx].completed = !tasks[idx].completed;
        saveTasks();
        renderTasks();
    };

    function addTask(e) {
        e.preventDefault();
        const title = document.getElementById('task-title').value.trim();
        const date = document.getElementById('task-date').value;
        const time = document.getElementById('task-time').value;
        if (!title || !date) return;
        tasks.push({ title, date, time, completed: false });
        saveTasks();
        renderTasks();
        taskForm.reset();
    }

    taskForm.onsubmit = addTask;
    renderTasks();

    // Reminders (simple browser alert)
    setInterval(() => {
        const now = new Date();
        tasks.forEach(task => {
            if (!task.completed && task.date) {
                const taskDateTime = new Date(task.date + (task.time ? 'T' + task.time : 'T00:00'));
                if (
                    taskDateTime - now < 60000 &&
                    taskDateTime - now > 0 &&
                    !task.reminded
                ) {
                    alert(`Reminder: ${task.title} at ${task.date}${task.time ? ' ' + task.time : ''}`);
                    task.reminded = true;
                    saveTasks();
                }
            }
        });
    }, 30000);
});
