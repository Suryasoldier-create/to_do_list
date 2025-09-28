//src/main/java/com/example/todolist/WebSocketConfig.java

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Simple memory-based broker prefix for sending messages to clients
        config.enableSimpleBroker("/topic");
        // Application destination prefix for messages from clients to server
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // WebSocket endpoint clients will connect to
        registry.addEndpoint("/ws-todo").withSockJS();
    }
}