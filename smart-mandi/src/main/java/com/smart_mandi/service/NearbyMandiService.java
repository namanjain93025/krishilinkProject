package com.smart_mandi.service;



import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.client.OsrmApiClient;
import com.smart_mandi.dto.NearbyMandiDto;
import com.smart_mandi.dto.NearbyMandiPriceDto;
import com.smart_mandi.dto.external.OsrmTableResponse;
import com.smart_mandi.entity.Commodity;
import com.smart_mandi.entity.CropPrice;
import com.smart_mandi.repository.CommodityRepository;
import com.smart_mandi.repository.CropPriceRepository;
import com.smart_mandi.repository.MandiRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class NearbyMandiService {

    private final MandiRepository mandiRepository;
   
    private final CommodityRepository commodityRepository;

    private final CropPriceRepository cropPriceRepository;
    
    private final OsrmApiClient osrmApiClient;
    
    public List<NearbyMandiDto> findNearbyMandis(

            double latitude,
            double longitude,
            double radius) {

        // Validate latitude

        if (!Double.isFinite(latitude)
                || latitude < -90
                || latitude > 90) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid latitude"
            );
        }

        // Validate longitude

        if (!Double.isFinite(longitude)
                || longitude <= -180
                || longitude > 180) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid longitude"
            );
        }

        // Validate search radius

        if (!Double.isFinite(radius)
                || radius <= 0
                || radius > 500) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Radius must be between 0 and 500 km"
            );
        }

        List<NearbyMandiDto> mandis =
                mandiRepository.findNearbyMandis(
                        latitude,
                        longitude,
                        radius
                );

        log.info(
                "Found {} mandis within {} km",
                mandis.size(),
                radius
        );
        		
        return mandis;
    }
    
    public List<NearbyMandiPriceDto> findNearbyMandiPrices(

            double latitude,
            double longitude,
            double radius,
            String commodityName) {

        // 1. Find selected commodity

        Commodity commodity = commodityRepository

                .findByNameIgnoreCase(commodityName.trim())

                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Commodity not found"
                        )
                );


        // 2. Find nearby mandis

        List<NearbyMandiDto> nearbyMandis =
                findNearbyMandis(
                        latitude,
                        longitude,
                        radius
                );

        if (nearbyMandis.isEmpty()) {

            return List.of();
        }


        // 3. Extract mandi IDs

        List<Long> mandiIds = nearbyMandis.stream()

                .map(NearbyMandiDto::getId)

                .toList();


        // 4. Create mandi lookup map

        Map<Long, NearbyMandiDto> mandiMap =
                nearbyMandis.stream()

                .collect(Collectors.toMap(
                        NearbyMandiDto::getId,
                        mandi -> mandi
                ));


        // 5. Define acceptable price dates

        LocalDate today = LocalDate.now(
                ZoneId.of("Asia/Kolkata")
        );

        LocalDate fromDate = today.minusDays(6);


        // 6. Fetch latest crop prices

        List<CropPrice> cropPrices =
                cropPriceRepository
                        .findLatestNearbyMandiPrices(
                                mandiIds,
                                commodity.getId(),
                                fromDate,
                                today
                        );


        // 7. Convert to response DTO

        return cropPrices.stream()

                .map(price -> {

                    NearbyMandiDto mandi =
                            mandiMap.get(
                                    price.getMandi().getId()
                            );

                    return NearbyMandiPriceDto.builder()

                            .mandiId(mandi.getId())

                            .marketName(mandi.getMarketName())

                            .district(mandi.getDistrict())

                            .state(mandi.getState())

                            .latitude(mandi.getLatitude())

                            .longitude(mandi.getLongitude())

                            .distanceKm(mandi.getDistanceKm())

                            .commodity(commodity.getName())

                            .variety(price.getVariety())

                            .grade(price.getGrade())

                            .minPrice(price.getMinPrice())

                            .maxPrice(price.getMaxPrice())

                            .modalPrice(price.getModalPrice())

                            .arrivalDate(price.getArrivalDate())

                            .build();
                })

                .sorted(Comparator.comparing(
                        NearbyMandiPriceDto::getDistanceKm
                ))

                .toList();
    }
    
    public List<NearbyMandiPriceDto> findNearbyMandiRoadPrices(

            double latitude,

            double longitude,

            double radius,

            String commodityName) {


        // 1. Retrieve nearby mandis with crop prices

        List<NearbyMandiPriceDto> prices =
                findNearbyMandiPrices(

                        latitude,

                        longitude,

                        radius,

                        commodityName
                );

        if (prices.isEmpty()) {

            return List.of();
        }


        // 2. Remove duplicate mandi destinations

        Map<Long, NearbyMandiPriceDto> uniqueMandis =
                new LinkedHashMap<>();

        for (NearbyMandiPriceDto price : prices) {

            uniqueMandis.putIfAbsent(
                    price.getMandiId(),
                    price
            );
        }

        List<NearbyMandiPriceDto> destinations =
                new ArrayList<>(uniqueMandis.values());


        // 3. Calculate road distances

        Map<Long, Double> distanceMap =
                new LinkedHashMap<>();

        Map<Long, Double> durationMap =
                new LinkedHashMap<>();


        // Process a maximum of 25 destinations per request

        int batchSize = 25;

        for (int start = 0;
                start < destinations.size();
                start += batchSize) {

            int end = Math.min(
                    start + batchSize,
                    destinations.size()
            );

            List<NearbyMandiPriceDto> batch =
                    destinations.subList(start, end);

            OsrmTableResponse response =
                    osrmApiClient.getRoadDistances(
                            latitude,
                            longitude,
                            batch
                    );

            List<Double> distances =
                    response.getDistances().get(0);

            List<Double> durations =
                    response.getDurations().get(0);


            // 4. Convert metres and seconds

            for (int i = 0; i < batch.size(); i++) {

                Long mandiId = batch.get(i).getMandiId();

                Double distance = distances.get(i);

                Double duration = durations.get(i);

                if (distance != null && duration != null) {

                    distanceMap.put(
                            mandiId,
                            distance / 1000.0
                    );

                    durationMap.put(
                            mandiId,
                            duration / 60.0
                    );
                }
            }
        }


        // 5. Attach road information to crop prices

        for (NearbyMandiPriceDto price : prices) {

            price.setRoadDistanceKm(
                    distanceMap.get(price.getMandiId())
            );

            price.setTravelDurationMinutes(
                    durationMap.get(price.getMandiId())
            );
        }


        // 6. Filter and sort using road distance

        return prices.stream()

                .filter(price ->
                        Objects.nonNull(
                                price.getRoadDistanceKm()
                        )
                )

                .filter(price ->
                        price.getRoadDistanceKm() <= radius
                )

                .sorted(Comparator.comparing(
                        NearbyMandiPriceDto::getRoadDistanceKm
                ))

                .toList();
    }


}
