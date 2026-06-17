package com.chat.controller;

import org.springframework.web.bind.annotation.*;

import com.chat.entity.User;
import com.chat.repo.Userrepo;
import com.chat.security.JwtUtil;
import com.chat.service.AiChatService;

@RestController
@RequestMapping("/api/user/ai")
public class AiChatController {

    private final AiChatService aiChatService;
    private final JwtUtil jwtUtil;
    private final Userrepo userRepo;

    public AiChatController(AiChatService aiChatService, JwtUtil jwtUtil, Userrepo userRepo) {
        this.aiChatService = aiChatService;
        this.jwtUtil = jwtUtil;
        this.userRepo = userRepo;
    }

    @PostMapping("/chat")
    public String chat(@RequestBody String prompt,
                       @RequestHeader(value = "Authorization", required = false) String auth) {
        System.out.println("🔥 AI CHAT REQUEST: " + prompt);

        // Try to resolve user from JWT for logging
        Long userId = null;
        String studentName = "Anonymous";
        if (auth != null && auth.startsWith("Bearer ")) {
            try {
                String token = auth.replace("Bearer ", "");
                String email = jwtUtil.extractEmail(token);
                User user = userRepo.findByEmail(email).orElse(null);
                if (user != null) {
                    userId = user.getId();
                    studentName = user.getName();
                }
            } catch (Exception e) {
                // Ignore auth errors — still allow chat
            }
        }

        return aiChatService.chat(prompt, userId, studentName);
    }
}
