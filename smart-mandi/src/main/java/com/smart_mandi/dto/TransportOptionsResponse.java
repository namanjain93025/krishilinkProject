package com.smart_mandi.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class TransportOptionsResponse {

    private Long mandiId;

    private String marketName;

    private Double mandiLatitude;

    private Double mandiLongitude;

    private BigDecimal roadDistanceKm;

    private Double travelDurationMinutes;

    private BigDecimal quantity;

    private double searchRadiusKm;

    private String pricingAssumption;

    private List<TransportOptionDto> options;
}
