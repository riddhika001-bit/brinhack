package com.chat.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.chat.ai.OpenRouterClient;
import com.chat.ai.OllamaFallbackClient;
import com.chat.dto.AnswerDTO;
import com.chat.dto.TopicMistakeDetail;
import com.chat.entity.Question;
import com.chat.entity.QuestionType;

@Service
public class AiRecommendationService {

    private final OpenRouterClient openRouter;
    private final OllamaFallbackClient ollama;

    public AiRecommendationService(
            OpenRouterClient openRouter,
            OllamaFallbackClient ollama
    ) {
        this.openRouter = openRouter;
        this.ollama = ollama;
    }

    public String generateRecommendation(
            Map<String, Map<String, TopicMistakeDetail>> mistakes,
            List<Question> questions,
            Map<Long, AnswerDTO> answers
    ) {

        StringBuilder studentData = new StringBuilder();
        int wrongCount = 0;

        for (Question q : questions) {
            AnswerDTO ans = answers.get(q.getId());
            if (ans == null) continue;

            // Check if student's answer was correct
            boolean isCorrect = false;
            if (q.getType() == QuestionType.MCQ) {
                if (ans.getSelected() != null && q.getCorrect() != null && q.getOptions() != null && q.getCorrect() < q.getOptions().size()) {
                    String correctOption = q.getOptions().get(q.getCorrect());
                    isCorrect = ans.getSelected().trim().equalsIgnoreCase(correctOption.trim());
                }
            } else if (q.getType() == QuestionType.MULTI) {
                if (ans.getSelectedMultiple() != null && q.getCorrectMultiple() != null && q.getOptions() != null) {
                    List<String> correctOptions = q.getCorrectMultiple().stream()
                            .map(i -> q.getOptions().get(i).trim().toLowerCase())
                            .collect(Collectors.toList());
                    List<String> selected = ans.getSelectedMultiple().stream()
                            .map(s -> s.trim().toLowerCase())
                            .collect(Collectors.toList());
                    isCorrect = correctOptions.size() == selected.size() && correctOptions.containsAll(selected);
                }
            } else if (q.getType() == QuestionType.NAQ) {
                if (ans.getSelectedNumeric() != null && q.getCorrectNumeric() != null) {
                    double tolerance = q.getTolerance() == null ? 0.0 : q.getTolerance();
                    isCorrect = Math.abs(ans.getSelectedNumeric() - q.getCorrectNumeric()) <= tolerance;
                }
            }

            if (isCorrect) {
                continue; // Skip correct answers
            }

            wrongCount++;
            if (wrongCount > 3) {
                break; // Explain a maximum of 3 wrong answers to keep AI generation lightning fast
            }

            studentData.append("Question:\n")
                    .append(q.getQuestion())
                    .append("\n\n");

            if (q.getOptions() != null && !q.getOptions().isEmpty()) {
                studentData.append("Options:\n");
                char option = 'A';
                for (String op : q.getOptions()) {
                    studentData.append(option)
                            .append(") ")
                            .append(op)
                            .append("\n");
                    option++;
                }
                studentData.append("\n");
            }

            if (ans.getSelected() != null) {
                studentData.append("Student Selected: ")
                        .append(ans.getSelected())
                        .append("\n");
            } else if (ans.getSelectedMultiple() != null) {
                studentData.append("Student Selected: ")
                        .append(String.join(", ", ans.getSelectedMultiple()))
                        .append("\n");
            } else if (ans.getSelectedNumeric() != null) {
                studentData.append("Student Selected: ")
                        .append(ans.getSelectedNumeric())
                        .append("\n");
            }

            if (q.getType() == QuestionType.MCQ) {
                if (q.getCorrect() != null && q.getOptions() != null && q.getCorrect() < q.getOptions().size()) {
                    studentData.append("Correct Answer: ")
                            .append(q.getOptions().get(q.getCorrect()))
                            .append("\n");
                }
            } else if (q.getType() == QuestionType.MULTI) {
                if (q.getCorrectMultiple() != null && q.getOptions() != null) {
                    List<String> correctList = q.getCorrectMultiple().stream()
                            .map(i -> q.getOptions().get(i))
                            .collect(Collectors.toList());
                    studentData.append("Correct Answer: ")
                            .append(String.join(", ", correctList))
                            .append("\n");
                }
            } else if (q.getType() == QuestionType.NAQ) {
                if (q.getCorrectNumeric() != null) {
                    studentData.append("Correct Answer: ")
                            .append(q.getCorrectNumeric())
                            .append("\n");
                }
            }

            studentData.append("\n--------------------------------\n\n");
        }

        if (wrongCount == 0) {
            return "🎉 Congratulations! You answered all questions correctly in this mock test. Excellent performance! Keep practicing to maintain your perfect score.";
        }

        String prompt = """
You are an exam mentor analyzing a student's wrong answers.

For each question:
1. Show the question
2. Show the options
3. Show the student's answer
4. Show the correct answer
5. Explain why the correct answer is correct.

Do not add introductions.
Do not summarize.
Only analyze the questions provided.

Student Wrong Questions:
""" + studentData.toString();

        String aiResponse = "";

        try {
            aiResponse = openRouter.call(prompt);
        } catch (Exception e) {
            System.out.println("OpenRouter failed");
        }

        if (aiResponse == null || aiResponse.isEmpty()) {

            try {
                aiResponse = ollama.call(prompt);
            } catch (Exception e) {
                return fallback();
            }
        }

        if (aiResponse == null || aiResponse.isEmpty()) {
            return fallback();
        }

        return aiResponse;
    }

    private String fallback() {

        return """
AI recommendation unavailable.

Practice 20 questions daily.
Take one mock test every 7 days.
""";
    }
}