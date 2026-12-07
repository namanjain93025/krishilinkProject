package com.smart_mandi.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.dto.MandiRouteDto;
import com.smart_mandi.dto.NearbyTransportProviderView;
import com.smart_mandi.dto.TransportOptionDto;
import com.smart_mandi.dto.TransportOptionsResponse;
import com.smart_mandi.enums.VehicleType;
import com.smart_mandi.repository.TransportProviderRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TransportService {

    static final String PRICING_ASSUMPTION =
            "Estimates assume a round trip (farm to mandi and back) for every "
            + "trip, based on OSRM road distance. Pickup charges, tolls, "
            + "loading and unloading expenses are not included. Confirm the "
            + "final fare directly with the provider.";

    private static final double MAX_RADIUS_KM = 200;

    private static final BigDecimal MAX_QUANTITY =
            BigDecimal.valueOf(100000);

    private static final BigDecimal ROUND_TRIP_FACTOR =
            BigDecimal.valueOf(2);

    private final TransportProviderRepository transportProviderRepository;

    private final MandiRouteService mandiRouteService;

    public TransportOptionsResponse findTransportOptions(
            double latitude,
            double longitude,
            Long mandiId,
            BigDecimal quantity,
            double radius,
            String vehicleType) {

        validateInputs(latitude, longitude, mandiId, quantity, radius);

        VehicleType vehicleFilter = parseVehicleType(vehicleType);

        MandiRouteDto route = mandiRouteService.getMandiRoute(
                mandiId,
                latitude,
                longitude
        );

        BigDecimal roadDistanceKm = BigDecimal
                .valueOf(route.getRoadDistanceKm())
                .setScale(2, RoundingMode.HALF_UP);

        List<TransportOptionDto> options = new ArrayList<>();

        for (NearbyTransportProviderView provider
                : transportProviderRepository.findNearbyActiveProviders(
                        latitude, longitude, radius)) {

            if (!isUsable(provider)) {
                continue;
            }

            if (vehicleFilter != null
                    && !vehicleFilter.name().equals(provider.getVehicleType())) {
                continue;
            }

            options.add(buildOption(provider, roadDistanceKm, quantity));
        }

        options.sort(
                Comparator.comparing(TransportOptionDto::getEstimatedCost)
                        .thenComparing(TransportOptionDto::getDistanceFromFarmerKm)
                        .thenComparing(TransportOptionDto::getProviderId)
        );

        if (!options.isEmpty()) {
            options.get(0).setLowestCost(true);
        }

        return TransportOptionsResponse.builder()
                .mandiId(route.getMandiId())
                .marketName(route.getMarketName())
                .mandiLatitude(route.getLatitude())
                .mandiLongitude(route.getLongitude())
                .roadDistanceKm(roadDistanceKm)
                .travelDurationMinutes(route.getTravelDurationMinutes())
                .quantity(quantity)
                .searchRadiusKm(radius)
                .pricingAssumption(PRICING_ASSUMPTION)
                .options(options)
                .build();
    }

    TransportOptionDto buildOption(
            NearbyTransportProviderView provider,
            BigDecimal roadDistanceKm,
            BigDecimal quantity) {

        int requiredTrips = quantity
                .divide(provider.getCapacityQuintals(), 0, RoundingMode.CEILING)
                .intValueExact();

        BigDecimal estimatedCost = roadDistanceKm
                .multiply(ROUND_TRIP_FACTOR)
                .multiply(provider.getCostPerKm())
                .multiply(BigDecimal.valueOf(requiredTrips))
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal costPerQuintal = estimatedCost
                .divide(quantity, 2, RoundingMode.HALF_UP);

        return TransportOptionDto.builder()
                .providerId(provider.getId())
                .providerName(provider.getProviderName())
                .phoneNumber(provider.getPhoneNumber())
                .vehicleType(provider.getVehicleType())
                .capacityQuintals(provider.getCapacityQuintals())
                .costPerKm(provider.getCostPerKm())
                .latitude(provider.getLatitude())
                .longitude(provider.getLongitude())
                .distanceFromFarmerKm(round(provider.getDistanceKm()))
                .requiredTrips(requiredTrips)
                .estimatedCost(estimatedCost)
                .costPerQuintal(costPerQuintal)
                .build();
    }

    private boolean isUsable(NearbyTransportProviderView provider) {

        return provider.getCapacityQuintals() != null
                && provider.getCapacityQuintals().signum() > 0
                && provider.getCostPerKm() != null
                && provider.getCostPerKm().signum() >= 0;
    }

    private void validateInputs(
            double latitude,
            double longitude,
            Long mandiId,
            BigDecimal quantity,
            double radius) {

        if (!Double.isFinite(latitude) || latitude < -90 || latitude > 90
                || !Double.isFinite(longitude)
                || longitude < -180 || longitude > 180) {
            throw badRequest("Invalid farmer coordinates");
        }

        if (mandiId == null || mandiId <= 0) {
            throw badRequest("A valid destination mandi is required");
        }

        if (quantity == null || quantity.signum() <= 0
                || quantity.compareTo(MAX_QUANTITY) > 0) {
            throw badRequest(
                    "Quantity must be greater than 0 and at most 100000 quintals");
        }

        if (!Double.isFinite(radius) || radius <= 0 || radius > MAX_RADIUS_KM) {
            throw badRequest(
                    "Search radius must be greater than 0 and at most 200 km");
        }
    }

    private VehicleType parseVehicleType(String vehicleType) {

        if (vehicleType == null || vehicleType.isBlank()) {
            return null;
        }

        try {
            return VehicleType.valueOf(
                    vehicleType.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw badRequest("Unsupported vehicle type: " + vehicleType);
        }
    }

    private static Double round(Double value) {

        if (value == null) {
            return null;
        }

        return BigDecimal.valueOf(value)
                .setScale(2, RoundingMode.HALF_UP)
                .doubleValue();
    }

    private static ResponseStatusException badRequest(String message) {

        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
