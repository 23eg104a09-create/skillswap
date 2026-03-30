package com.skillswap.controller;

import com.skillswap.model.User;
import com.skillswap.repository.FeedbackRepository;
import com.skillswap.repository.SkillRepository;
import com.skillswap.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SkillRepository skillRepository;

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        return ResponseEntity.ok(toDTO(user));
    }

    @PutMapping("/me")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> updates, Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        if (updates.containsKey("name")) user.setName(updates.get("name"));
        if (updates.containsKey("bio")) user.setBio(updates.get("bio"));
        if (updates.containsKey("location")) user.setLocation(updates.get("location"));
        if (updates.containsKey("avatarUrl")) user.setAvatarUrl(updates.get("avatarUrl"));
        userRepository.save(user);
        return ResponseEntity.ok(toDTO(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        User user = userRepository.findById(id).orElseThrow();
        return ResponseEntity.ok(toDTO(user));
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchUsers(@RequestParam String keyword) {
        List<Map<String, Object>> results = userRepository.searchUsers(keyword)
                .stream().map(this::toDTO).collect(Collectors.toList());
        return ResponseEntity.ok(results);
    }

    @GetMapping("/matches")
    public ResponseEntity<?> getMatches(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        var matchingSkills = skillRepository.findMatchingSkills(user.getId());

        List<Map<String, Object>> matches = matchingSkills.stream().map(skill -> {
            Map<String, Object> match = new HashMap<>();
            match.put("userId", skill.getUser().getId());
            match.put("userName", skill.getUser().getName());
            match.put("avatarUrl", skill.getUser().getAvatarUrl());
            match.put("rating", skill.getUser().getRatingAvg());
            match.put("theyTeach", skill.getName());
            return match;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(matches);
    }

    private Map<String, Object> toDTO(User user) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", user.getId());
        dto.put("name", user.getName());
        dto.put("email", user.getEmail());
        dto.put("bio", user.getBio());
        dto.put("location", user.getLocation());
        dto.put("avatarUrl", user.getAvatarUrl());
        dto.put("ratingAvg", user.getRatingAvg());
        dto.put("totalExchanges", user.getTotalExchanges());
        return dto;
    }
}
