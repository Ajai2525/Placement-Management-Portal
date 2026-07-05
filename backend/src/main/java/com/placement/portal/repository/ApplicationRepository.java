package com.placement.portal.repository;

import com.placement.portal.model.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, String> {
    List<Application> findByStudentId(String studentId);
    List<Application> findByJobPostingId(String jobPostingId);
    List<Application> findByJobPostingIdAndStatus(String jobPostingId, String status);
    Optional<Application> findByStudentIdAndJobPostingId(String studentId, String jobPostingId);
    
    // Count applications by status for analytics
    long countByStatus(String status);
}
