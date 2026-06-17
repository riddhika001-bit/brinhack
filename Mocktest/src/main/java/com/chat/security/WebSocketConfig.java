package com.chat.security;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final RealtimeWebSocketHandler handler;
    private final StudentNotifyWebSocketHandler notifyHandler;

    public WebSocketConfig(RealtimeWebSocketHandler handler,
                           StudentNotifyWebSocketHandler notifyHandler) {
        this.handler = handler;
        this.notifyHandler = notifyHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        // Existing analytics WebSocket (session-based)
        registry.addHandler(handler, "/ws/test/*")
                .setAllowedOrigins("http://localhost:3000");

        // NEW: Teacher-to-Student call/notify WebSocket (user-based)
        registry.addHandler(notifyHandler, "/ws/notify/*")
                .setAllowedOrigins("http://localhost:3000");
    }
}
