package com.smart_mandi.dto;

import java.math.BigDecimal;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class TransportOptionDto {

    private Long providerId;

    private String providerName;

    private String phoneNumber;

    private String vehicleType;

    private BigDecimal capacityQuintals;

    private BigDecimal costPerKm;

    private Double latitude;

    private Double longitude;

    private Double distanceFromFarmerKm;

    private int requiredTrips;

    private BigDecimal estimatedCost;

    private BigDecimal costPerQuintal;

    private boolean lowestCost;
}
