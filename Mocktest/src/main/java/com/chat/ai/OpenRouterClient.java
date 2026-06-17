package com.chat.ai;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class OpenRouterClient {

    private final RestTemplate rest = new RestTemplate();
    private volatile String lastUsedModel = "unknown";

    @Value("${openrouter.api.key}")
    private String apiKey;

    @Value("${openrouter.url}")
    private String url;

    @Value("${openrouter.model}")
    private String model;

    @SuppressWarnings("unchecked")
    public String call(String prompt) {
        // 1. Try the configured primary model
        String response = callWithModel(prompt, this.model);
        if (response != null && !response.isEmpty()) {
            this.lastUsedModel = "OpenRouter (" + this.model + ")";
            return response;
        }

        // 2. If primary model fails (e.g. due to 429 Rate Limit), try stable fallback free models
        List<String> fallbacks = List.of(
            "nex-agi/nex-n2-pro:free",
            "nvidia/nemotron-3-ultra-550b-a55b:free",
            "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
            "poolside/laguna-m.1:free"
        );

        for (String fallbackModel : fallbacks) {
            if (fallbackModel.equalsIgnoreCase(this.model)) {
                continue; // Skip if it's the primary model we already tried
            }
            System.out.println("🔄 OpenRouter primary model failed. Trying fallback model: " + fallbackModel);
            response = callWithModel(prompt, fallbackModel);
            if (response != null && !response.isEmpty()) {
                System.out.println("✅ OpenRouter fallback succeeded with model: " + fallbackModel);
                this.lastUsedModel = "OpenRouter (" + fallbackModel + ")";
                return response;
            }
        }

        this.lastUsedModel = "OpenRouter (failed)";
        return "";
    }

    @SuppressWarnings("unchecked")
    private String callWithModel(String prompt, String modelName) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            Map<String,Object> body = Map.of(
                "model", modelName,
                "messages", List.of(
                        Map.of("role","user","content",prompt)
                )
            );

            HttpEntity<Map<String,Object>> entity =
                    new HttpEntity<>(body, headers);

            Map<?,?> response =
                    rest.postForObject(url, entity, Map.class);

            if (response == null) {
                return "";
            }

            List<Map<String,Object>> choices =
                    (List<Map<String,Object>>) response.get("choices");

            if (choices == null || choices.isEmpty()) {
                return "";
            }

            Map<String,Object> message =
                    (Map<String,Object>) choices.get(0).get("message");

            if (message == null || message.get("content") == null) {
                return "";
            }

            return message.get("content").toString();

        } catch (Exception e) {
            System.out.println("❌ OpenRouter failed for model " + modelName + ": " + e.getMessage());
            return "";
        }
    }

    public String getLastUsedModel() {
        return lastUsedModel;
    }
}