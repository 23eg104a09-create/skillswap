package com.skillswap.repository;

import com.skillswap.model.ExchangeRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExchangeRequestRepository extends JpaRepository<ExchangeRequest, Long> {
    List<ExchangeRequest> findBySenderId(Long senderId);
    List<ExchangeRequest> findByReceiverId(Long receiverId);
    List<ExchangeRequest> findBySenderIdOrReceiverId(Long senderId, Long receiverId);
    List<ExchangeRequest> findByReceiverIdAndStatus(Long receiverId, ExchangeRequest.RequestStatus status);
}
