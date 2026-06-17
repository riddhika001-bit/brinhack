package com.chat.controller;

import org.springframework.web.bind.annotation.*;
import com.chat.config.AiRoutingConfig;
import com.chat.entity.AiChatLog;
import com.chat.repo.AiChatLogRepository;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/ai")
public class AdminAiController {

    private final AiChatLogRepository chatLogRepo;

    public AdminAiController(AiChatLogRepository chatLogRepo) {
        this.chatLogRepo = chatLogRepo;
    }

    @GetMapping("/routing-mode")
    public Map<String, String> getRoutingMode() {
        return Map.of("mode", AiRoutingConfig.getActiveMode());
    }

    @PostMapping("/routing-mode")
    public Map<String, String> setRoutingMode(@RequestBody Map<String, String> request) {
        String mode = request.get("mode");
        if (mode != null) {
            AiRoutingConfig.setActiveMode(mode);
        }
        return Map.of("mode", AiRoutingConfig.getActiveMode());
    }

    @GetMapping("/chat-logs")
    public List<AiChatLog> getRecentChatLogs() {
        return chatLogRepo.findTop50ByOrderByCreatedAtDesc();
    }
}
