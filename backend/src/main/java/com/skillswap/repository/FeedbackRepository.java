package com.skillswap.repository;

import com.skillswap.model.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    List<Feedback> findByReviewedUserId(Long userId);

    @Query("SELECT AVG(f.rating) FROM Feedback f WHERE f.reviewedUser.id = :userId")
    Double findAverageRatingByUserId(Long userId);
}
