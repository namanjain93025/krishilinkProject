package com.smart_mandi.service;


import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.dto.MandiRecommendationDto;
import com.smart_mandi.dto.NearbyMandiPriceDto;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class MandiRecommendationService {

    private final NearbyMandiService nearbyMandiService;

    
    private boolean matches(String requested, String actual) {

        return requested != null
                && actual != null
                && requested.trim()
                        .equalsIgnoreCase(actual.trim());
    }
    
    public List<MandiRecommendationDto> recommendMandis(

            double latitude,
            double longitude,
            double radius,
            String commodity,
            
            String variety,
            String grade,
            BigDecimal quantity,
            BigDecimal costPerKm) {


        // 1. Validate farmer input

        if (quantity == null || quantity.signum() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero"
            );
        }

        if (costPerKm == null || costPerKm.signum() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Transportation cost cannot be negative"
            );
        }

        if (commodity == null || commodity.isBlank()
                || variety == null || variety.isBlank()
                || grade == null || grade.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Commodity, variety and grade are required"
            );
        }


        // 2. Retrieve nearby mandis with road distances

        List<NearbyMandiPriceDto> prices =
                nearbyMandiService.findNearbyMandiRoadPrices(

                        latitude,
                        longitude,
                        radius,
                        commodity
                );

        for(NearbyMandiPriceDto it: prices) {
        	log.info("prices in Retrieve nearby mandis with road distances : {}",it.toString());
        }


        // 3. Create recommendation list

        List<MandiRecommendationDto> recommendations =
                new ArrayList<>();


        for (NearbyMandiPriceDto price : prices) {


//            // Compare equivalent varieties and grades
        	if (!matches(variety, price.getVariety())) {

        	    log.warn("Variety mismatch: requested={}, actual={}",
        	            variety, price.getVariety());

        	    continue;
        	}

//        	if (!matches(grade, price.getGrade())) {
//
//        	    log.warn("Grade mismatch: requested={}, actual={}",
//        	            grade, price.getGrade());
//
//        	    continue;
//        	}


            // 4. Calculate gross revenue

            BigDecimal grossRevenue =
                    price.getModalPrice()

                            .multiply(quantity)

                            .setScale(
                                    2,
                                    RoundingMode.HALF_UP
                            );


            // 5. Calculate round-trip transportation cost

            BigDecimal transportationCost =
                    BigDecimal.valueOf(
                            price.getRoadDistanceKm()
                    )

                    .multiply(BigDecimal.valueOf(2))

                    .multiply(costPerKm)

                    .setScale(
                            2,
                            RoundingMode.HALF_UP
                    );


            // 6. Calculate estimated net revenue

            BigDecimal netRevenue =
                    grossRevenue.subtract(
                            transportationCost
                    );


            // 7. Build recommendation DTO

            MandiRecommendationDto recommendation =
                    MandiRecommendationDto.builder()

                            .mandiId(price.getMandiId())

                            .marketName(price.getMarketName())

                            .district(price.getDistrict())

                            .state(price.getState())

                            .latitude(price.getLatitude())

                            .longitude(price.getLongitude())

                            .commodity(price.getCommodity())

                            .variety(price.getVariety())

                            .grade(price.getGrade())

                            .modalPrice(price.getModalPrice())

                            .arrivalDate(price.getArrivalDate())

                            .roadDistanceKm(
                                    price.getRoadDistanceKm()
                            )

                            .travelDurationMinutes(
                                    price.getTravelDurationMinutes()
                            )

                            .quantity(quantity)

                            .costPerKm(costPerKm)

                            .grossRevenue(grossRevenue)

                            .transportationCost(
                                    transportationCost
                            )

                            .netRevenue(netRevenue)

                            .build();


            recommendations.add(recommendation);
        }


        // 8. Sort by highest net revenue

        recommendations.sort(

                Comparator.comparing(
                        MandiRecommendationDto::getNetRevenue
                )

                .reversed()

                .thenComparing(
                        MandiRecommendationDto::getRoadDistanceKm
                )

                .thenComparing(
                        MandiRecommendationDto::getMandiId
                )
        );


        // 9. Assign ranks

        for (int i = 0; i < recommendations.size(); i++) {

            MandiRecommendationDto recommendation =
                    recommendations.get(i);

            recommendation.setRank(i + 1);

            recommendation.setRecommended(
                    i == 0
                    && recommendation.getNetRevenue().signum() > 0
            );
        }


        log.info(
                "Generated {} recommendations for {}",
                recommendations.size(),
                commodity
        );
        
       
        return recommendations;
    }
}
