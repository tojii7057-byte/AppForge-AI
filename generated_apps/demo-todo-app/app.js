document.addEventListener('DOMContentLoaded', () => {
    // ---- DOM Elements ----
    const form = document.getElementById('task-form');
    const input = document.getElementById('task-input');
    const prioritySelect = document.getElementById('task-priority');
    
    const loginForm = document.getElementById('login-form');
    const searchInput = document.getElementById('search-input');
    const logoutBtn = document.getElementById('logout-btn');

    // ---- Initial Dummy Data ----
    addTask("Design robust database schema", "todo", "high");
    addTask("Implement AI orchestration logic", "progress", "high");
    addTask("Build React frontend UI", "progress", "medium");
    addTask("Setup PostgreSQL connection", "done", "high");
    addTask("Write agent system prompts", "done", "low");

    // ---- Login & Authentication Flow ----
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('login-email').value;
            const loginBtn = document.getElementById('login-btn');
            const spinner = document.getElementById('login-spinner');
            
            if (emailInput.trim().includes('@')) {
                // Mock Verification Process
                loginBtn.style.display = 'none';
                spinner.style.display = 'flex';
                
                setTimeout(() => {
                    document.getElementById('login-layout').style.opacity = '0';
                    setTimeout(() => {
                        document.getElementById('login-layout').style.display = 'none';
                        document.getElementById('app-layout').style.display = 'flex';
                        
                        // Set the profile name
                        const username = emailInput.split('@')[0];
                        document.getElementById('profile-name').innerText = username || 'User';
                        document.getElementById('profile-avatar').src = `https://ui-avatars.com/api/?name=${username || 'User'}&background=6366f1&color=fff`;
                    }, 500);
                }, 1500);
            } else {
                alert("Please enter a valid email address.");
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('app-layout').style.display = 'none';
            document.getElementById('login-layout').style.display = 'flex';
            document.getElementById('login-layout').style.opacity = '1';
            
            document.getElementById('login-btn').style.display = 'flex';
            document.getElementById('login-spinner').style.display = 'none';
            document.getElementById('login-email').value = '';
        });
    }

    // ---- Notification Functionality ----
    const notifBtn = document.getElementById('notification-btn');
    const notifDropdown = document.getElementById('notification-dropdown');
    const clearNotifsBtn = document.getElementById('clear-notifications');

    if (notifBtn && notifDropdown) {
        notifBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (notifDropdown.style.display === 'none' || notifDropdown.style.display === '') {
                notifDropdown.style.display = 'flex';
            } else {
                notifDropdown.style.display = 'none';
            }
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!notifDropdown.contains(e.target) && e.target !== notifBtn) {
                notifDropdown.style.display = 'none';
            }
        });

        clearNotifsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.notif-item').forEach(el => el.remove());
            document.getElementById('notification-badge').style.display = 'none';
            clearNotifsBtn.innerText = "No new notifications";
            clearNotifsBtn.style.color = "var(--text-muted)";
            clearNotifsBtn.style.cursor = "default";
        });
    }

    // ---- Search Functionality ----
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            const tasks = document.querySelectorAll('.task-item');
            
            tasks.forEach(task => {
                const text = task.querySelector('.task-text').textContent.toLowerCase();
                if (text.includes(query)) {
                    task.classList.remove('hidden');
                } else {
                    task.classList.add('hidden');
                }
            });
        });
    }

    // ---- Task Creation ----
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        const priority = prioritySelect.value;
        if (text) {
            addTask(text, "todo", priority);
            input.value = '';
        }
    });

    // ---- Single Page App (SPA) Navigation Logic ----
    document.querySelectorAll('.nav-item:not(#logout-btn)').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Highlight active nav item
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Hide all views, show targeted view
            const targetId = item.getAttribute('data-target');
            document.querySelectorAll('.view-panel').forEach(panel => {
                if (panel.id === targetId) {
                    panel.style.display = 'block';
                } else {
                    panel.style.display = 'none';
                }
            });
        });
    });
});

// ---- Core Task Functions ----
function generateId() {
    return 'task-' + Math.random().toString(36).substr(2, 9);
}

