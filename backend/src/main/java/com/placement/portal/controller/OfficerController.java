package com.placement.portal.controller;

import com.placement.portal.model.Application;
import com.placement.portal.model.Interview;
import com.placement.portal.model.JobPosting;
import com.placement.portal.model.Student;
import com.placement.portal.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/officer")
@CrossOrigin(origins = "*")
public class OfficerController {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private JobPostingRepository jobPostingRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private InterviewRepository interviewRepository;

    @GetMapping("/students")
    public ResponseEntity<?> getAllStudents(
            @RequestParam(required = false) String branch,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword) {
        
        List<Student> students;
        if (keyword != null && !keyword.trim().isEmpty()) {
            students = studentRepository.searchStudents(keyword.trim());
        } else if (branch != null && !branch.equalsIgnoreCase("All") && status != null && !status.equalsIgnoreCase("All")) {
            students = studentRepository.findByBranchAndStatus(branch, status);
        } else if (branch != null && !branch.equalsIgnoreCase("All")) {
            students = studentRepository.findByBranch(branch);
        } else if (status != null && !status.equalsIgnoreCase("All")) {
            students = studentRepository.findByStatus(status);
        } else {
            students = studentRepository.findAll();
        }
        return ResponseEntity.ok(students);
    }

    @PostMapping("/jobs")
    public ResponseEntity<?> postJob(@RequestBody JobPosting jobPosting) {
        if (jobPosting.getCompany() == null || jobPosting.getTitle() == null || jobPosting.getSalary() == null) {
            return ResponseEntity.badRequest().body("Company details, job title, and salary package are required");
        }
        jobPosting.setId("job_" + UUID.randomUUID().toString().substring(0, 8));
        JobPosting saved = jobPostingRepository.save(jobPosting);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PostMapping("/interviews/schedule")
    public ResponseEntity<?> scheduleInterview(@RequestBody Map<String, String> payload) {
        String applicationId = payload.get("applicationId");
        String timeStr = payload.get("scheduledTime"); // Expected format: ISO LocalDateTime (e.g. 2026-07-06T14:30:00)
        String locationLink = payload.get("locationLink");
        String notes = payload.get("notes");

        if (applicationId == null || timeStr == null || locationLink == null) {
            return ResponseEntity.badRequest().body("Application ID, Scheduled Time, and Meet Link are required");
        }

        Optional<Application> appOpt = applicationRepository.findById(applicationId);
        if (appOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Application not found");
        }

        Application app = appOpt.get();
        app.setStatus("Interview Scheduled");
        applicationRepository.save(app);

        LocalDateTime time = LocalDateTime.parse(timeStr);

        // Delete any existing interview scheduled for this application
        Optional<Interview> existing = interviewRepository.findByApplicationId(applicationId);
        existing.ifPresent(interview -> interviewRepository.delete(interview));

        Interview interview = new Interview();
        interview.setId("int_" + UUID.randomUUID().toString().substring(0, 8));
        interview.setApplication(app);
        interview.setScheduledTime(time);
        interview.setLocationLink(locationLink);
        interview.setNotes(notes);

        Interview saved = interviewRepository.save(interview);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/interviews")
    public ResponseEntity<?> getAllInterviews() {
        List<Interview> interviews = interviewRepository.findAll();
        return ResponseEntity.ok(interviews);
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getPlacementStats() {
        long totalStudents = studentRepository.count();
        long placedStudents = studentRepository.findByStatus("Placed").size();
        long totalJobs = jobPostingRepository.count();
        
        Map<String, Object> stats = new HashMap<>();
        stats.setProperty("totalStudents", totalStudents); // Using setProperty or put
        stats.put("totalStudents", totalStudents);
        stats.put("placedStudents", placedStudents);
        stats.put("totalJobs", totalJobs);
        
        double placementRatio = totalStudents > 0 ? ((double) placedStudents / totalStudents) * 100 : 0.0;
        stats.put("placementRatio", Math.round(placementRatio));

        // Get status distribution for pie chart
        Map<String, Long> statusDistribution = new HashMap<>();
        statusDistribution.put("Applied", applicationRepository.countByStatus("Applied"));
        statusDistribution.put("Shortlisted", applicationRepository.countByStatus("Shortlisted"));
        statusDistribution.put("Interview Scheduled", applicationRepository.countByStatus("Interview Scheduled"));
        statusDistribution.put("Selected", applicationRepository.countByStatus("Selected"));
        statusDistribution.put("Rejected", applicationRepository.countByStatus("Rejected"));
        stats.put("statusDistribution", statusDistribution);

        return ResponseEntity.ok(stats);
    }
}
