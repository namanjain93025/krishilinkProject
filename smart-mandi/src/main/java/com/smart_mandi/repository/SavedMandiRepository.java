package com.smart_mandi.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smart_mandi.entity.SavedMandi;

public interface SavedMandiRepository extends JpaRepository<SavedMandi, Long> {

    List<SavedMandi> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<SavedMandi> findByIdAndUserId(Long id, Long userId);

    boolean existsByUserIdAndMandiId(Long userId, Long mandiId);
}
