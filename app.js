/* ==========================================================================
   PLACEMENT MANAGEMENT PORTAL - CORE APPLICATION SCRIPT (app.js)
   ========================================================================== */

// --- Constants & Seed Data ---
const SEED_DATA = {
    users: [
        // ===== STUDENTS (All use same unified ID: "STUDENT") =====
        { id: "STUDENT", email: "aarav@gmail.com", password: "password123", role: "student" },
        { id: "STUDENT", email: "priya@gmail.com", password: "password123", role: "student" },
        // ===== PLACEMENT OFFICER (Separate ID: "OFFICER") =====
        { id: "OFFICER", email: "officer@college.edu", password: "password123", role: "officer" },
        // ===== RECRUITERS (Separate IDs: "REC_GOOGLE", "REC_MICROSOFT") =====
        { id: "REC_GOOGLE", email: "recruiter@google.com", password: "password123", role: "recruiter", companyId: "comp_1" },
        { id: "REC_MICROSOFT", email: "recruiter@microsoft.com", password: "password123", role: "recruiter", companyId: "comp_2" }
    ],
    students: [
        { id: "std_1", userId: "STUDENT", name: "Aarav Sharma", rollNo: "CS2023001", branch: "Computer Science", cgpa: 8.65, backlogs: 0, skills: "Java, Spring Boot, MySQL, React", bio: "Tech enthusiast looking for full stack roles. Winner of college Hackathon 2025.", status: "Looking for Jobs" },
        { id: "std_2", userId: "STUDENT", name: "Priya Patel", rollNo: "CS2023023", branch: "Computer Science", cgpa: 7.20, backlogs: 1, skills: "HTML, CSS, JavaScript, Python", bio: "Aspiring Web Developer with interest in frontend UX/UI design and animation.", status: "Looking for Jobs" }
    ],
    companies: [
        { id: "comp_1", name: "Google", industry: "Technology", website: "https://google.com" },
        { id: "comp_2", name: "Microsoft", industry: "Technology", website: "https://microsoft.com" },
        { id: "comp_3", name: "Amazon", industry: "E-Commerce", website: "https://amazon.jobs" },
        { id: "comp_4", name: "Netflix", industry: "Entertainment", website: "https://netflix.com" }
    ],
    jobs: [
        { 
            id: "job_1", 
            companyId: "comp_1", 
            title: "Software Engineer I", 
            salary: 35.0, 
            location: "Bangalore (On-site)", 
            minCgpa: 8.0, 
            maxBacklogs: 0, 
            branches: ["Computer Science", "Information Technology"], 
            desc: "Join Google's Core Infrastructure engineering team. You will build and scale reliable backends using C++ or Java and integrate with cloud systems."
        },
        { 
            id: "job_2", 
            companyId: "comp_2", 
            title: "Support Engineer II", 
            salary: 14.5, 
            location: "Hyderabad (Hybrid)", 
            minCgpa: 7.0, 
            maxBacklogs: 2, 
            branches: ["Computer Science", "Information Technology", "Electronics & Comm"], 
            desc: "Help Microsoft clients diagnose architectural problems on Azure. Strong operating system fundamentals and troubleshooting skills are desired."
        },
        { 
            id: "job_3", 
            companyId: "comp_3", 
            title: "Cloud Operations Specialist", 
            salary: 19.0, 
            location: "Chennai (Remote)", 
            minCgpa: 7.5, 
            maxBacklogs: 0, 
            branches: ["Computer Science", "Information Technology", "Electronics & Comm", "Mechanical Eng"], 
            desc: "Perform DevOps tasks and resource provisioning for AWS business clients. Deep scripting in Python/Shell and Linux fundamentals required."
        }
    ],
    applications: [
        { id: "app_1", studentId: "std_1", jobId: "job_2", status: "Shortlisted", appliedDate: "2026-07-01" }
    ],
    interviews: [
        { id: "int_1", applicationId: "app_1", date: "2026-07-06", time: "14:30", link: "https://meet.google.com/xyz-abc-123", status: "Scheduled", notes: "First Round: Coding & Algorithms" }
    ]
};

// --- App State Controller ---
class Database {
    static get(key) {
        let val = localStorage.getItem(`hlink_${key}`);
        if (!val) {
            localStorage.setItem(`hlink_${key}`, JSON.stringify(SEED_DATA[key]));
            return SEED_DATA[key];
        }
        return JSON.parse(val);
    }

    static save(key, data) {
        localStorage.setItem(`hlink_${key}`, JSON.stringify(data));
    }

    static reset() {
        Object.keys(SEED_DATA).forEach(key => {
            localStorage.setItem(`hlink_${key}`, JSON.stringify(SEED_DATA[key]));
        });
        showToast("Database seeded and reset!", "refresh-outline");
    }
}

// Global active session state
let currentUser = null;
let currentStudent = null;

