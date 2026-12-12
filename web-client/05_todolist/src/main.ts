import './style.css';

interface Task {
  id: number;
  text: string;
  completed: boolean;
  highPriority: boolean;
}

let tasks: Task[] = [
  { id: 1, text: 'Задача 1', completed: false, highPriority: true },
  { id: 2, text: 'Задача 2', completed: true, highPriority: true },
  { id: 3, text: 'Задача 3', completed: false, highPriority: false },
  { id: 4, text: 'Задача 4', completed: true, highPriority: false },
];

let currentEditId: number | null = null;

const taskList = document.getElementById('task-list') as HTMLUListElement;
const taskCard = document.getElementById('task-card') as HTMLDivElement;
const addTaskBtn = document.getElementById('add-task-btn') as HTMLButtonElement;
const taskForm = document.getElementById('task-form') as HTMLFormElement;
const taskInput = document.getElementById('task-input') as HTMLInputElement;
const priorityCheckbox = document.getElementById('priority-checkbox') as HTMLInputElement;
const cancelBtn = document.getElementById('cancel-btn') as HTMLButtonElement;

function renderTasks() {
  taskList.innerHTML = '';

  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = task.completed ? 'task-item completed' : 'task-item';

    const leftBlock = document.createElement('div');
    leftBlock.className = 'task-left';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => {
      task.completed = checkbox.checked;
      renderTasks();
    });

    leftBlock.appendChild(checkbox);

    if (task.highPriority) {
      const priorityBadge = document.createElement('span');
      priorityBadge.className = 'task-priority';
      priorityBadge.textContent = '⚡';
      priorityBadge.title = 'Высокий приоритет';
      leftBlock.appendChild(priorityBadge);
    }

    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = task.text;
    leftBlock.appendChild(textSpan);

    const actionsBlock = document.createElement('div');
    actionsBlock.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'icon-btn';
    editBtn.textContent = '✏️';
    editBtn.title = 'Редактировать';
    editBtn.addEventListener('click', () => openForm(task));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'icon-btn';
    deleteBtn.textContent = '🗑️';
    deleteBtn.title = 'Удалить';
    deleteBtn.addEventListener('click', () => {
      tasks = tasks.filter((item) => item.id !== task.id);
      if (currentEditId === task.id) {
        closeForm();
      }
      renderTasks();
    });

    actionsBlock.append(editBtn, deleteBtn);
    li.append(leftBlock, actionsBlock);
    taskList.appendChild(li);
  });
}

function openForm(task?: Task) {
  if (task) {
    currentEditId = task.id;
    taskInput.value = task.text;
    priorityCheckbox.checked = task.highPriority;
  } else {
    currentEditId = null;
    taskInput.value = '';
    priorityCheckbox.checked = false;
  }

  taskCard.classList.remove('hidden');
  taskInput.focus();
}

function closeForm() {
  taskCard.classList.add('hidden');
  currentEditId = null;
  taskForm.reset();
}

addTaskBtn.addEventListener('click', () => openForm());
cancelBtn.addEventListener('click', closeForm);

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = taskInput.value.trim();
  if (!text) return;

  if (currentEditId !== null) {
    const existingTask = tasks.find((item) => item.id === currentEditId);
    if (existingTask) {
      existingTask.text = text;
      existingTask.highPriority = priorityCheckbox.checked;
    }
  } else {
    tasks.push({
      id: Date.now(),
      text,
      completed: false,
      highPriority: priorityCheckbox.checked,
    });
  }

  renderTasks();
  closeForm();
});

renderTasks();
