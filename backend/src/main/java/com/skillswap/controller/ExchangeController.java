package com.skillswap.controller;

import com.skillswap.model.ExchangeRequest;
import com.skillswap.model.Skill;
import com.skillswap.model.User;
import com.skillswap.repository.ExchangeRequestRepository;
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
@RequestMapping("/api/exchanges")
public class ExchangeController {

    @Autowired
    private ExchangeRequestRepository exchangeRepo;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SkillRepository skillRepository;

    @GetMapping
    public ResponseEntity<?> getMyExchanges(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        List<ExchangeRequest> exchanges = exchangeRepo.findBySenderIdOrReceiverId(user.getId(), user.getId());
        return ResponseEntity.ok(exchanges.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @PostMapping
    public ResponseEntity<?> createExchange(@RequestBody Map<String, Object> body, Authentication auth) {
        User sender = userRepository.findByEmail(auth.getName()).orElseThrow();
        Long receiverId = Long.valueOf(body.get("receiverId").toString());
        User receiver = userRepository.findById(receiverId).orElseThrow();

        ExchangeRequest req = new ExchangeRequest();
        req.setSender(sender);
        req.setReceiver(receiver);
        req.setMessage(body.get("message") != null ? body.get("message").toString() : "");

        if (body.get("senderSkillId") != null) {
            req.setSenderSkill(skillRepository.findById(Long.valueOf(body.get("senderSkillId").toString())).orElse(null));
        }
        if (body.get("receiverSkillId") != null) {
            req.setReceiverSkill(skillRepository.findById(Long.valueOf(body.get("receiverSkillId").toString())).orElse(null));
        }

        exchangeRepo.save(req);
        return ResponseEntity.ok(toDTO(req));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id,
                                          @RequestBody Map<String, String> body,
                                          Authentication auth) {
        User user = userRepository.findByEmail(auth.getName()).orElseThrow();
        ExchangeRequest req = exchangeRepo.findById(id).orElseThrow();

        if (!req.getReceiver().getId().equals(user.getId()) && !req.getSender().getId().equals(user.getId())) {
            return ResponseEntity.status(403).body(Map.of("message", "Forbidden"));
        }

        req.setStatus(ExchangeRequest.RequestStatus.valueOf(body.get("status").toUpperCase()));

        if (req.getStatus() == ExchangeRequest.RequestStatus.COMPLETED) {
            req.getSender().setTotalExchanges(req.getSender().getTotalExchanges() + 1);
            req.getReceiver().setTotalExchanges(req.getReceiver().getTotalExchanges() + 1);
            userRepository.save(req.getSender());
            userRepository.save(req.getReceiver());
        }

        exchangeRepo.save(req);
        return ResponseEntity.ok(toDTO(req));
    }

    private Map<String, Object> toDTO(ExchangeRequest req) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", req.getId());
        dto.put("senderId", req.getSender().getId());
        dto.put("senderName", req.getSender().getName());
        dto.put("senderAvatar", req.getSender().getAvatarUrl());
        dto.put("receiverId", req.getReceiver().getId());
        dto.put("receiverName", req.getReceiver().getName());
        dto.put("receiverAvatar", req.getReceiver().getAvatarUrl());
        dto.put("senderSkillName", req.getSenderSkill() != null ? req.getSenderSkill().getName() : null);
        dto.put("receiverSkillName", req.getReceiverSkill() != null ? req.getReceiverSkill().getName() : null);
        dto.put("message", req.getMessage());
        dto.put("status", req.getStatus());
        dto.put("createdAt", req.getCreatedAt());
        return dto;
    }
}
