package com.placement.portal.controller;

import com.placement.portal.model.Application;
import com.placement.portal.model.JobPosting;
import com.placement.portal.model.Student;
import com.placement.portal.repository.ApplicationRepository;
import com.placement.portal.repository.JobPostingRepository;
import com.placement.portal.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/companies")
@CrossOrigin(origins = "*")
public class CompanyController {

    @Autowired
    private JobPostingRepository jobPostingRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private StudentRepository studentRepository;

    @GetMapping("/{companyId}/jobs")
    public ResponseEntity<?> getCompanyJobs(@PathVariable String companyId) {
        List<JobPosting> jobs = jobPostingRepository.findByCompanyId(companyId);
        return ResponseEntity.ok(jobs);
    }

    @GetMapping("/jobs/{jobId}/applications")
    public ResponseEntity<?> getJobApplications(@PathVariable String jobId) {
        List<Application> apps = applicationRepository.findByJobPostingId(jobId);
        return ResponseEntity.ok(apps);
    }

    @PutMapping("/applications/{appId}/status")
    public ResponseEntity<?> updateApplicationStatus(
            @PathVariable String appId, 
            @RequestBody Map<String, String> payload) {
        
        String newStatus = payload.get("status"); // 'Shortlisted', 'Rejected'
        if (newStatus == null) {
            return ResponseEntity.badRequest().body("Status parameter is required");
        }

        return applicationRepository.findById(appId).map(app -> {
            app.setStatus(newStatus);
            Application updated = applicationRepository.save(app);
            return ResponseEntity.ok(updated);
        }).orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body("Application not found"));
    }

    @PutMapping("/applications/{appId}/decide")
    public ResponseEntity<?> decidePlacementResult(
            @PathVariable String appId, 
            @RequestBody Map<String, String> payload) {
        
        String decision = payload.get("decision"); // 'Selected', 'Rejected'
        if (decision == null) {
            return ResponseEntity.badRequest().body("Decision parameter is required");
        }

        Optional<Application> appOpt = applicationRepository.findById(appId);
        if (appOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Application not found");
        }

        Application app = appOpt.get();
        app.setStatus(decision);
        Application savedApp = applicationRepository.save(app);

        // Update student state
        Student student = app.getStudent();
        if (decision.equalsIgnoreCase("Selected")) {
            student.setStatus("Placed");
        } else {
            student.setStatus("Looking for Jobs");
        }
        studentRepository.save(student);

        return ResponseEntity.ok(savedApp);
    }
}