// --- Initialize App ---
document.addEventListener("DOMContentLoaded", () => {
    // Check local storage init
    Object.keys(SEED_DATA).forEach(key => Database.get(key));

    // ========== ROLE SELECTION PAGE HANDLERS ==========
    document.getElementById("select-student-role").addEventListener("click", () => {
        showPage("page-student-login");
    });

    document.getElementById("select-officer-role").addEventListener("click", () => {
        showPage("page-officer-login");
    });

    document.getElementById("select-recruiter-role").addEventListener("click", () => {
        showPage("page-recruiter-login");
    });

    // ========== DOCUMENTATION PAGE HANDLERS ==========
    document.getElementById("view-documentation").addEventListener("click", () => {
        showPage("page-documentation");
    });

    document.getElementById("back-from-doc").addEventListener("click", () => {
        showPage("page-role-select");
    });

    // ========== BACK BUTTON HANDLERS ==========
    document.getElementById("back-from-student-login").addEventListener("click", () => showPage("page-role-select"));
    document.getElementById("back-from-student-register").addEventListener("click", () => showPage("page-role-select"));
    document.getElementById("back-from-officer-login").addEventListener("click", () => showPage("page-role-select"));
    document.getElementById("back-from-recruiter-login").addEventListener("click", () => showPage("page-role-select"));

    // ========== STUDENT LOGIN/REGISTER LINKS ==========
    document.getElementById("go-to-student-register").addEventListener("click", () => showPage("page-student-register"));
    document.getElementById("go-to-student-login").addEventListener("click", () => showPage("page-student-login"));

    // ========== STUDENT LOGIN FORM ==========
    document.getElementById("student-login-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const rollNo = document.getElementById("student-rollno").value.trim().toUpperCase();
        const password = document.getElementById("student-password").value;
        const students = Database.get("students");
        const users = Database.get("users");
        
        const student = students.find(s => s.rollNo === rollNo);
        if (student) {
            const user = users.find(u => u.id === student.userId && u.password === password && u.role === "student");
            if (user) {
                login(user);
                return;
            }
        }
        showToast("Invalid roll number or password!", "alert-circle-outline", true);
    });

    // Student Login Demo Buttons
    document.querySelectorAll("#page-student-login .demo-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.getElementById("student-rollno").value = btn.getAttribute("data-rollno");
            document.getElementById("student-password").value = btn.getAttribute("data-pass");
            document.getElementById("student-login-form").dispatchEvent(new Event("submit"));
        });
    });

    // ========== STUDENT REGISTER FORM ==========
    document.getElementById("student-register-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("register-name").value.trim();
        const rollNo = document.getElementById("register-rollno").value.trim().toUpperCase();
        const email = document.getElementById("register-email").value.trim().toLowerCase();
        const password = document.getElementById("register-password").value;

        const students = Database.get("students");
        const users = Database.get("users");

        // Check if roll number already exists
        if (students.find(s => s.rollNo === rollNo)) {
            showToast("This roll number is already registered!", "warning-outline", true);
            return;
        }

        // Create new user and student
        const newUserId = "STUDENT_" + Date.now().toString().slice(-6);
        const newStudentId = "std_" + (students.length + 1) + "_" + Date.now().toString().slice(-4);

        users.push({
            id: newUserId,
            email: email,
            password: password,
            role: "student"
        });

        students.push({
            id: newStudentId,
            userId: newUserId,
            name: name,
            rollNo: rollNo,
            branch: "Computer Science",
            cgpa: 0,
            backlogs: 0,
            skills: "",
            bio: "",
            status: "Looking for Jobs"
        });

        Database.save("users", users);
        Database.save("students", students);

        showToast("Account created successfully! Please login.", "checkmark-circle-outline");
        document.getElementById("student-register-form").reset();
        showPage("page-student-login");
    });

    // ========== PLACEMENT OFFICER LOGIN ==========
    document.getElementById("officer-login-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("officer-email").value.trim().toLowerCase();
        const password = document.getElementById("officer-password").value;
        const users = Database.get("users");

        const user = users.find(u => u.email === email && u.password === password && u.role === "officer");
        if (user) {
            login(user);
        } else {
            showToast("Invalid email or password!", "alert-circle-outline", true);
        }
    });

    document.querySelectorAll("#page-officer-login .demo-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.getElementById("officer-email").value = btn.getAttribute("data-email");
            document.getElementById("officer-password").value = btn.getAttribute("data-pass");
            document.getElementById("officer-login-form").dispatchEvent(new Event("submit"));
        });
    });

    // ========== RECRUITER LOGIN ==========
    document.getElementById("recruiter-login-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("recruiter-email").value.trim().toLowerCase();
        const password = document.getElementById("recruiter-password").value;
        const users = Database.get("users");

        const user = users.find(u => u.email === email && u.password === password && u.role === "recruiter");
        if (user) {
            login(user);
        } else {
            showToast("Invalid email or password!", "alert-circle-outline", true);
        }
    });

    document.querySelectorAll("#page-recruiter-login .demo-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.getElementById("recruiter-email").value = btn.getAttribute("data-email");
            document.getElementById("recruiter-password").value = btn.getAttribute("data-pass");
            document.getElementById("recruiter-login-form").dispatchEvent(new Event("submit"));
        });
    });

    // Theme Switcher Logic
    const themeBtn = document.getElementById("theme-toggle");
    themeBtn.addEventListener("click", () => {
        const doc = document.documentElement;
        const currentTheme = doc.getAttribute("data-theme");
        const nextTheme = currentTheme === "dark" ? "light" : "dark";
        doc.setAttribute("data-theme", nextTheme);
        
        const icon = document.getElementById("theme-toggle-icon");
        icon.setAttribute("name", nextTheme === "dark" ? "sunny-outline" : "moon-outline");
        
        // Re-draw charts in case theme changes font/grid colors
        if (currentUser && currentUser.role === "officer") {
            drawCharts();
        }
    });

    // Log Out click handler
    document.getElementById("logout-btn").addEventListener("click", logout);

    // Sidebar navigation handler
    document.querySelectorAll(".sidebar-link").forEach(link => {
        link.addEventListener("click", (e) => {
            const sidebar = link.closest(".sidebar");
            sidebar.querySelectorAll(".sidebar-link").forEach(l => l.classList.remove("active"));
            link.classList.add("active");

            const targetPageId = link.getAttribute("data-target");
            const dashboardMain = link.closest(".dashboard-layout").querySelector(".dashboard-main");
            
            dashboardMain.querySelectorAll(".dashboard-subpage").forEach(page => {
                page.classList.add("hidden");
            });
            document.getElementById(targetPageId).classList.remove("hidden");
        });
    });

    // Submit handler: Student Profile Form
    document.getElementById("student-profile-form").addEventListener("submit", (e) => {
        e.preventDefault();
        if (!currentStudent) return;

        const students = Database.get("students");
        const index = students.findIndex(s => s.id === currentStudent.id);

        if (index !== -1) {
            students[index].name = document.getElementById("std-name").value;
            students[index].rollNo = document.getElementById("std-roll").value;
            students[index].branch = document.getElementById("std-branch").value;
            students[index].cgpa = parseFloat(document.getElementById("std-cgpa").value);
            students[index].backlogs = parseInt(document.getElementById("std-backlogs").value);
            students[index].skills = document.getElementById("std-skills").value;
            students[index].bio = document.getElementById("std-resume").value;

            Database.save("students", students);
            currentStudent = students[index];
            
            // Re-render
            updateProfileStateUI();
            showToast("Academic Profile Updated successfully!", "cloud-done-outline");
        }
    });

    // Submit handler: Placement Officer Create Job Posting
    document.getElementById("officer-job-form").addEventListener("submit", (e) => {
        e.preventDefault();
        
        const jobs = Database.get("jobs");
        const selectedBranches = Array.from(document.querySelectorAll('input[name="job-branches"]:checked')).map(cb => cb.value);
        
        if (selectedBranches.length === 0) {
            showToast("Select at least one eligible branch!", "warning-outline", true);
            return;
        }

        const newJob = {
            id: "job_" + (jobs.length + 1) + "_" + Date.now().toString().slice(-4),
            companyId: document.getElementById("job-company").value,
            title: document.getElementById("job-title").value.trim(),
            salary: parseFloat(document.getElementById("job-salary").value),
            location: document.getElementById("job-location").value.trim(),
            minCgpa: parseFloat(document.getElementById("job-min-cgpa").value),
            maxBacklogs: parseInt(document.getElementById("job-max-backlogs").value),
            branches: selectedBranches,
            desc: document.getElementById("job-desc").value.trim()
        };

        jobs.push(newJob);
        Database.save("jobs", jobs);

        document.getElementById("officer-job-form").reset();
        showToast("New Job Opportunity posted successfully!", "briefcase-outline");
        
        // Refresh tables/views
        renderOfficerOverviewStats();
    });

    // Submit handler: Schedule Interview Slot
    document.getElementById("officer-schedule-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const candidateAppId = document.getElementById("sched-candidate").value;
        const date = document.getElementById("sched-date").value;
        const time = document.getElementById("sched-time").value;
        const link = document.getElementById("sched-link").value.trim();

        if (!candidateAppId) return;

        const interviews = Database.get("interviews");
        const applications = Database.get("applications");

        // Update application state
        const appIndex = applications.findIndex(a => a.id === candidateAppId);
        if (appIndex !== -1) {
            applications[appIndex].status = "Interview Scheduled";
            Database.save("applications", applications);
        }

        // Add Interview Entry
        const newInt = {
            id: "int_" + (interviews.length + 1) + "_" + Date.now().toString().slice(-4),
            applicationId: candidateAppId,
            date: date,
            time: time,
            link: link,
            status: "Scheduled",
            notes: "Technical Interview round"
        };
        interviews.push(newInt);
        Database.save("interviews", interviews);

        document.getElementById("officer-schedule-form").reset();
        showToast("Interview Slot Scheduled successfully!", "calendar-outline");

        // Reload views
        renderOfficerInterviewsSection();
    });

    // Recruiter Job Screening Filter Toggle
    document.getElementById("recruiter-job-filter").addEventListener("change", (e) => {
        renderRecruiterApplicants(e.target.value);
    });
});

