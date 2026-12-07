package com.smart_mandi.repository;



import com.smart_mandi.entity.Commodity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CommodityRepository
        extends JpaRepository<Commodity, Long> {

    Optional<Commodity> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    List<Commodity> findAllByOrderByNameAsc();

    List<Commodity> findByNameContainingIgnoreCase(
            String name
    );
}