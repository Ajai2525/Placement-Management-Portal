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

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "*")
public class StudentController {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private JobPostingRepository jobPostingRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getStudentByUserId(@PathVariable String userId) {
        Optional<Student> studentOpt = studentRepository.findByUserId(userId);
        return studentOpt.<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student profile not found"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateStudentProfile(@PathVariable String id, @RequestBody Student studentDetails) {
        return studentRepository.findById(id).map(student -> {
            student.setName(studentDetails.getName());
            student.setRollNo(studentDetails.getRollNo());
            student.setBranch(studentDetails.getBranch());
            student.setCgpa(studentDetails.getCgpa());
            student.setBacklogs(studentDetails.getBacklogs());
            student.setSkills(studentDetails.getSkills());
            student.setBio(studentDetails.getBio());
            
            Student updated = studentRepository.save(student);
            return ResponseEntity.ok(updated);
        }).orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student profile not found"));
    }

    @GetMapping("/{id}/jobs-eligibility")
    public ResponseEntity<?> getJobsWithEligibility(@PathVariable String id) {
        Optional<Student> studentOpt = studentRepository.findById(id);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found");
        }
        Student student = studentOpt.get();
        List<JobPosting> allJobs = jobPostingRepository.findAll();
        List<Application> studentApps = applicationRepository.findByStudentId(id);
        
        List<Map<String, Object>> result = new ArrayList<>();
        
        for (JobPosting job : allJobs) {
            Map<String, Object> jobMap = new HashMap<>();
            jobMap.put("job", job);
            
            // Check if already applied
            boolean applied = studentApps.stream().anyMatch(app -> app.getJobPosting().getId().equals(job.getId()));
            jobMap.put("applied", applied);

            if (applied) {
                jobMap.put("eligibility", "Applied");
                jobMap.put("reason", "");
            } else {
                // Auto check eligibility constraints
                boolean meetsCgpa = student.getCgpa() >= job.getMinCgpa();
                boolean meetsBacklogs = student.getBacklogs() <= job.getMaxBacklogs();
                
                // Parse branches
                boolean meetsBranch = false;
                if (job.getEligibleBranches() != null) {
                    String[] branches = job.getEligibleBranches().split(",");
                    for (String b : branches) {
                        if (b.trim().equalsIgnoreCase(student.getBranch().trim())) {
                            meetsBranch = true;
                            break;
                        }
                    }
                } else {
                    meetsBranch = true; // No branches restriction
                }

                if (!meetsBranch) {
                    jobMap.put("eligibility", "Ineligible");
                    jobMap.put("reason", "Branch mismatch (" + student.getBranch() + " not eligible)");
                } else if (!meetsCgpa) {
                    jobMap.put("eligibility", "Ineligible");
                    jobMap.put("reason", "CGPA is below requirement (" + job.getMinCgpa() + ")");
                } else if (!meetsBacklogs) {
                    jobMap.put("eligibility", "Ineligible");
                    jobMap.put("reason", "Active backlogs exceed limit (" + job.getMaxBacklogs() + ")");
                } else {
                    jobMap.put("eligibility", "Eligible");
                    jobMap.put("reason", "");
                }
            }
            result.add(jobMap);
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/apply")
    public ResponseEntity<?> applyForJob(@RequestBody Map<String, String> payload) {
        String studentId = payload.get("studentId");
        String jobId = payload.get("jobId");

        if (studentId == null || jobId == null) {
            return ResponseEntity.badRequest().body("Student ID and Job ID are required");
        }

        Optional<Student> studentOpt = studentRepository.findById(studentId);
        Optional<JobPosting> jobOpt = jobPostingRepository.findById(jobId);

        if (studentOpt.isEmpty() || jobOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student or Job posting not found");
        }

        // Check if application already exists
        Optional<Application> existing = applicationRepository.findByStudentIdAndJobPostingId(studentId, jobId);
        if (existing.isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Application already submitted");
        }

        Application application = new Application();
        application.setId("app_" + UUID.randomUUID().toString().substring(0, 8));
        application.setStudent(studentOpt.get());
        application.setJobPosting(jobOpt.get());
        application.setStatus("Applied");
        application.setAppliedDate(LocalDate.now());

        Application saved = applicationRepository.save(application);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/{id}/applications")
    public ResponseEntity<?> getApplications(@PathVariable String id) {
        List<Application> apps = applicationRepository.findByStudentId(id);
        return ResponseEntity.ok(apps);
    }
}
