// ─────────────────────────────────────────
// STATE
// ─────────────────────────────────────────

let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
let currentFilter = 'all';

// ─────────────────────────────────────────
// DOM REFERENCES
// ─────────────────────────────────────────

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const taskCount = document.getElementById('taskCount');
const footerCount = document.getElementById('footerCount');
const clearBtn = document.getElementById('clearBtn');
const dateLabel = document.getElementById('dateLabel');
const filterBtns = document.querySelectorAll('.filter-btn');

// ─────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────

// Set today's date in the header
function setDate() {
    const now = new Date();
    const opts = { weekday: 'long', month: 'long', day: 'numeric' };
    dateLabel.textContent = now.toLocaleDateString('en-US', opts);
}

// Save tasks to localStorage
function save() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Generate a unique ID
function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ─────────────────────────────────────────
// TASK ACTIONS
// ─────────────────────────────────────────

// Add a new task
function addTask() {
    const text = taskInput.value.trim();
    if (!text) {
        taskInput.focus();
        return;
    }
    const task = { id: uid(), text, done: false, created: Date.now() };
    tasks.unshift(task);
    save();
    render();
    taskInput.value = '';
    taskInput.focus();
}

// Toggle a task's done state
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.done = !task.done;
        save();
        render();
    }
}

// Delete a single task with animation
function deleteTask(id) {
    const li = document.querySelector(`[data-id="${id}"]`);
    if (li) {
        li.classList.add('removing');
        li.addEventListener('animationend', () => {
            tasks = tasks.filter(t => t.id !== id);
            save();
            render();
        }, { once: true });
    }
}

// Remove all completed tasks
function clearCompleted() {
    tasks = tasks.filter(t => !t.done);
    save();
    render();
}

// ─────────────────────────────────────────
// FILTERING
// ─────────────────────────────────────────

function getFiltered() {
    if (currentFilter === 'active') return tasks.filter(t => !t.done);
    if (currentFilter === 'done') return tasks.filter(t => t.done);
    return tasks;
}

// ─────────────────────────────────────────
// DOM CREATION
// ─────────────────────────────────────────

// Build a single task list item element
function createTaskEl(task) {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.done ? ' done' : '');
    li.dataset.id = task.id;

    // Checkbox
    const checkbox = document.createElement('div');
    checkbox.className = 'checkbox' + (task.done ? ' checked' : '');
    checkbox.setAttribute('role', 'checkbox');
    checkbox.setAttribute('aria-checked', task.done);
    checkbox.innerHTML = `
    <svg width="12" height="9" viewBox="0 0 12 9" fill="none">
      <path d="M1 4L4.5 7.5L11 1" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
    checkbox.addEventListener('click', () => toggleTask(task.id));

    // Text
    const textEl = document.createElement('span');
    textEl.className = 'task-text';
    textEl.textContent = task.text;

    // Delete button
    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete';
    delBtn.setAttribute('aria-label', 'Delete task');
    delBtn.innerHTML = `
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
    delBtn.addEventListener('click', () => deleteTask(task.id));

    li.appendChild(checkbox);
    li.appendChild(textEl);
    li.appendChild(delBtn);

    return li;
}

// ─────────────────────────────────────────
// RENDER
// ─────────────────────────────────────────

function render() {
    const filtered = getFiltered();

    // Rebuild task list
    taskList.innerHTML = '';
    filtered.forEach(task => taskList.appendChild(createTaskEl(task)));

    // Toggle empty state
    emptyState.classList.toggle('visible', filtered.length === 0);

    // Update counts
    const total = tasks.length;
    const done = tasks.filter(t => t.done).length;
    const active = total - done;

    taskCount.textContent = `${total} task${total !== 1 ? 's' : ''}`;
    footerCount.textContent = `${active} remaining`;

    // Show / hide clear button
    clearBtn.classList.toggle('visible', done > 0);

    // Context-aware empty state messages
    const emptyMsg = emptyState.querySelector('p');
    const emptySub = emptyState.querySelector('span:not(.empty-icon)');

    if (currentFilter === 'done' && done === 0) {
        emptyMsg.textContent = 'No completed tasks';
        emptySub.textContent = 'Finish something to see it here';
    } else if (currentFilter === 'active' && active === 0) {
        emptyMsg.textContent = 'All done!';
        emptySub.textContent = 'You have no active tasks';
    } else {
        emptyMsg.textContent = 'Nothing here yet';
        emptySub.textContent = 'Add your first task above';
    }
}

// ─────────────────────────────────────────
// EVENT LISTENERS
// ─────────────────────────────────────────

// Add button click
addBtn.addEventListener('click', addTask);

// Add on Enter key
taskInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') addTask();
});

// Filter tabs
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        currentFilter = btn.dataset.filter;
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        render();
    });
});

// Clear completed button
clearBtn.addEventListener('click', clearCompleted);

// ─────────────────────────────────────────
// INIT
// ─────────────────────────────────────────

setDate();
render();