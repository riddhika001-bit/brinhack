package com.chat.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * StudentNotifyWebSocketHandler
 *
 * Handles /ws/notify/{userId} connections.
 * Teacher portal REST endpoint can call pushCall(userId, teacherName)
 * to send an "INCOMING_CALL" event to the student's open browser tab.
 *
 * Message sent to student:
 * { "type": "INCOMING_CALL", "from": "Teacher Name", "message": "Your teacher is calling you!" }
 */
@Component
public class StudentNotifyWebSocketHandler extends TextWebSocketHandler {

    // userId → open WebSocket session
    private final ConcurrentHashMap<Long, WebSocketSession> userSessions = new ConcurrentHashMap<>();
    private final ObjectMapper mapper = new ObjectMapper();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        Long userId = extractUserId(session);
        userSessions.put(userId, session);
        System.out.println("📲 NOTIFY WS CONNECTED | userId=" + userId);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        Long userId = extractUserId(session);
        userSessions.remove(userId);
        System.out.println("📴 NOTIFY WS CLOSED | userId=" + userId);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        // Students can send a "ping" to confirm they're online
        System.out.println("📡 NOTIFY WS PING from userId=" + extractUserId(session));
    }

    /**
     * Push an incoming call event to a student's browser.
     * Called from NotificationController when teacher clicks "Call" button.
     *
     * @param userId      target student's user ID
     * @param teacherName name of the teacher initiating the call
     * @return true if student was online and message was sent
     */
    public boolean pushCall(Long userId, String teacherName) {
        WebSocketSession ws = userSessions.get(userId);
        if (ws == null || !ws.isOpen()) {
            System.out.println("⚠️ Student userId=" + userId + " not connected to notify WS");
            return false;
        }
        try {
            String payload = mapper.writeValueAsString(Map.of(
                "type",    "INCOMING_CALL",
                "from",    teacherName != null ? teacherName : "Your Teacher",
                "message", "Your teacher is calling you! Please respond.",
                "time",    System.currentTimeMillis()
            ));
            ws.sendMessage(new TextMessage(payload));
            System.out.println("📞 Browser call pushed to userId=" + userId);
            return true;
        } catch (Exception e) {
            System.err.println("❌ pushCall failed: " + e.getMessage());
            return false;
        }
    }

    /**
     * Push a generic text alert to a student's browser.
     */
    public boolean pushAlert(Long userId, String type, String message) {
        WebSocketSession ws = userSessions.get(userId);
        if (ws == null || !ws.isOpen()) return false;
        try {
            String payload = mapper.writeValueAsString(Map.of(
                "type",    type,
                "message", message,
                "time",    System.currentTimeMillis()
            ));
            ws.sendMessage(new TextMessage(payload));
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** Returns how many students are currently online */
    public int onlineCount() {
        return (int) userSessions.values().stream().filter(WebSocketSession::isOpen).count();
    }

    private Long extractUserId(WebSocketSession session) {
        String path = session.getUri().getPath(); // /ws/notify/42
        try {
            return Long.parseLong(path.substring(path.lastIndexOf("/") + 1));
        } catch (NumberFormatException e) {
            return -1L;
        }
    }
}
