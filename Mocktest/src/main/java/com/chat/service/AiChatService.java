package com.chat.service;

import java.util.List;
import java.util.stream.Collectors;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

import org.springframework.stereotype.Service;

import com.chat.ai.OpenRouterClient;
import com.chat.ai.OllamaFallbackClient;
import com.chat.entity.AiChatLog;
import com.chat.entity.Subject;
import com.chat.repo.AiChatLogRepository;
import com.chat.repo.SubjectRepository;

@Service
public class AiChatService {

    private final OpenRouterClient openRouter;
    private final OllamaFallbackClient ollama;
    private final SubjectRepository subjectRepo;
    private final AiChatLogRepository chatLogRepo;

    public AiChatService(OpenRouterClient openRouter,
                         OllamaFallbackClient ollama,
                         SubjectRepository subjectRepo,
                         AiChatLogRepository chatLogRepo) {

        this.openRouter = openRouter;
        this.ollama = ollama;
        this.subjectRepo = subjectRepo;
        this.chatLogRepo = chatLogRepo;
    }

    /**
     * Original method kept for backward compatibility.
     */
    public String chat(String userPrompt) {
        return chat(userPrompt, null, "Anonymous");
    }

    /**
     * Chat with AI and log the interaction.
     */
    public String chat(String userPrompt, Long userId, String studentName) {

        long startTime = System.currentTimeMillis();

        String examName = detectExam(userPrompt);
        String subjects = "";
        Long examId = null;

        if (!examName.isEmpty()) {

            List<Subject> subjectList =
                    subjectRepo.findByExam_NameIgnoreCase(examName);

            if (!subjectList.isEmpty()) {

                examId = subjectList.get(0).getExam().getId();

                subjects = subjectList.stream()
                        .map(Subject::getName)
                        .collect(Collectors.joining(", "));
            }
        }

        String prompt = buildPrompt(userPrompt, subjects);
        String response = "";
        String resolvedModel = "unknown";
        String mode = com.chat.config.AiRoutingConfig.getActiveMode();
        System.out.println("🤖 Active Model Routing Mode: " + mode);

        if ("openrouter".equals(mode)) {
            try {
                System.out.println("🌐 Cloud-Only: Calling OpenRouter...");
                response = openRouter.call(prompt);
                resolvedModel = openRouter.getLastUsedModel();
            } catch (Exception e) {
                System.out.println("❌ OpenRouter failed: " + e.getMessage());
                response = "";
                resolvedModel = "OpenRouter (failed)";
            }
        } else if ("ollama".equals(mode)) {
            try {
                System.out.println("🖥️ Local-Only: Calling Ollama...");
                response = ollama.call(prompt);
                resolvedModel = "Ollama (Llama 3 Local)";
            } catch (Exception e) {
                System.out.println("❌ Ollama failed: " + e.getMessage());
                response = "";
                resolvedModel = "Ollama (failed)";
            }
        } else {
            // Parallel Hybrid Race Mode (Recommended)
            CompletableFuture<String> openRouterFuture = CompletableFuture.supplyAsync(() -> {
                try {
                    System.out.println("🌐 Calling OpenRouter (Thinking Model)...");
                    return openRouter.call(prompt);
                } catch (Exception e) {
                    return "";
                }
            });

            CompletableFuture<String> ollamaFuture = CompletableFuture.supplyAsync(() -> {
                try {
                    System.out.println("🤖 Calling Ollama (Fast Model) in parallel...");
                    return ollama.call(prompt);
                } catch (Exception e) {
                    return "";
                }
            });

            try {
                // Give OpenRouter (the smart model) 4 seconds to respond
                response = openRouterFuture.get(4, TimeUnit.SECONDS);
                if (response == null || response.isEmpty()) {
                    System.out.println("⚠️ OpenRouter returned empty response. Getting Ollama result...");
                    response = ollamaFuture.get();
                    resolvedModel = "Ollama (Llama 3 Local)";
                } else {
                    System.out.println("🏆 OpenRouter responded first! Cancelling Ollama future...");
                    resolvedModel = openRouter.getLastUsedModel();
                    ollamaFuture.cancel(true);
                }
            } catch (java.util.concurrent.TimeoutException e) {
                System.out.println("⏳ OpenRouter timed out after 4 seconds. Switching to Ollama...");
                openRouterFuture.cancel(true);
                resolvedModel = "Ollama (Llama 3 Local)";
                try {
                    response = ollamaFuture.get();
                } catch (Exception ex) {
                    response = "";
                    resolvedModel = "All Models (failed)";
                }
            } catch (Exception e) {
                System.out.println("❌ OpenRouter failed. Getting Ollama result...");
                resolvedModel = "Ollama (Llama 3 Local)";
                try {
                    response = ollamaFuture.get();
                } catch (Exception ex) {
                    response = "";
                    resolvedModel = "All Models (failed)";
                }
            }
        }

        long latencyMs = System.currentTimeMillis() - startTime;
        String status = (response != null && !response.isEmpty()) ? "SUCCESS" : "FAILED";

        // Log the interaction to database
        try {
            AiChatLog log = new AiChatLog();
            log.setUserId(userId != null ? userId : 0L);
            log.setStudentName(studentName != null ? studentName : "Anonymous");
            log.setPrompt(userPrompt.length() > 500 ? userPrompt.substring(0, 500) : userPrompt);
            log.setResponse(response != null && response.length() > 500 ? response.substring(0, 500) : response);
            log.setResolvedModel(resolvedModel);
            log.setLatencyMs(latencyMs);
            log.setStatus(status);
            log.setSource("chat");
            chatLogRepo.save(log);
        } catch (Exception e) {
            System.out.println("⚠️ Failed to save AI chat log: " + e.getMessage());
        }

        if (response == null || response.isEmpty()) {
            return "AI servers are busy. Please try again later.";
        }

        if (examId != null) {
            return response + "\n\nEXAM_ID:" + examId;
        }

        return response;
    }

    private String buildPrompt(String question, String subjects) {

        String system = """
You are an AI mentor helping students prepare for competitive exams.

Rules:
1. Keep your answers concise, practical, and direct.
2. If the student asks a simple question (like a formula, definition, or greeting), answer it directly in 2-3 sentences.
3. Only provide structured study plans, step-by-step study strategies, or practice recommendations if the student explicitly asks for them.
4. Avoid verbose or unnecessary formatting for short queries.
""";

        if (!subjects.isEmpty()) {
            return system + "\nAllowed Subjects: " + subjects +
                    "\nStudent Question: " + question;
        }

        return system + "\nStudent Question: " + question;
    }

    private String detectExam(String text) {

        String p = text.toLowerCase();

        if (p.contains("ssc")) return "SSC CGL";
        if (p.contains("upsc")) return "UPSC";
        if (p.contains("neet")) return "NEET";
        if (p.contains("jee")) return "JEE";
        if (p.contains("gate")) return "GATE";

        return "";
    }
}