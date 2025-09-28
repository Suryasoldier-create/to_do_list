// src/main/java/com/example/todolist/TodoController.java

@Controller
public class TodoController {

    // Simulating the 'database' with a simple in-memory list
    private List<TodoItem> todoList = new CopyOnWriteArrayList<>();
    private AtomicLong nextId = new AtomicLong(1);

    // Inject the component to send messages to the clients
    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    // Handler for new task creation from the client
    @MessageMapping("/add")
    public void addTodo(TodoItem item) {
        item.setId(String.valueOf(nextId.getAndIncrement()));
        item.setCompleted(false);
        todoList.add(item);
        // Broadcast the entire updated list to all subscribers
        broadcastUpdate();
    }

    // Handler for updating a task's status from the client
    @MessageMapping("/toggle")
    public void toggleTodoStatus(TodoItem receivedItem) {
        for (TodoItem item : todoList) {
            if (item.getId().equals(receivedItem.getId())) {
                item.setCompleted(receivedItem.isCompleted());
                break;
            }
        }
        // Broadcast the entire updated list to all subscribers
        broadcastUpdate();
    }

    // Method to broadcast the current state of the list to the WebSocket topic
    private void broadcastUpdate() {
        // All clients subscribed to '/topic/todos' will receive this list
        messagingTemplate.convertAndSend("/topic/todos", todoList);
    }

    // REST endpoint for initial load (optional, but good practice)
    @GetMapping("/todos")
    @ResponseBody
    public List<TodoItem> getInitialTodos() {
        return todoList;
    }
}