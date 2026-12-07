package com.smart_mandi.dto;



import java.util.List;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class MandiRouteDto {

    private Long mandiId;

    private String marketName;

    private Double latitude;

    private Double longitude;

    private Double roadDistanceKm;

    private Double travelDurationMinutes;

    private List<List<Double>> coordinates;
}