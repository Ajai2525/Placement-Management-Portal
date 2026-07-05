-- ==========================================================================
-- PLACEMENT MANAGEMENT PORTAL - DATABASE SCHEMA (MySQL)
-- ==========================================================================

CREATE DATABASE IF NOT EXISTS placement_portal;
USE placement_portal;

-- 1. Users Table (Core Auth Credentials & Roles)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- In production, this would be a bcrypt hash
    role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'officer', 'recruiter')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Companies Table
CREATE TABLE IF NOT EXISTS companies (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    industry VARCHAR(100),
    website VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Students Table (Academic Profile Information)
CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    roll_no VARCHAR(50) UNIQUE NOT NULL,
    branch VARCHAR(50) NOT NULL,
    cgpa DECIMAL(4, 2) NOT NULL DEFAULT 0.00,
    backlogs INT NOT NULL DEFAULT 0,
    skills TEXT,
    bio TEXT,
    status VARCHAR(30) DEFAULT 'Looking for Jobs' CHECK (status IN ('Looking for Jobs', 'Placed')),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Job Postings Table (Recruitment Specifications)
CREATE TABLE IF NOT EXISTS job_postings (
    id VARCHAR(50) PRIMARY KEY,
    company_id VARCHAR(50) NOT NULL,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    salary DECIMAL(10, 2) NOT NULL, -- in LPA
    location VARCHAR(100),
    min_cgpa DECIMAL(4, 2) NOT NULL DEFAULT 0.00,
    max_backlogs INT NOT NULL DEFAULT 0,
    eligible_branches TEXT, -- Comma-separated or JSON list of branches
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- 5. Applications Table (Links Student to Job Postings)
CREATE TABLE IF NOT EXISTS applications (
    id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    job_posting_id VARCHAR(50) NOT NULL,
    status VARCHAR(30) DEFAULT 'Applied' CHECK (status IN ('Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected')),
    applied_date DATE NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (job_posting_id) REFERENCES job_postings(id) ON DELETE CASCADE,
    UNIQUE KEY unique_student_job (student_id, job_posting_id)
);

-- 6. Interviews Table (Schedules and Coordinates)
CREATE TABLE IF NOT EXISTS interviews (
    id VARCHAR(50) PRIMARY KEY,
    application_id VARCHAR(50) NOT NULL,
    scheduled_time DATETIME NOT NULL,
    location_link VARCHAR(255) NOT NULL, -- e.g. Google Meet URL
    notes TEXT,
    status VARCHAR(30) DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Cleared', 'Rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
);

-- ==========================================================================
-- PERFORMANCE INDEXES
-- ==========================================================================
CREATE INDEX idx_student_branch ON students(branch);
CREATE INDEX idx_student_cgpa ON students(cgpa);
CREATE INDEX idx_job_company ON job_postings(company_id);
CREATE INDEX idx_application_status ON applications(status);
CREATE INDEX idx_interview_time ON interviews(scheduled_time);

-- ==========================================================================
-- SEED INITIAL TESTING DATA
-- ==========================================================================

-- Seed Users
INSERT INTO users (id, email, password, role) VALUES 
('usr_1', 'aarav@gmail.com', 'password123', 'student'),
('usr_2', 'priya@gmail.com', 'password123', 'student'),
('usr_3', 'officer@college.edu', 'password123', 'officer'),
('usr_4', 'recruiter@google.com', 'password123', 'recruiter'),
('usr_5', 'recruiter@microsoft.com', 'password123', 'recruiter');

-- Seed Companies
INSERT INTO companies (id, name, industry, website) VALUES 
('comp_1', 'Google', 'Technology', 'https://google.com'),
('comp_2', 'Microsoft', 'Technology', 'https://microsoft.com'),
('comp_3', 'Amazon', 'E-Commerce', 'https://amazon.jobs'),
('comp_4', 'Netflix', 'Entertainment', 'https://netflix.com');

-- Seed Students
INSERT INTO students (id, user_id, name, roll_no, branch, cgpa, backlogs, skills, bio, status) VALUES 
('std_1', 'usr_1', 'Aarav Sharma', 'CS2023001', 'Computer Science', 8.65, 0, 'Java, Spring Boot, MySQL, React', 'Tech enthusiast looking for full stack roles. Winner of college Hackathon 2025.', 'Looking for Jobs'),
('std_2', 'usr_2', 'Priya Patel', 'CS2023023', 'Computer Science', 7.20, 1, 'HTML, CSS, JavaScript, Python', 'Aspiring Web Developer with interest in frontend UX/UI design and animation.', 'Looking for Jobs');

-- Seed Job Postings
INSERT INTO job_postings (id, company_id, title, description, salary, location, min_cgpa, max_backlogs, eligible_branches) VALUES 
('job_1', 'comp_1', 'Software Engineer I', 'Join Google\'s Core Infrastructure engineering team. You will build and scale reliable backends using C++ or Java and integrate with cloud systems.', 35.00, 'Bangalore (On-site)', 8.00, 0, 'Computer Science, Information Technology'),
('job_2', 'comp_2', 'Support Engineer II', 'Help Microsoft clients diagnose architectural problems on Azure. Strong operating system fundamentals and troubleshooting skills are desired.', 14.50, 'Hyderabad (Hybrid)', 7.00, 2, 'Computer Science, Information Technology, Electronics & Comm'),
('job_3', 'comp_3', 'Cloud Operations Specialist', 'Perform DevOps tasks and resource provisioning for AWS business clients. Deep scripting in Python/Shell and Linux fundamentals required.', 19.00, 'Chennai (Remote)', 7.50, 0, 'Computer Science, Information Technology, Electronics & Comm, Mechanical Eng');

-- Seed Application
INSERT INTO applications (id, student_id, job_posting_id, status, applied_date) VALUES 
('app_1', 'std_1', 'job_2', 'Shortlisted', '2026-07-01');

-- Seed Interview
INSERT INTO interviews (id, application_id, scheduled_time, location_link, notes, status) VALUES 
('int_1', 'app_1', '2026-07-06 14:30:00', 'https://meet.google.com/xyz-abc-123', 'First Round: Coding & Algorithms', 'Scheduled');
