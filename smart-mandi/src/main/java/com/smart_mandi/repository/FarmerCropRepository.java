package com.smart_mandi.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smart_mandi.entity.FarmerCrop;

public interface FarmerCropRepository extends JpaRepository<FarmerCrop, Long> {

    List<FarmerCrop> findByUserIdOrderByUpdatedAtDesc(Long userId);

    Optional<FarmerCrop> findByIdAndUserId(Long id, Long userId);
}
