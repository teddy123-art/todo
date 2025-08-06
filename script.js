// 전역 변수
let tasks = [];
let currentDate = new Date();
let editingTaskId = null;

// DOM 요소들
const taskInput = document.getElementById('taskInput');
const taskDate = document.getElementById('taskDate');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const listViewBtn = document.getElementById('listViewBtn');
const calendarViewBtn = document.getElementById('calendarViewBtn');
const listView = document.getElementById('listView');
const calendarView = document.getElementById('calendarView');
const calendarDays = document.getElementById('calendarDays');
const currentMonth = document.getElementById('currentMonth');
const prevMonth = document.getElementById('prevMonth');
const nextMonth = document.getElementById('nextMonth');
const editModal = document.getElementById('editModal');
const editTaskInput = document.getElementById('editTaskInput');
const editTaskDate = document.getElementById('editTaskDate');
const saveEditBtn = document.getElementById('saveEditBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const closeModal = document.querySelector('.close');

// 초기화
document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
    setDefaultDate();
    renderTasks();
    renderCalendar();
    setupEventListeners();
});

// 이벤트 리스너 설정
function setupEventListeners() {
    // 할 일 추가
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });

    // 뷰 전환
    listViewBtn.addEventListener('click', () => switchView('list'));
    calendarViewBtn.addEventListener('click', () => switchView('calendar'));

    // 달력 네비게이션
    prevMonth.addEventListener('click', () => changeMonth(-1));
    nextMonth.addEventListener('click', () => changeMonth(1));

    // 모달 이벤트
    saveEditBtn.addEventListener('click', saveEdit);
    cancelEditBtn.addEventListener('click', closeEditModal);
    closeModal.addEventListener('click', closeEditModal);
    editModal.addEventListener('click', function(e) {
        if (e.target === editModal) closeEditModal();
    });
}

// 기본 날짜 설정
function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    taskDate.value = today;
}

// 로컬스토리지에서 할 일 불러오기
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// 로컬스토리지에 할 일 저장
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 할 일 추가
function addTask() {
    const text = taskInput.value.trim();
    const date = taskDate.value;

    if (!text || !date) {
        alert('할 일과 날짜를 모두 입력해주세요.');
        return;
    }

    const task = {
        id: Date.now(),
        text: text,
        date: date,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(task);
    saveTasks();
    renderTasks();
    renderCalendar();

    // 입력 필드 초기화
    taskInput.value = '';
    taskInput.focus();
}

// 할 일 삭제
function deleteTask(taskId) {
    if (confirm('정말로 이 할 일을 삭제하시겠습니까?')) {
        tasks = tasks.filter(task => task.id !== taskId);
        saveTasks();
        renderTasks();
        renderCalendar();
    }
}

// 할 일 완료 상태 토글
function toggleTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        renderCalendar();
    }
}

// 할 일 수정 모달 열기
function openEditModal(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        editingTaskId = taskId;
        editTaskInput.value = task.text;
        editTaskDate.value = task.date;
        editModal.style.display = 'block';
    }
}

// 할 일 수정 저장
function saveEdit() {
    const text = editTaskInput.value.trim();
    const date = editTaskDate.value;

    if (!text || !date) {
        alert('할 일과 날짜를 모두 입력해주세요.');
        return;
    }

    const task = tasks.find(t => t.id === editingTaskId);
    if (task) {
        task.text = text;
        task.date = date;
        saveTasks();
        renderTasks();
        renderCalendar();
    }

    closeEditModal();
}

// 수정 모달 닫기
function closeEditModal() {
    editModal.style.display = 'none';
    editingTaskId = null;
    editTaskInput.value = '';
    editTaskDate.value = '';
}

// 뷰 전환
function switchView(view) {
    if (view === 'list') {
        listView.classList.add('active');
        calendarView.classList.remove('active');
        listViewBtn.classList.add('active');
        calendarViewBtn.classList.remove('active');
    } else {
        calendarView.classList.add('active');
        listView.classList.remove('active');
        calendarViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
    }
}

// 할 일 렌더링
function renderTasks() {
    taskList.innerHTML = '';

    if (tasks.length === 0) {
        taskList.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">할 일이 없습니다. 새로운 할 일을 추가해보세요!</p>';
        return;
    }

    // 날짜별로 정렬
    const sortedTasks = [...tasks].sort((a, b) => new Date(a.date) - new Date(b.date));

    sortedTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        taskList.appendChild(taskElement);
    });
}

// 할 일 요소 생성
function createTaskElement(task) {
    const taskDiv = document.createElement('div');
    taskDiv.className = `task-item ${task.completed ? 'completed' : ''}`;
    taskDiv.dataset.taskId = task.id;

    const formattedDate = formatDate(task.date);
    
    taskDiv.innerHTML = `
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
        <div class="task-content">
            <div class="task-text">${escapeHtml(task.text)}</div>
            <div class="task-date">${formattedDate}</div>
        </div>
        <div class="task-actions">
            <button class="edit-btn" onclick="openEditModal(${task.id})">수정</button>
            <button class="delete-btn" onclick="deleteTask(${task.id})">삭제</button>
        </div>
    `;

    // 체크박스 이벤트
    const checkbox = taskDiv.querySelector('.task-checkbox');
    checkbox.addEventListener('change', () => toggleTask(task.id));

    return taskDiv;
}

// 달력 렌더링
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // 월 표시 업데이트
    currentMonth.textContent = `${year}년 ${month + 1}월`;

    // 달력 생성
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    calendarDays.innerHTML = '';

    for (let i = 0; i < 42; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);

        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';
        
        const isCurrentMonth = date.getMonth() === month;
        const isToday = isTodayDate(date);
        
        if (!isCurrentMonth) {
            dayDiv.classList.add('other-month');
        }
        if (isToday) {
            dayDiv.classList.add('today');
        }

        const dateString = formatDateForComparison(date);
        const dayTasks = tasks.filter(task => task.date === dateString);
        
        dayDiv.innerHTML = `
            <div class="calendar-day-number">${date.getDate()}</div>
            <div class="calendar-day-tasks">
                ${dayTasks.map(task => `
                    <div style="margin-bottom: 2px; ${task.completed ? 'text-decoration: line-through; opacity: 0.7;' : ''}">
                        ${escapeHtml(task.text)}
                    </div>
                `).join('')}
            </div>
        `;

        calendarDays.appendChild(dayDiv);
    }
}

// 월 변경
function changeMonth(delta) {
    currentDate.setMonth(currentDate.getMonth() + delta);
    renderCalendar();
}

// 오늘 날짜 확인
function isTodayDate(date) {
    const today = new Date();
    return formatDateForComparison(date) === formatDateForComparison(today);
}

// 날짜 포맷팅
function formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (formatDateForComparison(date) === formatDateForComparison(today)) {
        return '오늘';
    } else if (formatDateForComparison(date) === formatDateForComparison(tomorrow)) {
        return '내일';
    } else {
        return date.toLocaleDateString('ko-KR', {
            month: 'long',
            day: 'numeric',
            weekday: 'short'
        });
    }
}

// 날짜 비교를 위한 포맷팅 (YYYY-MM-DD)
function formatDateForComparison(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// HTML 이스케이프
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
} 