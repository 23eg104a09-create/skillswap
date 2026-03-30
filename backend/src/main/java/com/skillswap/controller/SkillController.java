package com.skillswap.controller;

import com.skillswap.model.Skill;
import com.skillswap.model.User;
import com.skillswap.repository.SkillRepository;
import com.skillswap.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/skills")
public class SkillController {

    @Autowired
    private SkillRepository skillRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/browse")
    public ResponseEntity<?> browseSkills(@RequestParam(required = false) String category,
                                          @RequestParam(required = false) String type,
                                          @RequestParam(required = false) String keyword) {
        List<Skill> skills;
        if (keyword != null && type != null) {
            skills = skillRepository.findByNameContainingAndType(keyword, Skill.SkillType.valueOf(type.toUpperCase()));
        } else if (category != null) {
            skills = skillRepository.findByCategory(category);
        } else if (type != null) {
            skills = skillRepository.findByType(Skill.SkillType.valueOf(type.toUpperCase()));
        } else {
            skills = skillRepository.findAll();
        }
        return ResponseEntity.ok(skills.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @GetMapping("/categories")
    public ResponseEntity<?> getCategories() {
        return ResponseEntity.ok(skillRepository.findAllCategories());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserSkills(@PathVariable Long userId) {
        return ResponseEntity.ok(skillRepository.findByUserId(userId).stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMySkills(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        return ResponseEntity.ok(skillRepository.findByUserId(user.getId()).stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @PostMapping
    public ResponseEntity<?> addSkill(@RequestBody Map<String, String> body, Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        Skill skill = new Skill();
        skill.setName(body.get("name"));
        skill.setDescription(body.get("description"));
        skill.setCategory(body.get("category"));
        skill.setLevel(body.get("level"));
        skill.setType(Skill.SkillType.valueOf(body.get("type").toUpperCase()));
        skill.setUser(user);
        skillRepository.save(skill);
        return ResponseEntity.ok(toDTO(skill));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSkill(@PathVariable Long id, Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        Skill skill = skillRepository.findById(id).orElseThrow();
        if (!skill.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).body(Map.of("message", "Forbidden"));
        }
        skillRepository.delete(skill);
        return ResponseEntity.ok(Map.of("message", "Skill deleted"));
    }

    private Map<String, Object> toDTO(Skill skill) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", skill.getId());
        dto.put("name", skill.getName());
        dto.put("description", skill.getDescription());
        dto.put("category", skill.getCategory());
        dto.put("level", skill.getLevel());
        dto.put("type", skill.getType());
        dto.put("userId", skill.getUser().getId());
        dto.put("userName", skill.getUser().getName());
        dto.put("userAvatar", skill.getUser().getAvatarUrl());
        dto.put("userRating", skill.getUser().getRatingAvg());
        return dto;
    }
}