// --- Auth Controls ---
function login(user) {
    currentUser = user;
    
    // Hide all auth pages
    showPage("page-landing");
    document.getElementById("main-nav").classList.remove("hidden");
    
    // Setup Top Navigation
    document.getElementById("current-role-label").textContent = capitalize(user.role);
    document.getElementById("nav-user-avatar").textContent = user.email.slice(0, 1).toUpperCase();
    
    // Load Role Dashboard
    if (user.role === "student") {
        currentStudent = Database.get("students").find(s => s.userId === user.id);
        
        document.getElementById("nav-user-name").textContent = currentStudent ? currentStudent.name : "Student Candidate";
        document.getElementById("nav-user-subtext").textContent = currentStudent ? currentStudent.branch : "CS Department";
        
        document.getElementById("page-student").classList.remove("hidden");
        
        // Render panels
        updateProfileStateUI();
        renderStudentJobs();
        renderStudentApplications();
        
        // Reset subpage selection to default (Profile)
        document.querySelector('#page-student .sidebar-link[data-target="student-profile"]').click();
        
    } else if (user.role === "officer") {
        document.getElementById("nav-user-name").textContent = "Dr. Ramesh Kumar";
        document.getElementById("nav-user-subtext").textContent = "Placement Officer";
        
        document.getElementById("page-officer").classList.remove("hidden");
        
        // Render dashboards
        renderOfficerOverviewStats();
        renderOfficerStudentsList();
        renderOfficerJobPostingForm();
        renderOfficerInterviewsSection();
        
        document.querySelector('#page-officer .sidebar-link[data-target="officer-overview"]').click();
        
    } else if (user.role === "recruiter") {
        const company = Database.get("companies").find(c => c.id === user.companyId);
        
        document.getElementById("nav-user-name").textContent = capitalize(user.email.split("@")[0]);
        document.getElementById("nav-user-subtext").textContent = company ? company.name : "HR Recruiter";
        document.getElementById("recruiter-company-name").textContent = company ? company.name : "Recruiter";
        
        document.getElementById("page-recruiter").classList.remove("hidden");
        
        // Setup jobs dropdown list for recruiter and render applicants
        setupRecruiterScreening();
        renderRecruiterResults();
        
        document.querySelector('#page-recruiter .sidebar-link[data-target="recruiter-screening"]').click();
    }
    
    showToast(`Logged in successfully as ${capitalize(user.role)}`, "lock-open-outline");
}

// Helper function to show a specific page and hide others
function showPage(pageId) {
    const allPages = document.querySelectorAll("section.page-container");
    allPages.forEach(page => page.classList.add("hidden"));
    document.getElementById(pageId).classList.remove("hidden");
}

function logout() {
    currentUser = null;
    currentStudent = null;
    
    // Hide nav bar and dashboard panels
    document.getElementById("main-nav").classList.add("hidden");
    document.getElementById("page-student").classList.add("hidden");
    document.getElementById("page-officer").classList.add("hidden");
    document.getElementById("page-recruiter").classList.add("hidden");
    
    // Reset all forms
    document.getElementById("student-login-form").reset();
    document.getElementById("student-register-form").reset();
    document.getElementById("officer-login-form").reset();
    document.getElementById("recruiter-login-form").reset();
    
    // Show Role Selection Page
    showPage("page-role-select");
    showToast("Signed out successfully!", "log-out-outline");
}