function getPriorityDates() {
    const today = new Date();
    return today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function addTask(text, status, priority) {
    const taskId = generateId();
    const taskEl = document.createElement('div');
    taskEl.className = 'task-item';
    taskEl.id = taskId;
    taskEl.draggable = true;
    taskEl.addEventListener('dragstart', drag);

    // Inner HTML of the modern task card
    taskEl.innerHTML = `
        <span class="task-priority-tag tag-${priority}">${priority}</span>
        <span class="task-text">${text}</span>
        <div class="task-footer">
            <span class="task-date"><i class="fa-regular fa-calendar"></i> ${getPriorityDates()}</span>
            <div class="task-actions">
                <button onclick="deleteTask('${taskId}')" aria-label="Delete Task">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        </div>
    `;

    if (status === 'todo') {
        document.getElementById('todo-list').appendChild(taskEl);
    } else if (status === 'progress') {
        document.getElementById('progress-list').appendChild(taskEl);
    } else {
        document.getElementById('done-list').appendChild(taskEl);
    }
    
    updateCounts();
    
    // Check if new task matches current search query
    const searchVal = document.getElementById('search-input').value.toLowerCase();
    if (searchVal && !text.toLowerCase().includes(searchVal)) {
        taskEl.classList.add('hidden');
    }
}

function deleteTask(taskId) {
    const taskEl = document.getElementById(taskId);
    if (!taskEl) return;
    
    taskEl.style.transition = 'all 0.3s ease';
    taskEl.style.opacity = '0';
    taskEl.style.transform = 'scale(0.9)';
    
    setTimeout(() => {
        taskEl.remove();
        updateCounts();
    }, 300);
}

function updateCounts() {
    // Only count visible items in case search is hiding them? No, search shouldn't alter true counts.
    // We count all actual children in the DOM.
    const todoList = document.getElementById('todo-list');
    const progressList = document.getElementById('progress-list');
    const doneList = document.getElementById('done-list');
    
    if(!todoList) return; // Prevent counting errors if DOM isn't ready
    
    const todoCount = todoList.children.length;
    const progressCount = progressList.children.length;
    const doneCount = doneList.children.length;

    document.getElementById('todo-count').textContent = todoCount;
    document.getElementById('progress-count').textContent = progressCount;
    document.getElementById('done-count').textContent = doneCount;

    // Update global metrics
    const total = todoCount + progressCount + doneCount;
    document.getElementById('metric-total').textContent = total;
    document.getElementById('metric-progress').textContent = progressCount;
    document.getElementById('metric-done').textContent = doneCount;
}

// ---- Drag and Drop functionality ----
function allowDrop(ev) {
    ev.preventDefault();
    const targetElement = ev.target instanceof Element ? ev.target : ev.target.parentElement;
    const taskList = targetElement ? targetElement.closest('.task-list') : null;
    
    if (taskList) {
        taskList.style.backgroundColor = 'rgba(255,255,255,0.05)';
    }
}

function resetDropStyles() {
    document.querySelectorAll('.task-list').forEach(list => {
        list.style.backgroundColor = 'transparent';
    });
}

document.addEventListener('dragleave', resetDropStyles);
document.addEventListener('drop', resetDropStyles);

function drag(ev) {
    ev.dataTransfer.setData("text", ev.target.id);
    setTimeout(() => { ev.target.style.opacity = '0.5'; }, 0);
}

function drop(ev) {
    ev.preventDefault();
    resetDropStyles();
    
    const data = ev.dataTransfer.getData("text");
    const draggedElement = document.getElementById(data);
    if (!draggedElement) return;

    draggedElement.style.opacity = '1';
    
    const targetElement = ev.target instanceof Element ? ev.target : ev.target.parentElement;
    const targetList = targetElement ? targetElement.closest('.task-list') : null;

    if (targetList) {
        targetList.appendChild(draggedElement);
        // Play small scale bounce animation
        draggedElement.style.animation = 'none';
        draggedElement.offsetHeight; /* trigger reflow */
        draggedElement.style.transition = 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        draggedElement.style.transform = 'scale(1.02)';
        setTimeout(() => { draggedElement.style.transform = 'scale(1)'; }, 150);
        updateCounts();
    }
}
