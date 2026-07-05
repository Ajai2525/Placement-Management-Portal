package com.placement.portal.repository;

import com.placement.portal.model.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, String> {
    Optional<Interview> findByApplicationId(String applicationId);
    List<Interview> findByStatus(String status);
}
