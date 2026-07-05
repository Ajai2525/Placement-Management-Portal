package com.placement.portal.controller;

import com.placement.portal.model.User;
import com.placement.portal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*") // Allow frontend integration
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");
        String role = credentials.get("role");

        if (email == null || password == null || role == null) {
            return ResponseEntity.badRequest().body("Email, password, and role are required");
        }

        Optional<User> userOpt = userRepository.findByEmail(email.toLowerCase().trim());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getPassword().equals(password) && user.getRole().equalsIgnoreCase(role)) {
                // In production, return a JWT token here
                return ResponseEntity.ok(user);
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials or role selection");
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (user.getEmail() == null || user.getPassword() == null || user.getRole() == null) {
            return ResponseEntity.badRequest().body("All fields (email, password, role) are required");
        }

        if (userRepository.existsByEmail(user.getEmail().toLowerCase().trim())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Email is already registered");
        }

        user.setId("usr_" + UUID.randomUUID().toString().substring(0, 8));
        user.setEmail(user.getEmail().toLowerCase().trim());
        
        User savedUser = userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);
    }
}
