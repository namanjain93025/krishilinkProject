package com.smart_mandi.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.dto.NearbyWarehouseView;
import com.smart_mandi.dto.WarehouseCommodityView;
import com.smart_mandi.dto.WarehouseOptionDto;
import com.smart_mandi.dto.WarehouseSearchResponse;
import com.smart_mandi.entity.Commodity;
import com.smart_mandi.enums.CapacityStatus;
import com.smart_mandi.enums.WarehouseType;
import com.smart_mandi.repository.CommodityRepository;
import com.smart_mandi.repository.WarehouseRepository;

@Service
public class WarehouseService {

    static final int CAPACITY_FRESHNESS_DAYS = 30;

    static final String CAPACITY_NOTE =
            "Capacity is reported by the warehouse and is not a reservation. "
            + "Warehouses with missing or outdated capacity (older than "
            + CAPACITY_FRESHNESS_DAYS + " days) are marked "
            + "'Confirm availability'. Always confirm space and rates by phone.";

    private static final double MAX_RADIUS_KM = 200;

    private static final int MAX_STORAGE_DAYS = 90;

    private static final BigDecimal MAX_QUANTITY =
            BigDecimal.valueOf(100000);

    private final WarehouseRepository warehouseRepository;

    private final CommodityRepository commodityRepository;

    private final Clock clock;

    @Autowired
    public WarehouseService(
            WarehouseRepository warehouseRepository,
            CommodityRepository commodityRepository) {

        this(warehouseRepository, commodityRepository, Clock.systemDefaultZone());
    }

    WarehouseService(
            WarehouseRepository warehouseRepository,
            CommodityRepository commodityRepository,
            Clock clock) {

        this.warehouseRepository = warehouseRepository;
        this.commodityRepository = commodityRepository;
        this.clock = clock;
    }

