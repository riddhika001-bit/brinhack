package com.chat.repo;

import com.chat.entity.ProctorViolation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProctorViolationRepository extends JpaRepository<ProctorViolation, Long> {
    List<ProctorViolation> findByOrderByTimestampDesc();
    
    // Find violation by student, exam and violation type to handle count updates
    Optional<ProctorViolation> findByStudentNameAndExamNameAndViolationType(
            String studentName, String examName, String violationType);
}
