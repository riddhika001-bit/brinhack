package com.chat.controller;

import com.chat.entity.ProctorViolation;
import com.chat.repo.ProctorViolationRepository;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
public class ProctorController {

    private final ProctorViolationRepository proctorRepo;

    public ProctorController(ProctorViolationRepository proctorRepo) {
        this.proctorRepo = proctorRepo;
    }

    // Students call this to report a violation
    @PostMapping("/api/user/proctor/violation")
    public ProctorViolation logViolation(@RequestBody ProctorViolation req) {
        // Find if an identical active violation exists so we can update its count
        Optional<ProctorViolation> existingOpt = proctorRepo
                .findByStudentNameAndExamNameAndViolationType(
                        req.getStudentName(),
                        req.getExamName(),
                        req.getViolationType()
                );

        ProctorViolation violation;
        if (existingOpt.isPresent()) {
            violation = existingOpt.get();
            violation.setCount(violation.getCount() + 1);
            // Calculate severity based on count
            int newCount = violation.getCount();
            violation.setSeverity(newCount >= 4 ? "CRITICAL" : newCount >= 2 ? "HIGH" : "MEDIUM");
            violation.setTimestamp(LocalDateTime.now());
        } else {
            violation = new ProctorViolation();
            violation.setStudentName(req.getStudentName());
            violation.setExamName(req.getExamName());
            violation.setViolationType(req.getViolationType());
            violation.setSeverity(req.getSeverity() != null ? req.getSeverity() : "MEDIUM");
            violation.setCount(1);
            violation.setTimestamp(LocalDateTime.now());
        }

        return proctorRepo.save(violation);
    }

    // Admins poll this to get all active violations
    @GetMapping("/api/admin/proctor/violations")
    public List<ProctorViolation> getViolations() {
        return proctorRepo.findByOrderByTimestampDesc();
    }

    // Admins call this to dismiss/invalidate a violation
    @DeleteMapping("/api/admin/proctor/violation/{id}")
    public void deleteViolation(@PathVariable Long id) {
        proctorRepo.deleteById(id);
    }
}
