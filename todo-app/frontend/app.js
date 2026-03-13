const API_BASE_URL = 'http://localhost:5000/api';
const TOKEN_KEY = 'todo_manager_token';
let authToken = localStorage.getItem(TOKEN_KEY);

const setStatusMessage = (elementId, message, isError = false) => {
  const target = document.getElementById(elementId);
  if (!target) return;

  if (message === undefined || message === null || message === '') {
    target.textContent = '';
    target.className = 'status';
    return;
  }

  target.textContent = message;
  target.className = `status ${isError ? 'error' : 'success'}`.trim();
};

const updateBodyModalLock = () => {
  const activeModal = document.querySelector('.modal-backdrop.open');
  if (activeModal) {
    document.body.classList.add('modal-open');
  } else {
    document.body.classList.remove('modal-open');
  }
};

let editModalElements = null;
let currentEditingTodoId = null;
let deleteModalElements = null;
let currentDeleteTodoId = null;

const openEditModal = (todo) => {
  if (!editModalElements) return;
  currentEditingTodoId = todo._id;
  editModalElements.titleInput.value = todo.title;
  editModalElements.descriptionInput.value = todo.description || '';
  setStatusMessage('editStatus', '');
  editModalElements.modal.classList.add('open');
  updateBodyModalLock();
  editModalElements.titleInput.focus();
};

const closeEditModal = () => {
  if (!editModalElements) return;
  editModalElements.modal.classList.remove('open');
  editModalElements.form.reset();
  currentEditingTodoId = null;
  setStatusMessage('editStatus', '');
  updateBodyModalLock();
};

