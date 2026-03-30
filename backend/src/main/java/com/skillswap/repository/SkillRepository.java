package com.skillswap.repository;

import com.skillswap.model.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {
    List<Skill> findByUserId(Long userId);
    List<Skill> findByType(Skill.SkillType type);
    List<Skill> findByCategory(String category);

    @Query("SELECT s FROM Skill s WHERE s.name LIKE %:keyword% AND s.type = :type")
    List<Skill> findByNameContainingAndType(String keyword, Skill.SkillType type);

    @Query("SELECT DISTINCT s.category FROM Skill s WHERE s.category IS NOT NULL")
    List<String> findAllCategories();

    @Query("SELECT s FROM Skill s WHERE s.type = 'TEACH' AND s.name IN " +
           "(SELECT s2.name FROM Skill s2 WHERE s2.user.id = :userId AND s2.type = 'LEARN') " +
           "AND s.user.id != :userId")
    List<Skill> findMatchingSkills(Long userId);
}
