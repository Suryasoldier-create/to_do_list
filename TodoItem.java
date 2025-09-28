// src/main/java/com/example/todolist/TodoItem.java

@Data // Lombok annotation for getters, setters, toString, etc.
@AllArgsConstructor
@NoArgsConstructor
public class TodoItem {
    private String id;
    private String content;
    private boolean completed;
}