const handleEditFormSubmit = async (event) => {
  event.preventDefault();
  if (!currentEditingTodoId) return;

  const title = editModalElements.titleInput.value.trim();
  const description = editModalElements.descriptionInput.value.trim();

  if (!title) {
    setStatusMessage('editStatus', 'Title is required', true);
    return;
  }

  setStatusMessage('editStatus', 'Saving changes...');

  try {
    const response = await fetch(`${API_BASE_URL}/todos/${currentEditingTodoId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({ title, description })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update todo');
    }

    closeEditModal();
    setStatusMessage('todoStatus', 'Todo updated!', false);
    fetchTodos();
  } catch (error) {
    setStatusMessage('editStatus', error.message, true);
  }
};

const initEditModal = () => {
  const modal = document.getElementById('editModal');
  const form = document.getElementById('editTodoForm');
  const titleInput = document.getElementById('editTitle');
  const descriptionInput = document.getElementById('editDescription');
  const cancelBtn = document.getElementById('editCancelBtn');
  const closeBtn = document.getElementById('editCloseBtn');

  if (!modal || !form || !titleInput || !descriptionInput) {
    return;
  }

  editModalElements = {
    modal,
    form,
    titleInput,
    descriptionInput,
    cancelBtn,
    closeBtn
  };

  form.addEventListener('submit', handleEditFormSubmit);
  cancelBtn?.addEventListener('click', closeEditModal);
  closeBtn?.addEventListener('click', closeEditModal);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      closeEditModal();
    }
  });
  document.addEventListener('keydown', handleEscapeKey);
};

const openDeleteModal = (todoId) => {
  if (!deleteModalElements) return;
  currentDeleteTodoId = todoId;
  setStatusMessage('deleteStatus', '');
  deleteModalElements.modal.classList.add('open');
  updateBodyModalLock();
};

const closeDeleteModal = () => {
  if (!deleteModalElements) return;
  deleteModalElements.modal.classList.remove('open');
  currentDeleteTodoId = null;
  setStatusMessage('deleteStatus', '');
  updateBodyModalLock();
};

const handleDeleteConfirm = async () => {
  if (!currentDeleteTodoId) return;
  setStatusMessage('deleteStatus', 'Deleting...');

  try {
    const response = await fetch(`${API_BASE_URL}/todos/${currentDeleteTodoId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` }
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete todo');
    }

    closeDeleteModal();
    setStatusMessage('todoStatus', 'Todo deleted!', false);
    fetchTodos();
  } catch (error) {
    setStatusMessage('deleteStatus', error.message, true);
  }
};

const initDeleteModal = () => {
  const modal = document.getElementById('deleteModal');
  const confirmBtn = document.getElementById('confirmDeleteBtn');
  const cancelBtn = document.getElementById('cancelDeleteBtn');
  const closeBtn = document.getElementById('deleteCloseBtn');

  if (!modal || !confirmBtn) {
    return;
  }

  deleteModalElements = {
    modal,
    confirmBtn,
    cancelBtn,
    closeBtn
  };

  confirmBtn.addEventListener('click', handleDeleteConfirm);
  cancelBtn?.addEventListener('click', closeDeleteModal);
  closeBtn?.addEventListener('click', closeDeleteModal);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      closeDeleteModal();
    }
  });
};

const handleEscapeKey = (event) => {
  if (event.key !== 'Escape') return;
  if (editModalElements?.modal?.classList.contains('open')) {
    closeEditModal();
    return;
  }
  if (deleteModalElements?.modal?.classList.contains('open')) {
    closeDeleteModal();
  }
};

const handleRegisterPage = () => {
  const form = document.getElementById('registerForm');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setStatusMessage('registerStatus', 'Creating your account...');

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to register');
      }

      setStatusMessage('registerStatus', 'Registration successful. Redirecting...', false);
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1000);
    } catch (error) {
      setStatusMessage('registerStatus', error.message, true);
    }
  });
};

const handleLoginPage = () => {
  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setStatusMessage('loginStatus', 'Logging you in...');

    const payload = {
      email: form.loginEmail.value,
      password: form.loginPassword.value
    };

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to login');
      }

      localStorage.setItem(TOKEN_KEY, data.token);
      authToken = data.token;
      window.location.href = 'dashboard.html';
    } catch (error) {
      setStatusMessage('loginStatus', error.message, true);
    }
  });
};

const renderTodos = (todos) => {
  const list = document.getElementById('todoList');
  if (!list) return;

  if (!todos.length) {
    list.innerHTML = '<li class="todo-item">No todos yet. Add one above!</li>';
    return;
  }

  list.innerHTML = '';
  todos.forEach((todo) => {
    const item = document.createElement('li');
    item.className = 'todo-item';

    const body = document.createElement('div');
    body.className = 'todo-body';
    body.innerHTML = `<h3>${todo.title}</h3><p>${todo.description || 'No description'}</p>`;

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'edit';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => handleEditTodo(todo));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => handleDeleteTodo(todo._id));

    actions.append(editBtn, deleteBtn);
    item.append(body, actions);
    list.appendChild(item);
  });
};

const fetchTodos = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/todos`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Unable to load todos');
    }
    renderTodos(data);
  } catch (error) {
    setStatusMessage('todoStatus', error.message, true);
  }
};

const handleTodoForm = () => {
  const form = document.getElementById('todoForm');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setStatusMessage('todoStatus', 'Saving todo...');

    const payload = {
      title: form.todoTitle.value,
      description: form.todoDescription.value
    };

    try {
      const response = await fetch(`${API_BASE_URL}/todos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to save todo');
      }

      form.reset();
      setStatusMessage('todoStatus', 'Todo saved!', false);
      fetchTodos();
    } catch (error) {
      setStatusMessage('todoStatus', error.message, true);
    }
  });
};

const handleEditTodo = (todo) => {
  if (!editModalElements) {
    console.warn('Edit modal unavailable');
    return;
  }
  openEditModal(todo);
};

const handleDeleteTodo = (todoId) => {
  if (!deleteModalElements) {
    console.warn('Delete modal unavailable');
    return;
  }
  openDeleteModal(todoId);
};

const handleLogout = () => {
  const button = document.getElementById('logoutBtn');
  if (!button) return;

  button.addEventListener('click', async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST' });
    } catch (error) {
      console.warn('Logout notification failed:', error.message);
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      authToken = null;
      window.location.href = 'login.html';
    }
  });
};

const enforceRouteGuards = () => {
  const path = window.location.pathname.toLowerCase();

  const onAuthPage = path.endsWith('login.html') || path.endsWith('register.html');
  const onDashboard = path.endsWith('dashboard.html');

  if (!authToken && onDashboard) {
    window.location.href = 'login.html';
  }

  if (authToken && onAuthPage) {
    window.location.href = 'dashboard.html';
  }
};

const initDashboard = () => {
  if (!document.getElementById('todoList')) return;
  initEditModal();
  initDeleteModal();
  fetchTodos();
  handleTodoForm();
  handleLogout();
};

const init = () => {
  enforceRouteGuards();
  handleRegisterPage();
  handleLoginPage();
  initDashboard();
};

window.addEventListener('DOMContentLoaded', init);
