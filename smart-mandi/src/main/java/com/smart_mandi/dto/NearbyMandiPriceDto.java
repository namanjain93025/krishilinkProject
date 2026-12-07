package com.smart_mandi.dto;



import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Setter
@Getter
@Builder
@ToString
public class NearbyMandiPriceDto {

    private Long mandiId;

    private String marketName;

    private String district;

    private String state;

    private Double latitude;

    private Double longitude;

    private Double distanceKm;

    private String commodity;

    private String variety;

    private String grade;

    private BigDecimal minPrice;

    private BigDecimal maxPrice;

    private BigDecimal modalPrice;

    private LocalDate arrivalDate;
    
    private Double roadDistanceKm;

    private Double travelDurationMinutes;
}