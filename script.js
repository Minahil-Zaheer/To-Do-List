        // App State
        let currentDate = new Date();
        let selectedDate = new Date();
        let tasks = [];
        let currentFilter = 'all';
        let editingTaskId = null;

        // Initialize App
        document.addEventListener('DOMContentLoaded', function() {
            loadTasksFromStorage();
            renderCalendar();
            setupEventListeners();
            updateTaskPanel();
        });

        // Event Listeners
        function setupEventListeners() {
            // Calendar navigation
            document.getElementById('prevMonth').addEventListener('click', () => {
                currentDate.setMonth(currentDate.getMonth() - 1);
                renderCalendar();
            });

            document.getElementById('nextMonth').addEventListener('click', () => {
                currentDate.setMonth(currentDate.getMonth() + 1);
                renderCalendar();
            });

            document.getElementById('todayBtn').addEventListener('click', () => {
                currentDate = new Date();
                selectedDate = new Date();
                renderCalendar();
                updateTaskPanel();
            });

            // Task modal
            document.getElementById('addTaskBtn').addEventListener('click', openAddTaskModal);
            document.getElementById('closeModal').addEventListener('click', closeModal);
            document.getElementById('cancelBtn').addEventListener('click', closeModal);
            document.getElementById('taskForm').addEventListener('submit', handleTaskSubmit);

            // Task filters
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                    this.classList.add('active');
                    currentFilter = this.dataset.filter;
                    updateTaskPanel();
                });
            });

            // Close modal on outside click
            document.getElementById('taskModal').addEventListener('click', function(e) {
                if (e.target === this) {
                    closeModal();
                }
            });
        }

        // Render Calendar
        function renderCalendar() {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            
            // Update header
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                              'July', 'August', 'September', 'October', 'November', 'December'];
            document.getElementById('currentMonthYear').textContent = `${monthNames[month]} ${year}`;

            // Clear calendar
            const calendarGrid = document.getElementById('calendarGrid');
            calendarGrid.innerHTML = '';

            // Add day headers
            const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            dayHeaders.forEach(day => {
                const header = document.createElement('div');
                header.className = 'calendar-day-header';
                header.textContent = day;
                calendarGrid.appendChild(header);
            });

            // Get first day of month and number of days
            const firstDay = new Date(year, month, 1).getDay();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const daysInPrevMonth = new Date(year, month, 0).getDate();

            // Add previous month's days
            for (let i = firstDay - 1; i >= 0; i--) {
                const day = daysInPrevMonth - i;
                const dayCell = createDayCell(day, month - 1, year, true);
                calendarGrid.appendChild(dayCell);
            }

            // Add current month's days
            for (let day = 1; day <= daysInMonth; day++) {
                const dayCell = createDayCell(day, month, year, false);
                calendarGrid.appendChild(dayCell);
            }

            // Add next month's days
            const remainingCells = 42 - (firstDay + daysInMonth);
            for (let day = 1; day <= remainingCells; day++) {
                const dayCell = createDayCell(day, month + 1, year, true);
                calendarGrid.appendChild(dayCell);
            }
        }

        // Create Day Cell
        function createDayCell(day, month, year, otherMonth) {
            const dayCell = document.createElement('div');
            dayCell.className = 'calendar-day';
            
            if (otherMonth) {
                dayCell.classList.add('other-month');
            }

            const cellDate = new Date(year, month, day);
            const today = new Date();
            
            // Check if today
            if (cellDate.toDateString() === today.toDateString()) {
                dayCell.classList.add('today');
            }

            // Check if selected
            if (cellDate.toDateString() === selectedDate.toDateString()) {
                dayCell.classList.add('selected');
            }

            // Add day number
            const dayNumber = document.createElement('div');
            dayNumber.className = 'day-number';
            dayNumber.textContent = day;
            dayCell.appendChild(dayNumber);

            // Add task count
            const dateStr = formatDate(cellDate);
            const dayTasks = tasks.filter(task => task.date === dateStr);
            if (dayTasks.length > 0) {
                const taskCount = document.createElement('div');
                taskCount.className = 'task-count';
                taskCount.textContent = dayTasks.length;
                dayCell.appendChild(taskCount);
            }

            // Click event
            if (!otherMonth) {
                dayCell.addEventListener('click', () => {
                    selectedDate = cellDate;
                    renderCalendar();
                    updateTaskPanel();
                });
            }

            return dayCell;
        }

        // Update Task Panel
        function updateTaskPanel() {
            const dateStr = formatDate(selectedDate);
            const dayTasks = tasks.filter(task => task.date === dateStr);
            
            // Update title
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            document.getElementById('selectedDateTitle').textContent = selectedDate.toLocaleDateString('en-US', options);

            // Filter tasks
            let filteredTasks = dayTasks;
            if (currentFilter === 'completed') {
                filteredTasks = dayTasks.filter(task => task.completed);
            } else if (currentFilter === 'pending') {
                filteredTasks = dayTasks.filter(task => !task.completed);
            }

            // Render tasks
            const taskList = document.getElementById('taskList');
            taskList.innerHTML = '';

            if (filteredTasks.length === 0) {
                const noTasks = document.createElement('div');
                noTasks.className = 'no-tasks';
                noTasks.innerHTML = `
                    <i class="fas fa-tasks"></i>
                    <p>${dayTasks.length === 0 ? 'No tasks for this date. Click "Add New Task" to create one!' : 'No tasks match the current filter.'}</p>
                `;
                taskList.appendChild(noTasks);
            } else {
                filteredTasks.forEach(task => {
                    const taskCard = createTaskCard(task);
                    taskList.appendChild(taskCard);
                });
            }
        }

        // Create Task Card
        function createTaskCard(task) {
            const card = document.createElement('div');
            card.className = `task-card priority-${task.priority}`;
            if (task.completed) {
                card.classList.add('completed');
            }

            card.innerHTML = `
                <div class="task-header">
                    <div class="task-title-wrapper">
                        <div class="task-title">${escapeHtml(task.title)}</div>
                        <div class="task-meta">
                            <span class="priority-badge ${task.priority}">${task.priority.toUpperCase()}</span>
                            ${task.time ? `<span class="task-time"><i class="fas fa-clock"></i> ${task.time}</span>` : ''}
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="complete-btn" onclick="toggleTaskComplete('${task.id}')" title="${task.completed ? 'Mark as Pending' : 'Mark as Completed'}">
                            <i class="fas ${task.completed ? 'fa-undo' : 'fa-check-circle'}"></i>
                        </button>
                        <button class="edit-btn" onclick="editTask('${task.id}')" title="Edit Task">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="delete-btn" onclick="deleteTask('${task.id}')" title="Delete Task">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
                <div class="task-status">
                    <div class="status-toggle ${task.completed ? 'completed' : ''}" onclick="toggleTaskComplete('${task.id}')"></div>
                    <span class="status-text">${task.completed ? 'Completed' : 'Pending'}</span>
                </div>
            `;

            return card;
        }

        // Modal Functions
        function openAddTaskModal() {
            editingTaskId = null;
            document.getElementById('modalTitle').textContent = 'Add New Task';
            document.getElementById('taskForm').reset();
            document.getElementById('taskModal').classList.add('active');
        }

        function editTask(taskId) {
            const task = tasks.find(t => t.id === taskId);
            if (!task) return;

            editingTaskId = taskId;
            document.getElementById('modalTitle').textContent = 'Edit Task';
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDescription').value = task.description || '';
            document.getElementById('taskPriority').value = task.priority;
            document.getElementById('taskTime').value = task.time || '';
            document.getElementById('taskModal').classList.add('active');
        }

        function closeModal() {
            document.getElementById('taskModal').classList.remove('active');
            document.getElementById('taskForm').reset();
            editingTaskId = null;
        }

        // Task CRUD Operations
        function handleTaskSubmit(e) {
            e.preventDefault();

            const title = document.getElementById('taskTitle').value.trim();
            const description = document.getElementById('taskDescription').value.trim();
            const priority = document.getElementById('taskPriority').value;
            const time = document.getElementById('taskTime').value;

            if (!title) {
                alert('Please enter a task title');
                return;
            }

            if (editingTaskId) {
                // Update existing task
                const taskIndex = tasks.findIndex(t => t.id === editingTaskId);
                if (taskIndex !== -1) {
                    tasks[taskIndex] = {
                        ...tasks[taskIndex],
                        title,
                        description,
                        priority,
                        time
                    };
                }
            } else {
                // Create new task
                const newTask = {
                    id: generateId(),
                    date: formatDate(selectedDate),
                    title,
                    description,
                    priority,
                    time,
                    completed: false,
                    createdAt: new Date().toISOString()
                };
                tasks.push(newTask);
            }

            saveTasksToStorage();
            renderCalendar();
            updateTaskPanel();
            closeModal();
        }

        function toggleTaskComplete(taskId) {
            const task = tasks.find(t => t.id === taskId);
            if (task) {
                task.completed = !task.completed;
                saveTasksToStorage();
                updateTaskPanel();
                renderCalendar();
            }
        }

        function deleteTask(taskId) {
            if (confirm('Are you sure you want to delete this task?')) {
                tasks = tasks.filter(t => t.id !== taskId);
                saveTasksToStorage();
                renderCalendar();
                updateTaskPanel();
            }
        }

        // Local Storage Functions
        function saveTasksToStorage() {
            localStorage.setItem('smartTodoTasks', JSON.stringify(tasks));
        }

        function loadTasksFromStorage() {
            const stored = localStorage.getItem('smartTodoTasks');
            if (stored) {
                try {
                    tasks = JSON.parse(stored);
                } catch (e) {
                    tasks = [];
                }
            }
        }

        // Utility Functions
        function formatDate(date) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }

        function generateId() {
            return Date.now().toString(36) + Math.random().toString(36).substr(2);
        }

        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
    