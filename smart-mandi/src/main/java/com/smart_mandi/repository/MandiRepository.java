package com.smart_mandi.repository;


import com.smart_mandi.entity.Mandi;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import com.smart_mandi.dto.NearbyMandiDto;
@Repository
public interface MandiRepository
        extends JpaRepository<Mandi, Long> {

    Optional<Mandi> findByStateAndDistrictAndMarketName(
            String state,
            String district,
            String marketName
    );

    List<Mandi> findByState(String state);

    List<Mandi> findByStateAndDistrict(
            String state,
            String district
    );

    List<Mandi> findByLatitudeIsNullOrLongitudeIsNull();

   
    
    @Query(value = """
            SELECT
                id AS id,
                market_name AS marketName,
                district AS district,
                state AS state,
                latitude AS latitude,
                longitude AS longitude,

                ST_Distance_Sphere(
                    POINT(longitude, latitude),
                    POINT(:longitude, :latitude)
                ) / 1000 AS distanceKm

            FROM mandis

            WHERE latitude IS NOT NULL
              AND longitude IS NOT NULL

            HAVING distanceKm <= :radius

            ORDER BY distanceKm ASC

            """, nativeQuery = true)

    List<NearbyMandiDto> findNearbyMandis(

            @Param("latitude") double latitude,

            @Param("longitude") double longitude,

            @Param("radius") double radius
    );

}