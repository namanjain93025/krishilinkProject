package com.smart_mandi.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class WarehouseSearchResponse {

    private String commodity;

    private BigDecimal quantity;

    private int storageDays;

    private double searchRadiusKm;

    private int excludedForInsufficientCapacity;

    private String capacityNote;

    private List<WarehouseOptionDto> warehouses;
}