    public WarehouseSearchResponse findNearbyWarehouses(
            double latitude,
            double longitude,
            String commodityName,
            BigDecimal quantity,
            int storageDays,
            double radius,
            String warehouseType) {

        validateInputs(latitude, longitude, commodityName,
                quantity, storageDays, radius);

        WarehouseType typeFilter = parseWarehouseType(warehouseType);

        Commodity commodity = commodityRepository
                .findByNameIgnoreCase(commodityName.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Commodity not found: " + commodityName));

        List<NearbyWarehouseView> nearby = warehouseRepository
                .findNearbyActiveWarehouses(
                        latitude, longitude, radius, commodity.getId());

        Map<Long, List<String>> supported = nearby.isEmpty()
                ? Map.of()
                : warehouseRepository
                        .findSupportedCommodities(
                                nearby.stream()
                                        .map(NearbyWarehouseView::getId)
                                        .toList())
                        .stream()
                        .collect(Collectors.groupingBy(
                                WarehouseCommodityView::getWarehouseId,
                                Collectors.mapping(
                                        WarehouseCommodityView::getCommodityName,
                                        Collectors.toList())));

        LocalDate today = LocalDate.now(clock);

        List<WarehouseOptionDto> options = new ArrayList<>();

        int excludedForCapacity = 0;

        for (NearbyWarehouseView warehouse : nearby) {

            if (warehouse.getStorageRate() == null
                    || warehouse.getStorageRate().signum() < 0) {
                continue;
            }

            if (typeFilter != null
                    && !typeFilter.name().equals(warehouse.getWarehouseType())) {
                continue;
            }

            CapacityStatus status = capacityStatus(warehouse, today);

            if (status == CapacityStatus.AVAILABLE
                    && warehouse.getAvailableCapacityQuintals()
                            .compareTo(quantity) < 0) {
                excludedForCapacity++;
                continue;
            }

            options.add(buildOption(
                    warehouse,
                    quantity,
                    storageDays,
                    status,
                    supported.getOrDefault(warehouse.getId(), List.of())));
        }

        options.sort(
                Comparator.comparing(WarehouseOptionDto::getTotalStorageCost)
                        .thenComparing(WarehouseOptionDto::getDistanceKm)
                        .thenComparing(WarehouseOptionDto::getWarehouseId)
        );

        if (!options.isEmpty()) {
            options.get(0).setLowestCost(true);
        }

        return WarehouseSearchResponse.builder()
                .commodity(commodity.getName())
                .quantity(quantity)
                .storageDays(storageDays)
                .searchRadiusKm(radius)
                .excludedForInsufficientCapacity(excludedForCapacity)
                .capacityNote(CAPACITY_NOTE)
                .warehouses(options)
                .build();
    }

    CapacityStatus capacityStatus(NearbyWarehouseView warehouse, LocalDate today) {

        if (warehouse.getAvailableCapacityQuintals() == null
                || warehouse.getCapacityUpdatedOn() == null
                || warehouse.getCapacityUpdatedOn()
                        .isBefore(today.minusDays(CAPACITY_FRESHNESS_DAYS))) {
            return CapacityStatus.CONFIRMATION_REQUIRED;
        }

        return CapacityStatus.AVAILABLE;
    }

    private WarehouseOptionDto buildOption(
            NearbyWarehouseView warehouse,
            BigDecimal quantity,
            int storageDays,
            CapacityStatus status,
            List<String> supportedCommodities) {

        BigDecimal dailyStorageCost = quantity
                .multiply(warehouse.getStorageRate())
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal totalStorageCost = dailyStorageCost
                .multiply(BigDecimal.valueOf(storageDays))
                .setScale(2, RoundingMode.HALF_UP);

        return WarehouseOptionDto.builder()
                .warehouseId(warehouse.getId())
                .warehouseName(warehouse.getWarehouseName())
                .phoneNumber(warehouse.getPhoneNumber())
                .warehouseType(warehouse.getWarehouseType())
                .latitude(warehouse.getLatitude())
                .longitude(warehouse.getLongitude())
                .distanceKm(BigDecimal.valueOf(warehouse.getDistanceKm())
                        .setScale(2, RoundingMode.HALF_UP)
                        .doubleValue())
                .supportedCommodities(supportedCommodities)
                .availableCapacityQuintals(warehouse.getAvailableCapacityQuintals())
                .capacityUpdatedOn(warehouse.getCapacityUpdatedOn())
                .capacityStatus(status)
                .storageRate(warehouse.getStorageRate())
                .dailyStorageCost(dailyStorageCost)
                .totalStorageCost(totalStorageCost)
                .build();
    }

    private void validateInputs(
            double latitude,
            double longitude,
            String commodityName,
            BigDecimal quantity,
            int storageDays,
            double radius) {

        if (!Double.isFinite(latitude) || latitude < -90 || latitude > 90
                || !Double.isFinite(longitude)
                || longitude < -180 || longitude > 180) {
            throw badRequest("Invalid farmer coordinates");
        }

        if (commodityName == null || commodityName.isBlank()) {
            throw badRequest("Commodity is required");
        }

        if (quantity == null || quantity.signum() <= 0
                || quantity.compareTo(MAX_QUANTITY) > 0) {
            throw badRequest(
                    "Quantity must be greater than 0 and at most 100000 quintals");
        }

        if (storageDays < 1 || storageDays > MAX_STORAGE_DAYS) {
            throw badRequest("Storage duration must be between 1 and 90 days");
        }

        if (!Double.isFinite(radius) || radius <= 0 || radius > MAX_RADIUS_KM) {
            throw badRequest(
                    "Search radius must be greater than 0 and at most 200 km");
        }
    }

    private WarehouseType parseWarehouseType(String warehouseType) {

        if (warehouseType == null || warehouseType.isBlank()) {
            return null;
        }

        try {
            return WarehouseType.valueOf(
                    warehouseType.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw badRequest("Unsupported warehouse type: " + warehouseType);
        }
    }

    private static ResponseStatusException badRequest(String message) {

        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
