package com.smart_mandi.repository;


import com.smart_mandi.entity.District;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DistrictRepository
        extends JpaRepository<District, Long> {

    List<District> findByStateId(Long stateId);

    List<District> findByStateIdAndEnabledTrue(
            Long stateId
    );

    Optional<District> findByStateIdAndNameIgnoreCase(
            Long stateId,
            String name
    );

    List<District> findByStateIdOrderByNameAsc(
            Long stateId
    );
}