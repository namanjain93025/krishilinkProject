package com.smart_mandi.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.smart_mandi.dto.NearbyWarehouseView;
import com.smart_mandi.dto.WarehouseCommodityView;
import com.smart_mandi.entity.Warehouse;

@Repository
public interface WarehouseRepository
        extends JpaRepository<Warehouse, Long> {

    @Query(value = """
            SELECT
                w.id AS id,
                w.warehouse_name AS warehouseName,
                w.phone_number AS phoneNumber,
                w.warehouse_type AS warehouseType,
                w.available_capacity_quintals AS availableCapacityQuintals,
                w.capacity_updated_on AS capacityUpdatedOn,
                w.storage_rate AS storageRate,
                w.latitude AS latitude,
                w.longitude AS longitude,
                ST_Distance_Sphere(
                    POINT(w.longitude, w.latitude),
                    POINT(:longitude, :latitude)
                ) / 1000 AS distanceKm
            FROM warehouses w
            WHERE w.active = TRUE
              AND EXISTS (
                  SELECT 1
                  FROM warehouse_commodities wc
                  WHERE wc.warehouse_id = w.id
                    AND wc.commodity_id = :commodityId
              )
            HAVING distanceKm <= :radius
            ORDER BY distanceKm ASC
            """, nativeQuery = true)
    List<NearbyWarehouseView> findNearbyActiveWarehouses(
            @Param("latitude") double latitude,
            @Param("longitude") double longitude,
            @Param("radius") double radius,
            @Param("commodityId") Long commodityId
    );

    @Query(value = """
            SELECT
                wc.warehouse_id AS warehouseId,
                c.name AS commodityName
            FROM warehouse_commodities wc
            JOIN commodities c ON c.id = wc.commodity_id
            WHERE wc.warehouse_id IN (:warehouseIds)
            ORDER BY c.name ASC
            """, nativeQuery = true)
    List<WarehouseCommodityView> findSupportedCommodities(
            @Param("warehouseIds") List<Long> warehouseIds
    );
}
