const BASE_URL = 'https://lab20-a1b36-default-rtdb.firebaseio.com/todos.json'; 

let todos = [];
let isLoading = false;
let error = null;

const listElement = document.getElementById('todo-list');
const itemCountSpan = document.getElementById('item-count');
const uncheckedCountSpan = document.getElementById('unchecked-count');
const statusDisplayElement = document.getElementById('status-display');

async function fetchTodos() {
    isLoading = true;
    error = null;
    render(); 
    
    try {
        const response = await fetch(BASE_URL);

        if (!response.ok) {
            throw new Error(`Помилка мережі: ${response.status}`);
        }

        const data = await response.json();
        
        if (data) {
            todos = Object.keys(data).map(key => ({
                id: key,
                text: data[key].text,
                isChecked: data[key].isChecked
            }));
        } else {
            todos = [];
        }

    } catch (err) {
        error = 'Не вдалося завантажити список справ з бази даних.';
        todos = [];
    } finally {
        isLoading = false;
        render(); 
    }
}

async function addTodo(text) {
    isLoading = true;
    error = null;
    render();
    
    const newTodoData = {
        text: text, 
        isChecked: false 
    };

    try {
        const response = await fetch(BASE_URL, {
            method: 'POST',
            body: JSON.stringify(newTodoData),
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Помилка POST: ${response.status}`);
        }

        const data = await response.json();
        
        const todoWithId = {
            ...newTodoData,
            id: data.name 
        };
        
        todos.push(todoWithId);

    } catch (err) {
        error = 'Помилка при додаванні справи до БД.';
    } finally {
        isLoading = false;
        render();
    }
}

async function deleteTodo(id) {
    isLoading = true;
    error = null;
    
    const todoUrl = `https://lab20-a1b36-default-rtdb.firebaseio.com/todos/${id}.json`;
    
    try {
        const response = await fetch(todoUrl, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`Помилка DELETE: ${response.status}`);
        }
        
        todos = todos.filter(todo => todo.id !== id);

    } catch (err) {
        error = 'Помилка при видаленні справи з БД.';
    } finally {
        isLoading = false;
        render();
    }
}

async function checkTodo(id) {
    const currentTodo = todos.find(todo => todo.id === id);
    if (!currentTodo) return;
    
    const newCheckedState = !currentTodo.isChecked;
    const updates = { isChecked: newCheckedState };
    
    isLoading = true;
    error = null;
    
    const todoUrl = `https://lab20-a1b36-default-rtdb.firebaseio.com/todos/${id}.json`;

    try {
        const response = await fetch(todoUrl, {
            method: 'PATCH', 
            body: JSON.stringify(updates),
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Помилка PATCH: ${response.status}`);
        }
        
        todos = todos.map(todo => 
            todo.id === id ? { ...todo, isChecked: newCheckedState } : todo
        );

    } catch (err) {
        error = 'Помилка при оновленні статусу справи в БД.';
    } finally {
        isLoading = false;
        render();
    }
}

function newTodo() {
    const text = prompt("Введіть нове завдання:");

    if (text && text.trim() !== "") {
        addTodo(text.trim()); 
    }
}

function renderTodo(todo) {
    const textClass = todo.isChecked ? 'text-success text-decoration-line-through' : '';
    const checkedAttr = todo.isChecked ? 'checked' : '';

    return `
    <li class="list-group-item">
        <input type="checkbox" 
              class="form-check-input me-2" 
              id="${todo.id}" 
              ${checkedAttr} 
              onchange="checkTodo('${todo.id}')" />
        <label for="${todo.id}">
            <span class="${textClass}">${todo.text}</span>
        </label>
        <button class="btn btn-danger btn-sm float-end" onclick="deleteTodo('${todo.id}')">delete</button>
    </li>
    `;
}

function renderStatus() {
    if (isLoading) {
        return `
        <div class="alert alert-info text-center" role="alert">
            ⏳ **Завантаження даних...** Будь ласка, зачекайте.
        </div>
        `;
    }
    if (error) {
        return `
        <div class="alert alert-danger text-center" role="alert">
            ❌ **Помилка:** ${error}
        </div>
        `;
    }
    return '';
}

function render() {
    statusDisplayElement.innerHTML = renderStatus();
    
    let listHtml = '';
    
    if (!isLoading && !error) {
        listHtml = todos.map(todo => renderTodo(todo)).join('');
    }
    
    listElement.innerHTML = listHtml;
    updateCounter();
}

function updateCounter() {
    itemCountSpan.innerText = todos.length;
    const uncheckedCount = todos.filter(todo => !todo.isChecked).length;
    uncheckedCountSpan.innerText = uncheckedCount;
}

fetchTodos();