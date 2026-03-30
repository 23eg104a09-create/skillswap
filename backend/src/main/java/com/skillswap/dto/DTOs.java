package com.skillswap.dto;

// ========== AUTH DTOs ==========
class LoginRequest {
    public String email;
    public String password;
}

class RegisterRequest {
    public String name;
    public String email;
    public String password;
    public String bio;
    public String location;
}

class AuthResponse {
    public String token;
    public String type = "Bearer";
    public Long id;
    public String name;
    public String email;

    public AuthResponse(String token, Long id, String name, String email) {
        this.token = token;
        this.id = id;
        this.name = name;
        this.email = email;
    }
}

// ========== USER DTOs ==========
class UserDTO {
    public Long id;
    public String name;
    public String email;
    public String bio;
    public String location;
    public String avatarUrl;
    public Double ratingAvg;
    public Integer totalExchanges;
}

// ========== SKILL DTOs ==========
class SkillDTO {
    public Long id;
    public String name;
    public String description;
    public String category;
    public String level;
    public String type;
    public Long userId;
    public String userName;
}

// ========== EXCHANGE REQUEST DTOs ==========
class ExchangeRequestDTO {
    public Long id;
    public Long senderId;
    public String senderName;
    public Long receiverId;
    public String receiverName;
    public Long senderSkillId;
    public String senderSkillName;
    public Long receiverSkillId;
    public String receiverSkillName;
    public String message;
    public String status;
    public String createdAt;
}

class CreateExchangeRequest {
    public Long receiverId;
    public Long senderSkillId;
    public Long receiverSkillId;
    public String message;
}

// ========== FEEDBACK DTOs ==========
class FeedbackDTO {
    public Long id;
    public Long reviewerId;
    public String reviewerName;
    public String reviewerAvatar;
    public Integer rating;
    public String comment;
    public String createdAt;
}

class CreateFeedbackRequest {
    public Long reviewedUserId;
    public Long exchangeRequestId;
    public Integer rating;
    public String comment;
}

// ========== MATCH DTO ==========
class MatchDTO {
    public Long userId;
    public String userName;
    public String avatarUrl;
    public Double rating;
    public String theyTeach;
    public String youTeach;
    public Integer matchScore;
}
