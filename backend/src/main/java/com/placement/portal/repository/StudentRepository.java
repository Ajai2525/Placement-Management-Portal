package com.placement.portal.repository;

import com.placement.portal.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, String> {
    Optional<Student> findByUserId(String userId);
    Optional<Student> findByRollNo(String rollNo);
    
    // Find students by branch and placement status
    List<Student> findByBranchAndStatus(String branch, String status);
    List<Student> findByBranch(String branch);
    List<Student> findByStatus(String status);
    
    // Dynamic search query
    @Query("SELECT s FROM Student s WHERE " +
           "LOWER(s.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(s.rollNo) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(s.skills) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Student> searchStudents(@Param("keyword") String keyword);
}