// --- STUDENT FLOW RENDERS & ACTIONS ---
function updateProfileStateUI() {
    if (!currentStudent) return;
    
    // Populate form fields
    document.getElementById("std-name").value = currentStudent.name;
    document.getElementById("std-roll").value = currentStudent.rollNo;
    document.getElementById("std-branch").value = currentStudent.branch;
    document.getElementById("std-cgpa").value = currentStudent.cgpa.toFixed(2);
    document.getElementById("std-backlogs").value = currentStudent.backlogs;
    document.getElementById("std-skills").value = currentStudent.skills;
    document.getElementById("std-resume").value = currentStudent.bio || "";
    
    // Update badge status based on Selection Status
    const apps = Database.get("applications");
    const mySelectedApp = apps.find(a => a.studentId === currentStudent.id && a.status === "Selected");
    const myActiveApps = apps.filter(a => a.studentId === currentStudent.id);
    
    const badge = document.getElementById("student-status-badge");
    const dot = badge.querySelector(".status-dot");
    const text = badge.querySelector(".status-text");
    
    dot.className = "status-dot";
    
    if (mySelectedApp) {
        dot.classList.add("green");
        text.textContent = "Selected / Placed";
        currentStudent.status = "Placed";
    } else if (myActiveApps.length > 0) {
        dot.classList.add("blue");
        text.textContent = "Applied / Interviewing";
        currentStudent.status = "Looking for Jobs";
    } else {
        dot.classList.add("orange");
        text.textContent = "Looking for Jobs";
        currentStudent.status = "Looking for Jobs";
    }
    
    // Save state back to DB for directory listing sync
    const students = Database.get("students");
    const idx = students.findIndex(s => s.id === currentStudent.id);
    if (idx !== -1) {
        students[idx].status = currentStudent.status;
        Database.save("students", students);
    }
}

function renderStudentJobs() {
    const jobListContainer = document.getElementById("student-job-list");
    jobListContainer.innerHTML = "";
    
    const jobs = Database.get("jobs");
    const companies = Database.get("companies");
    const apps = Database.get("applications");
    
    if (jobs.length === 0) {
        jobListContainer.innerHTML = `<div class="glass card-padding empty-state"><p>No recruitment opportunities posted currently.</p></div>`;
        return;
    }

    jobs.forEach(job => {
        const company = companies.find(c => c.id === job.companyId);
        const myApp = apps.find(a => a.studentId === currentStudent.id && a.jobId === job.id);
        
        // Evaluate eligibility status
        const meetsCgpa = currentStudent.cgpa >= job.minCgpa;
        const meetsBacklogs = currentStudent.backlogs <= job.maxBacklogs;
        const meetsBranch = job.branches.includes(currentStudent.branch);
        const isEligible = meetsCgpa && meetsBacklogs && meetsBranch;
        
        let eligibilityBadgeHtml = "";
        let actionBtnHtml = "";
        
        if (myApp) {
            eligibilityBadgeHtml = `<span class="eligibility-tag applied">Applied</span>`;
            actionBtnHtml = `<button class="job-action-btn disabled" disabled><ion-icon name="checkmark-done-circle-outline"></ion-icon>Applied</button>`;
        } else if (isEligible) {
            eligibilityBadgeHtml = `<span class="eligibility-tag eligible">Eligible</span>`;
            actionBtnHtml = `<button class="job-action-btn apply" onclick="applyForJob('${job.id}')"><ion-icon name="rocket-outline"></ion-icon>Apply Now</button>`;
        } else {
            let reason = "";
            if (!meetsBranch) reason = "Branch mismatch";
            else if (!meetsCgpa) reason = `CGPA < ${job.minCgpa}`;
            else if (!meetsBacklogs) reason = `Backlogs > ${job.maxBacklogs}`;
            
            eligibilityBadgeHtml = `<span class="eligibility-tag ineligible">Ineligible</span>`;
            actionBtnHtml = `<button class="job-action-btn disabled" disabled><ion-icon name="ban-outline"></ion-icon>${reason}</button>`;
        }
        
        const card = document.createElement("div");
        card.className = "job-card glass";
        card.innerHTML = `
            <div class="job-card-header">
                <div class="job-company-info">
                    <span class="company-tag">${company ? company.name : "Company"}</span>
                    <h3>${job.title}</h3>
                </div>
                ${eligibilityBadgeHtml}
            </div>
            
            <div class="job-details-row">
                <div class="job-detail">
                    <ion-icon name="cash-outline"></ion-icon>
                    <span>Package: <strong>${job.salary} LPA</strong></span>
                </div>
                <div class="job-detail">
                    <ion-icon name="location-outline"></ion-icon>
                    <span><strong>${job.location}</strong></span>
                </div>
            </div>
            
            <p class="job-desc-preview">${job.desc}</p>
            
            <div class="job-card-footer">
                <div class="job-crit-list">
                    <strong>Criteria:</strong> Min CGPA ${job.minCgpa} | Max Backlogs ${job.maxBacklogs} <br>
                    <strong>Branches:</strong> ${job.branches.map(b => getBranchAbbr(b)).join(", ")}
                </div>
                ${actionBtnHtml}
            </div>
        `;
        jobListContainer.appendChild(card);
    });
}

window.applyForJob = function(jobId) {
    if (!currentStudent) return;
    
    const apps = Database.get("applications");
    
    // Check if already applied (double check)
    const exists = apps.some(a => a.studentId === currentStudent.id && a.jobId === jobId);
    if (exists) return;
    
    const newApp = {
        id: "app_" + (apps.length + 1) + "_" + Date.now().toString().slice(-4),
        studentId: currentStudent.id,
        jobId: jobId,
        status: "Applied",
        appliedDate: new Date().toISOString().split("T")[0]
    };
    
    apps.push(newApp);
    Database.save("applications", apps);
    
    showToast("Application submitted successfully!", "paper-plane-outline");
    
    // Rerender state
    updateProfileStateUI();
    renderStudentJobs();
    renderStudentApplications();
};

