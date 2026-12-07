package com.smart_mandi.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.smart_mandi.dto.NearbyTransportProviderView;
import com.smart_mandi.entity.TransportProvider;

@Repository
public interface TransportProviderRepository
        extends JpaRepository<TransportProvider, Long> {

    @Query(value = """
            SELECT
                id AS id,
                provider_name AS providerName,
                phone_number AS phoneNumber,
                vehicle_type AS vehicleType,
                capacity_quintals AS capacityQuintals,
                cost_per_km AS costPerKm,
                latitude AS latitude,
                longitude AS longitude,
                ST_Distance_Sphere(
                    POINT(longitude, latitude),
                    POINT(:longitude, :latitude)
                ) / 1000 AS distanceKm
            FROM transport_providers
            WHERE active = TRUE
            HAVING distanceKm <= :radius
            ORDER BY distanceKm ASC
            """, nativeQuery = true)
    List<NearbyTransportProviderView> findNearbyActiveProviders(
            @Param("latitude") double latitude,
            @Param("longitude") double longitude,
            @Param("radius") double radius
    );
}
