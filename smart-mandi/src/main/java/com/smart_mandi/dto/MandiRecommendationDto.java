package com.smart_mandi.dto;


import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class MandiRecommendationDto {

    private int rank;

    private Long mandiId;

    private String marketName;

    private String district;

    private String state;

    private Double latitude;

    private Double longitude;

    private String commodity;

    private String variety;

    private String grade;

    private BigDecimal modalPrice;

    private LocalDate arrivalDate;

    private Double roadDistanceKm;

    private Double travelDurationMinutes;

    private BigDecimal quantity;

    private BigDecimal costPerKm;

    private BigDecimal grossRevenue;

    private BigDecimal transportationCost;

    private BigDecimal netRevenue;

    private boolean recommended;
}