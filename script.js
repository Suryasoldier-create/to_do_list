let stompClient = null;
const TODO_LIST_ID = 'todo-list';

// --- 1. WebSocket Connection Setup ---

function connect() {
    // Connect to the WebSocket endpoint defined in Java's WebSocketConfig
    const socket = new SockJS('/ws-todo'); 
    stompClient = Stomp.over(socket);
    
    stompClient.connect({}, (frame) => {
        console.log('Connected: ' + frame);
        
        // Subscribe to the topic where the server broadcasts updates
        // The server sends the full list whenever a change happens
        stompClient.subscribe('/topic/todos', (message) => {
            const todoList = JSON.parse(message.body);
            renderTodoList(todoList);
        });
        
        // Initial load (optional, can also use REST GET /todos)
        fetchInitialTodos(); 
        
    }, (error) => {
        console.error('Connection error: ' + error);
        // Reconnect logic in a real app
    });
}

function fetchInitialTodos() {
    // Use the REST API endpoint for initial data
    fetch('/todos')
        .then(response => response.json())
        .then(data => renderTodoList(data))
        .catch(error => console.error('Error fetching initial todos:', error));
}


// --- 2. Sending Messages to the Java Backend ---

function addTask() {
    const input = document.getElementById('task-input');
    const content = input.value.trim();
    if (content === '') return;

    // Send a message to the Java controller's /app/add mapping
    stompClient.send("/app/add", {}, JSON.stringify({ content: content }));
    input.value = ''; // Clear input
}

function toggleTask(id, isCompleted) {
    // Send a message to the Java controller's /app/toggle mapping
    stompClient.send("/app/toggle", {}, JSON.stringify({ id: id, completed: isCompleted }));
}


// --- 3. Rendering the UI (Real-Time DOM Update) ---

function renderTodoList(todos) {
    const listElement = document.getElementById(TODO_LIST_ID);
    listElement.innerHTML = ''; // Clear the current list

    todos.forEach(todo => {
        const listItem = document.createElement('li');
        listItem.classList.add('todo-item');
        if (todo.completed) {
            listItem.classList.add('completed');
        }

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = todo.completed;
        
        // Add event listener to send real-time update on toggle
        checkbox.addEventListener('change', (e) => {
            toggleTask(todo.id, e.target.checked);
        });

        const contentSpan = document.createElement('span');
        contentSpan.textContent = todo.content;

        listItem.appendChild(checkbox);
        listItem.appendChild(contentSpan);
        listElement.appendChild(listItem);
    });
}

// Start the application
document.addEventListener('DOMContentLoaded', connect);