function renderStudentApplications() {
    const listPanel = document.getElementById("student-tracker-list");
    listPanel.innerHTML = "";
    
    const apps = Database.get("applications").filter(a => a.studentId === currentStudent.id);
    const jobs = Database.get("jobs");
    const companies = Database.get("companies");
    
    if (apps.length === 0) {
        listPanel.innerHTML = `<p class="empty-state-text">You have not applied for any jobs yet.</p>`;
        // Reset detail panel
        document.getElementById("tracker-details-panel").innerHTML = `
            <div class="empty-detail-state">
                <ion-icon name="trail-sign-outline"></ion-icon>
                <p>Select an application to view the full recruitment timeline</p>
            </div>`;
        return;
    }
    
    apps.forEach(app => {
        const job = jobs.find(j => j.id === app.jobId);
        const company = job ? companies.find(c => c.id === job.companyId) : null;
        
        const item = document.createElement("div");
        item.className = "tracker-item";
        item.innerHTML = `
            <div class="tracker-item-info">
                <span class="tracker-item-title">${job ? job.title : "Job Role"}</span>
                <span class="tracker-item-company">${company ? company.name : "Company"}</span>
            </div>
            <span class="eligibility-tag ${getAppStatusClass(app.status)}">${app.status}</span>
        `;
        
        item.addEventListener("click", () => {
            // Remove active classes
            document.querySelectorAll(".tracker-item").forEach(i => i.classList.remove("active"));
            item.classList.add("active");
            
            showApplicationTimelineDetail(app, job, company);
        });
        
        listPanel.appendChild(item);
    });
}

function showApplicationTimelineDetail(app, job, company) {
    const detailPanel = document.getElementById("tracker-details-panel");
    const interviews = Database.get("interviews");
    
    const jobInterview = interviews.find(i => i.applicationId === app.id);
    
    // States: Applied -> Shortlisted -> Interview Scheduled -> Result
    const statusOrder = ["Applied", "Shortlisted", "Interview Scheduled", "Result"];
    const currentStatus = app.status;
    
    let appliedCompleted = true;
    let shortlistedCompleted = ["Shortlisted", "Interview Scheduled", "Selected", "Rejected"].includes(currentStatus);
    let interviewCompleted = ["Interview Scheduled", "Selected", "Rejected"].includes(currentStatus);
    let resultCompleted = ["Selected", "Rejected"].includes(currentStatus);
    let isRejected = currentStatus === "Rejected";

    // Stepper HTML
    detailPanel.innerHTML = `
        <div class="detail-header">
            <div>
                <h3>${job.title}</h3>
                <p>${company.name} | applied on ${app.appliedDate}</p>
            </div>
            <span class="eligibility-tag ${getAppStatusClass(currentStatus)}">${currentStatus}</span>
        </div>
        
        <div class="timeline-stepper">
            <!-- Step 1 -->
            <div class="timeline-step completed">
                <div class="step-node"><ion-icon name="checkmark-outline"></ion-icon></div>
                <div class="step-title">Application Submitted</div>
                <div class="step-desc">Your profile is forwarded to the recruiter.</div>
            </div>
            
            <!-- Step 2 -->
            <div class="timeline-step ${shortlistedCompleted ? (isRejected && currentStatus === 'Shortlisted' ? 'rejected-step' : 'completed') : (currentStatus === 'Applied' ? 'current' : '')}">
                <div class="step-node"><ion-icon name="funnel-outline"></ion-icon></div>
                <div class="step-title">Resume Screening & Shortlisting</div>
                <div class="step-desc">Recruiter evaluates academic credentials and skills criteria.</div>
            </div>
            
            <!-- Step 3 -->
            <div class="timeline-step ${interviewCompleted ? 'completed' : (currentStatus === 'Shortlisted' ? 'current' : '')}">
                <div class="step-node"><ion-icon name="calendar-outline"></ion-icon></div>
                <div class="step-title">Interview Phase</div>
                <div class="step-desc">Candidate attends live coding and technical discussions.</div>
                ${jobInterview ? `
                    <div class="step-meta">
                        📅 <strong>Date:</strong> ${jobInterview.date} | ⏰ <strong>Time:</strong> ${jobInterview.time} <br>
                        🔗 <strong>Meet Link:</strong> <a href="${jobInterview.link}" target="_blank" class="meet-link">Join Interview<ion-icon name="open-outline"></ion-icon></a>
                    </div>
                ` : ''}
            </div>
            
            <!-- Step 4 -->
            <div class="timeline-step ${resultCompleted ? (isRejected ? 'rejected-step' : 'completed') : (currentStatus === 'Interview Scheduled' ? 'current' : '')}">
                <div class="step-node ${isRejected ? 'rejected' : ''}">
                    <ion-icon name="${isRejected ? 'close-outline' : 'trophy-outline'}"></ion-icon>
                </div>
                <div class="step-title">${isRejected ? 'Rejected' : (currentStatus === 'Selected' ? 'Offer Extended!' : 'Selection Result')}</div>
                <div class="step-desc">
                    ${currentStatus === 'Selected' 
                        ? 'Congratulations! You have cleared all interview cycles.' 
                        : (isRejected ? 'Thank you for your interest. Better luck next time!' : 'Pending final round decision.')}
                </div>
            </div>
        </div>
    `;
}

// --- PLACEMENT OFFICER RENDERS & ACTIONS ---
function renderOfficerOverviewStats() {
    const students = Database.get("students");
    const jobs = Database.get("jobs");
    const apps = Database.get("applications");
    
    const totalStudents = students.length;
    const placedStudents = students.filter(s => s.status === "Placed").length;
    const totalJobs = jobs.length;
    
    const placementRatio = totalStudents > 0 ? Math.round((placedStudents / totalStudents) * 100) : 0;
    
    document.getElementById("stat-total-students").textContent = totalStudents;
    document.getElementById("stat-placed-students").textContent = placedStudents;
    document.getElementById("stat-total-jobs").textContent = totalJobs;
    document.getElementById("stat-placement-ratio").textContent = `${placementRatio}%`;
    
    // Draw canvas graphs
    drawCharts();
}

