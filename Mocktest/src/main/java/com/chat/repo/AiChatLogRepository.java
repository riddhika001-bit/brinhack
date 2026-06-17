package com.chat.repo;

import com.chat.entity.AiChatLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AiChatLogRepository extends JpaRepository<AiChatLog, Long> {

    List<AiChatLog> findTop50ByOrderByCreatedAtDesc();

    List<AiChatLog> findByUserIdOrderByCreatedAtDesc(Long userId);
}
