package com.skillswap.controller;

import com.skillswap.model.ExchangeRequest;
import com.skillswap.model.Feedback;
import com.skillswap.model.User;
import com.skillswap.repository.ExchangeRequestRepository;
import com.skillswap.repository.FeedbackRepository;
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
@RequestMapping("/api/feedback")
public class FeedbackController {

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ExchangeRequestRepository exchangeRepo;

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getFeedbackForUser(@PathVariable Long userId) {
        List<Feedback> feedbacks = feedbackRepository.findByReviewedUserId(userId);
        return ResponseEntity.ok(feedbacks.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @PostMapping
    public ResponseEntity<?> submitFeedback(@RequestBody Map<String, Object> body, Authentication auth) {
        User reviewer = userRepository.findByEmail(auth.getName()).orElseThrow();
        Long reviewedUserId = Long.valueOf(body.get("reviewedUserId").toString());
        User reviewedUser = userRepository.findById(reviewedUserId).orElseThrow();

        Feedback feedback = new Feedback();
        feedback.setReviewer(reviewer);
        feedback.setReviewedUser(reviewedUser);
        feedback.setRating(Integer.valueOf(body.get("rating").toString()));
        feedback.setComment(body.get("comment") != null ? body.get("comment").toString() : "");

        if (body.get("exchangeRequestId") != null) {
            exchangeRepo.findById(Long.valueOf(body.get("exchangeRequestId").toString()))
                    .ifPresent(feedback::setExchangeRequest);
        }

        feedbackRepository.save(feedback);

        // Update user average rating
        Double avgRating = feedbackRepository.findAverageRatingByUserId(reviewedUserId);
        reviewedUser.setRatingAvg(avgRating != null ? avgRating : 0.0);
        userRepository.save(reviewedUser);

        return ResponseEntity.ok(toDTO(feedback));
    }

    private Map<String, Object> toDTO(Feedback feedback) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", feedback.getId());
        dto.put("reviewerId", feedback.getReviewer().getId());
        dto.put("reviewerName", feedback.getReviewer().getName());
        dto.put("reviewerAvatar", feedback.getReviewer().getAvatarUrl());
        dto.put("rating", feedback.getRating());
        dto.put("comment", feedback.getComment());
        dto.put("createdAt", feedback.getCreatedAt());
        return dto;
    }
}
