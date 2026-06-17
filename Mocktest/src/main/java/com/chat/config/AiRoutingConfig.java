package com.chat.config;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;

public class AiRoutingConfig {
    private static final String FILE_PATH = "ai_routing_config.txt";
    private static volatile String activeMode = "hybrid";

    static {
        load();
    }

    public static String getActiveMode() {
        return activeMode;
    }

    public static void setActiveMode(String mode) {
        if ("hybrid".equalsIgnoreCase(mode) || "openrouter".equalsIgnoreCase(mode) || "ollama".equalsIgnoreCase(mode)) {
            activeMode = mode.toLowerCase();
            save();
        }
    }

    private static synchronized void load() {
        try {
            File file = new File(FILE_PATH);
            if (file.exists()) {
                String mode = new String(Files.readAllBytes(Paths.get(FILE_PATH))).trim().toLowerCase();
                if ("hybrid".equals(mode) || "openrouter".equals(mode) || "ollama".equals(mode)) {
                    activeMode = mode;
                    System.out.println("✅ Loaded active model routing mode: " + activeMode);
                }
            }
        } catch (IOException e) {
            System.err.println("Failed to load AI routing mode config: " + e.getMessage());
        }
    }

    private static synchronized void save() {
        try {
            Files.write(Paths.get(FILE_PATH), activeMode.getBytes());
            System.out.println("💾 Saved active model routing mode: " + activeMode);
        } catch (IOException e) {
            System.err.println("Failed to save AI routing mode config: " + e.getMessage());
        }
    }
}
