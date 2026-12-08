package com.smart_mandi.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import com.smart_mandi.enums.CapacityStatus;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class WarehouseOptionDto {

    private Long warehouseId;

    private String warehouseName;

    private String phoneNumber;

    private String warehouseType;

    private Double latitude;

    private Double longitude;

    private Double distanceKm;

    private List<String> supportedCommodities;

    private BigDecimal availableCapacityQuintals;

    private LocalDate capacityUpdatedOn;

    private CapacityStatus capacityStatus;

    private BigDecimal storageRate;

    private BigDecimal dailyStorageCost;

    private BigDecimal totalStorageCost;

    private boolean lowestCost;
}