function renderOfficerStudentsList() {
    const tableBody = document.getElementById("officer-students-table-body");
    tableBody.innerHTML = "";
    
    const students = Database.get("students");
    
    if (students.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No students registered.</td></tr>`;
        return;
    }
    
    // Bind search and filter events dynamically once
    const searchVal = document.getElementById("officer-student-search").value.toLowerCase().trim();
    const branchFilter = document.getElementById("officer-student-branch-filter").value;
    const statusFilter = document.getElementById("officer-student-status-filter").value;
    
    // Listeners for dynamic updates
    if (!tableBody.hasAttribute("data-bound")) {
        tableBody.setAttribute("data-bound", "true");
        document.getElementById("officer-student-search").addEventListener("input", renderOfficerStudentsList);
        document.getElementById("officer-student-branch-filter").addEventListener("change", renderOfficerStudentsList);
        document.getElementById("officer-student-status-filter").addEventListener("change", renderOfficerStudentsList);
    }
    
    const filteredStudents = students.filter(s => {
        const matchesSearch = s.name.toLowerCase().includes(searchVal) || 
                              s.rollNo.toLowerCase().includes(searchVal) || 
                              s.skills.toLowerCase().includes(searchVal);
                              
        const matchesBranch = branchFilter === "All" || s.branch === branchFilter;
        const matchesStatus = statusFilter === "All" || s.status === statusFilter;
        
        return matchesSearch && matchesBranch && matchesStatus;
    });

    if (filteredStudents.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);">No candidates matching the criteria.</td></tr>`;
        return;
    }

    filteredStudents.forEach(std => {
        const skillsArr = std.skills.split(",").map(sk => sk.trim());
        const skillBadgesHtml = skillsArr.map(sk => `<span class="table-skill-tag">${sk}</span>`).join("");
        
        let statusBadgeClass = "status-dot orange";
        if (std.status === "Placed") statusBadgeClass = "status-dot green";
        
        const row = document.createElement("tr");
        row.innerHTML = `
            <td><strong>${std.rollNo}</strong></td>
            <td>${std.name}</td>
            <td>${std.branch}</td>
            <td>${std.cgpa.toFixed(2)}</td>
            <td>${std.backlogs}</td>
            <td><div class="table-skills-badges">${skillBadgesHtml}</div></td>
            <td>
                <span style="display:flex;align-items:center;gap:0.4rem;">
                    <span class="${statusBadgeClass}"></span> ${std.status}
                </span>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function renderOfficerJobPostingForm() {
    const compSelect = document.getElementById("job-company");
    compSelect.innerHTML = "";
    
    const companies = Database.get("companies");
    companies.forEach(c => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = c.name;
        compSelect.appendChild(opt);
    });
}

function renderOfficerInterviewsSection() {
    const candidateSelect = document.getElementById("sched-candidate");
    candidateSelect.innerHTML = `<option value="">-- Select Candidate --</option>`;
    
    const apps = Database.get("applications").filter(a => a.status === "Shortlisted");
    const students = Database.get("students");
    const jobs = Database.get("jobs");
    const companies = Database.get("companies");

    apps.forEach(app => {
        const student = students.find(s => s.id === app.studentId);
        const job = jobs.find(j => j.id === app.jobId);
        const company = job ? companies.find(c => c.id === job.companyId) : null;
        
        if (student && job && company) {
            const opt = document.createElement("option");
            opt.value = app.id;
            opt.textContent = `${student.name} (${student.rollNo}) - ${company.name} [${job.title}]`;
            candidateSelect.appendChild(opt);
        }
    });

    // Populate scheduled interviews table
    const tableBody = document.getElementById("scheduled-interviews-body");
    tableBody.innerHTML = "";

    const interviews = Database.get("interviews");
    const allApps = Database.get("applications");

    if (interviews.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--text-muted)">No interviews scheduled yet.</td></tr>`;
        return;
    }

    interviews.forEach(int => {
        const app = allApps.find(a => a.id === int.applicationId);
        if (!app) return;
        
        const student = students.find(s => s.id === app.studentId);
        const job = jobs.find(j => j.id === app.jobId);
        const company = job ? companies.find(c => c.id === job.companyId) : null;

        const row = document.createElement("tr");
        row.innerHTML = `
            <td><strong>${int.date}</strong> @ ${int.time}</td>
            <td>${student ? student.name : "Candidate"}</td>
            <td>${company ? company.name : "Company"} - ${job ? job.title : "Role"}</td>
            <td><a href="${int.link}" target="_blank" class="meet-link">Join Meet<ion-icon name="open-outline"></ion-icon></a></td>
        `;
        tableBody.appendChild(row);
    });
}

// --- RECRUITER FLOW RENDERS & ACTIONS ---
function setupRecruiterScreening() {
    const jobFilter = document.getElementById("recruiter-job-filter");
    jobFilter.innerHTML = "";
    
    // Load only jobs posted by recruiter's company
    const myCompanyId = currentUser.companyId;
    const myJobs = Database.get("jobs").filter(j => j.companyId === myCompanyId);
    
    if (myJobs.length === 0) {
        jobFilter.innerHTML = `<option value="">No Active Job Openings</option>`;
        document.getElementById("recruiter-applicants-grid").innerHTML = `
            <div class="glass card-padding empty-state" style="grid-column: 1/-1;text-align:center;">
                <p>You have no active job openings posted. Create a posting in the Officer panel to screen candidates.</p>
            </div>`;
        return;
    }

    myJobs.forEach(job => {
        const opt = document.createElement("option");
        opt.value = job.id;
        opt.textContent = `${job.title} (${job.salary} LPA)`;
        jobFilter.appendChild(opt);
    });

    // Auto load first job's applicants
    renderRecruiterApplicants(myJobs[0].id);
}

function renderRecruiterApplicants(jobId) {
    const grid = document.getElementById("recruiter-applicants-grid");
    grid.innerHTML = "";

    if (!jobId) return;

    // Filter applications where jobId matches and status is "Applied"
    const apps = Database.get("applications").filter(a => a.jobId === jobId && a.status === "Applied");
    const students = Database.get("students");

    if (apps.length === 0) {
        grid.innerHTML = `
            <div class="glass card-padding empty-state" style="grid-column: 1/-1;text-align:center;color:var(--text-muted)">
                <p>No new student applications received for this opening yet.</p>
            </div>`;
        return;
    }

    apps.forEach(app => {
        const student = students.find(s => s.id === app.studentId);
        if (!student) return;

        const card = document.createElement("div");
        card.className = "applicant-profile-card glass";
        card.innerHTML = `
            <div class="applicant-header">
                <div class="applicant-summary">
                    <h4>${student.name}</h4>
                    <span class="applicant-branch">${student.branch} | Roll No: ${student.rollNo}</span>
                </div>
                <div class="applicant-avatar">${student.name.slice(0, 1)}</div>
            </div>
            
            <div class="applicant-scores">
                <div class="score-item">
                    <span>CGPA</span>
                    <strong>${student.cgpa.toFixed(2)}</strong>
                </div>
                <div class="score-item">
                    <span>Backlogs</span>
                    <strong>${student.backlogs}</strong>
                </div>
            </div>
            
            <p class="applicant-bio">${student.bio || 'No profile summary description provided.'}</p>
            
            <div style="font-size:0.8rem;margin-bottom:1rem;color:var(--text-secondary);">
                <strong>Skills:</strong> ${student.skills}
            </div>
            
            <div class="recruiter-feedback-box">
                <button class="action-btn accept" onclick="updateApplicationStatus('${app.id}', 'Shortlisted')">
                    <ion-icon name="checkmark-circle-outline"></ion-icon>Shortlist
                </button>
                <button class="action-btn reject" onclick="updateApplicationStatus('${app.id}', 'Rejected')">
                    <ion-icon name="close-circle-outline"></ion-icon>Reject
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

window.updateApplicationStatus = function(appId, newStatus) {
    const apps = Database.get("applications");
    const idx = apps.findIndex(a => a.id === appId);
    
    if (idx !== -1) {
        apps[idx].status = newStatus;
        Database.save("applications", apps);
        
        showToast(`Candidate application was successfully ${newStatus}!`, "checkmark-done-outline");
        
        // Reload panel
        setupRecruiterScreening();
    }
};

function renderRecruiterResults() {
    const tableBody = document.getElementById("recruiter-results-table-body");
    tableBody.innerHTML = "";

    const myCompanyId = currentUser.companyId;
    const myJobs = Database.get("jobs").filter(j => j.companyId === myCompanyId);
    const myJobIds = myJobs.map(j => j.id);

    // Get applications with Scheduled Interviews for this company's jobs
    const apps = Database.get("applications").filter(a => myJobIds.includes(a.jobId) && a.status === "Interview Scheduled");
    const students = Database.get("students");
    const interviews = Database.get("interviews");

    if (apps.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);">No candidates pending selection decisions.</td></tr>`;
        return;
    }

    apps.forEach(app => {
        const student = students.find(s => s.id === app.studentId);
        const job = myJobs.find(j => j.id === app.jobId);
        const interview = interviews.find(i => i.applicationId === app.id);

        const row = document.createElement("tr");
        row.innerHTML = `
            <td><strong>${student ? student.rollNo : 'N/A'}</strong></td>
            <td>${student ? student.name : 'Unknown'}</td>
            <td>${job ? job.title : 'Job Opening'}</td>
            <td>${interview ? `${interview.date} @ ${interview.time}` : 'Scheduled'}</td>
            <td>
                <div style="display:flex;align-items:center;">
                    <input type="text" placeholder="Short feedback note..." class="recruiter-note-input" id="note-${app.id}">
                    <button class="action-mini-btn green" onclick="decidePlacement('${app.id}', 'Selected')">Select</button>
                    <button class="action-mini-btn red" onclick="decidePlacement('${app.id}', 'Rejected')">Reject</button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

window.decidePlacement = function(appId, decision) {
    const apps = Database.get("applications");
    const students = Database.get("students");
    const interviews = Database.get("interviews");
    
    const appIdx = apps.findIndex(a => a.id === appId);
    if (appIdx === -1) return;
    
    apps[appIdx].status = decision;
    Database.save("applications", apps);

    // Update Student Status in directory
    const stdId = apps[appIdx].studentId;
    const stdIdx = students.findIndex(s => s.id === stdId);
    if (stdIdx !== -1) {
        students[stdIdx].status = (decision === "Selected") ? "Placed" : "Looking for Jobs";
        Database.save("students", students);
    }

    // Save notes inside Interview model
    const noteVal = document.getElementById(`note-${appId}`).value.trim();
    const intIdx = interviews.findIndex(i => i.applicationId === appId);
    if (intIdx !== -1) {
        interviews[intIdx].status = (decision === "Selected") ? "Cleared" : "Rejected";
        if (noteVal) {
            interviews[intIdx].notes = noteVal;
        }
        Database.save("interviews", interviews);
    }

    showToast(`Recruitment result submitted: candidate was ${decision}!`, "trophy-outline");
    
    // Refresh panels
    renderRecruiterResults();
};

// --- CHART GENERATORS (CANVAS DRAW) ---
function drawCharts() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const textThemeClr = isDark ? "#94a3b8" : "#475569";
    const gridThemeClr = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";

    const students = Database.get("students");
    const apps = Database.get("applications");

    // 1. BAR CHART: Placed vs Looking For Jobs per Branch
    const branches = ["Computer Science", "Information Technology", "Electronics & Comm", "Mechanical Eng", "Civil Eng"];
    const placedCounts = branches.map(b => students.filter(s => s.branch === b && s.status === "Placed").length);
    const unplacedCounts = branches.map(b => students.filter(s => s.branch === b && s.status === "Looking for Jobs").length);

    const canvasBar = document.getElementById("branch-chart");
    if (canvasBar) {
        const ctx = canvasBar.getContext("2d");
        ctx.clearRect(0, 0, canvasBar.width, canvasBar.height);

        const chartWidth = canvasBar.width - 60;
        const chartHeight = canvasBar.height - 40;
        const startX = 50;
        const startY = 10;

        // Draw grid lines and Y axis scale
        ctx.strokeStyle = gridThemeClr;
        ctx.fillStyle = textThemeClr;
        ctx.font = "10px Outfit";
        ctx.lineWidth = 1;

        const maxVal = Math.max(...placedCounts, ...unplacedCounts, 3);
        const steps = 3;
        for (let i = 0; i <= steps; i++) {
            const val = Math.round((maxVal / steps) * i);
            const y = startY + chartHeight - (chartHeight / steps) * i;
            ctx.beginPath();
            ctx.moveTo(startX, y);
            ctx.lineTo(startX + chartWidth, y);
            ctx.stroke();
            ctx.fillText(val, startX - 18, y + 3);
        }

        // Draw Bars
        const groupWidth = chartWidth / branches.length;
        const barWidth = groupWidth * 0.3;

        branches.forEach((b, idx) => {
            const x = startX + groupWidth * idx + groupWidth * 0.2;
            
            // Placed Bar (Cyan/Green Gradient)
            const placedH = (placedCounts[idx] / maxVal) * chartHeight;
            const placedY = startY + chartHeight - placedH;
            
            const gradPlaced = ctx.createLinearGradient(x, placedY, x, startY + chartHeight);
            gradPlaced.addColorStop(0, "#10b981");
            gradPlaced.addColorStop(1, "#059669");
            ctx.fillStyle = gradPlaced;
            drawRoundedRect(ctx, x, placedY, barWidth, placedH, 4);

            // Unplaced Bar (Purple/Slate Gradient)
            const unplacedH = (unplacedCounts[idx] / maxVal) * chartHeight;
            const unplacedY = startY + chartHeight - unplacedH;

            const gradUnplaced = ctx.createLinearGradient(x + barWidth + 5, unplacedY, x + barWidth + 5, startY + chartHeight);
            gradUnplaced.addColorStop(0, "#8b5cf6");
            gradUnplaced.addColorStop(1, "#7c3aed");
            ctx.fillStyle = gradUnplaced;
            drawRoundedRect(ctx, x + barWidth + 5, unplacedY, barWidth, unplacedH, 4);

            // Labels
            ctx.fillStyle = textThemeClr;
            ctx.fillText(getBranchAbbr(b), x - 2, startY + chartHeight + 18);
        });

        // Legends
        ctx.fillStyle = "#10b981";
        ctx.fillRect(startX + chartWidth - 140, startY - 2, 10, 10);
        ctx.fillStyle = textThemeClr;
        ctx.fillText("Placed", startX + chartWidth - 125, startY + 7);

        ctx.fillStyle = "#8b5cf6";
        ctx.fillRect(startX + chartWidth - 70, startY - 2, 10, 10);
        ctx.fillStyle = textThemeClr;
        ctx.fillText("Looking", startX + chartWidth - 55, startY + 7);
    }

    // 2. PIE CHART: Application Status breakdown
    const statuses = ["Applied", "Shortlisted", "Interview Scheduled", "Selected", "Rejected"];
    const colors = ["#0ea5e9", "#f59e0b", "#8b5cf6", "#10b981", "#f43f5e"];
    const statusCounts = statuses.map(st => apps.filter(a => a.status === st).length);
    const totalApps = statusCounts.reduce((a, b) => a + b, 0);

    const canvasPie = document.getElementById("status-chart");
    if (canvasPie) {
        const ctx = canvasPie.getContext("2d");
        ctx.clearRect(0, 0, canvasPie.width, canvasPie.height);

        if (totalApps === 0) {
            ctx.fillStyle = textThemeClr;
            ctx.font = "14px Outfit";
            ctx.fillText("No application data available yet.", 80, 110);
            return;
        }

        const centerX = 120;
        const centerY = 110;
        const radius = 75;

        let startAngle = -Math.PI / 2;

        statuses.forEach((st, idx) => {
            const count = statusCounts[idx];
            if (count === 0) return;

            const sliceAngle = (count / totalApps) * 2 * Math.PI;

            // Draw pie slice
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = colors[idx];
            ctx.fill();

            startAngle += sliceAngle;
        });

        // Legend details
        statuses.forEach((st, idx) => {
            const ly = 35 + idx * 28;
            ctx.fillStyle = colors[idx];
            ctx.beginPath();
            ctx.arc(245, ly - 4, 5, 0, 2 * Math.PI);
            ctx.fill();

            ctx.fillStyle = textThemeClr;
            ctx.font = "12px Outfit";
            ctx.fillText(`${st} (${statusCounts[idx]})`, 260, ly);
        });
    }
}

// Helpers
function drawRoundedRect(ctx, x, y, width, height, radius) {
    if (height < 2) height = 2; // Keep thin bar visible
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height);
    ctx.lineTo(x, y + height);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();
}

function getBranchAbbr(branch) {
    if (branch === "Computer Science") return "CSE";
    if (branch === "Information Technology") return "IT";
    if (branch === "Electronics & Comm") return "ECE";
    if (branch === "Mechanical Eng") return "MECH";
    if (branch === "Civil Eng") return "CIVIL";
    return branch;
}

function getAppStatusClass(status) {
    if (status === "Applied") return "applied";
    if (status === "Shortlisted") return "eligible";
    if (status === "Interview Scheduled") return "applied";
    if (status === "Selected") return "eligible";
    if (status === "Rejected") return "ineligible";
    return "";
}

function capitalize(str) {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// --- Dynamic Toast Popup Notification ---
function showToast(msg, icon = "checkmark-circle-outline", isError = false) {
    const toast = document.getElementById("toast");
    const toastIcon = document.getElementById("toast-icon");
    const toastMsg = document.getElementById("toast-message");

    toastIcon.setAttribute("name", icon);
    toastMsg.textContent = msg;

    if (isError) {
        toast.style.borderLeft = "4px solid var(--clr-error)";
        toastIcon.style.color = "var(--clr-error)";
    } else {
        toast.style.borderLeft = "4px solid var(--sidebar-active-color)";
        toastIcon.style.color = "var(--sidebar-active-color)";
    }

    toast.className = "toast-show";
    
    setTimeout(() => {
        toast.className = "toast-hidden";
    }, 3500);
}
