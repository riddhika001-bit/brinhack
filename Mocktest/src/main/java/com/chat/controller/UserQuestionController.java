package com.chat.controller;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.chat.dto.GameQuestionResponse;
import com.chat.dto.QuestionResponse;
import com.chat.entity.DifficultyLevel;
import com.chat.entity.Question;
import com.chat.entity.QuestionType;
import com.chat.repo.QuestionRepository;

@RestController
@RequestMapping("/api/user/questions")
public class UserQuestionController {

    private final QuestionRepository questionRepo;

    public UserQuestionController(QuestionRepository questionRepo) {
        this.questionRepo = questionRepo;
    }

    @GetMapping("/game")
    public List<GameQuestionResponse> getGameQuestions(
            @RequestParam Long topicId) {

        List<Question> questions = questionRepo.findByTopicId(topicId);
        
        // shuffle question order
        Collections.shuffle(questions);

        List<GameQuestionResponse> response = new ArrayList<>();

        for (Question q : questions) {
            List<String> shuffledOptions = null;
            Integer correctIndex = null;

            if (q.getOptions() != null && !q.getOptions().isEmpty()) {
                shuffledOptions = new ArrayList<>(q.getOptions());
                Collections.shuffle(shuffledOptions);
                
                if (q.getCorrect() != null && q.getCorrect() >= 0 && q.getCorrect() < q.getOptions().size()) {
                    String correctOptionText = q.getOptions().get(q.getCorrect());
                    correctIndex = shuffledOptions.indexOf(correctOptionText);
                }
            }

            response.add(
                new GameQuestionResponse(
                    q.getId(),
                    q.getQuestion(),
                    shuffledOptions,
                    q.getType() != null ? q.getType().name() : "MCQ",
                    q.getDifficulty() != null ? q.getDifficulty().name() : "EASY",
                    q.getTopic().getId(),
                    correctIndex
                )
            );
        }

        return response;
    }

    /**
     * GET /api/user/questions?topicId=3
     * GET /api/user/questions?topicId=3&difficulty=EASY   ← filtered by level
     */
    @GetMapping
    public List<QuestionResponse> getByTopic(
            @RequestParam Long topicId,
            @RequestParam(required = false) String difficulty) {

        List<Question> questions;

        if (difficulty != null && !difficulty.isBlank()) {
            try {
                DifficultyLevel level = DifficultyLevel.valueOf(difficulty.toUpperCase());
                questions = questionRepo.findByTopicIdAndDifficulty(topicId, level);
            } catch (IllegalArgumentException e) {
                // Invalid difficulty string — fall back to all questions
                questions = questionRepo.findByTopicId(topicId);
            }
        } else {
            questions = questionRepo.findByTopicId(topicId);
        }

        // 🔥 shuffle question order
        Collections.shuffle(questions);

        List<QuestionResponse> response = new ArrayList<>();

        for (Question q : questions) {

            List<String> shuffledOptions = null;

            // Only shuffle options for MCQ / MULTI
            if (q.getType() != null &&
                q.getType() != QuestionType.NAQ &&
                q.getOptions() != null) {

                shuffledOptions = new ArrayList<>(q.getOptions());

                // 🔥 shuffle options
                Collections.shuffle(shuffledOptions);
            }

            response.add(
                new QuestionResponse(
                    q.getId(),
                    q.getQuestion(),
                    shuffledOptions,
                    q.getType() != null ? q.getType().name() : "MCQ",
                    q.getDifficulty() != null ? q.getDifficulty().name() : "EASY",
                    q.getTopic().getId()
                )
            );
        }

        return response;
    }
}