package com.smart_mandi.controller;


import java.math.BigDecimal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smart_mandi.dto.MandiRecommendationDto;
import com.smart_mandi.service.MandiRecommendationService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
public class MandiRecommendationController {

    private final MandiRecommendationService
            recommendationService;


    @GetMapping
    public List<MandiRecommendationDto> recommendMandis(

            @RequestParam double latitude,

            @RequestParam double longitude,

            @RequestParam(defaultValue = "100")
            double radius,

            @RequestParam String commodity,

            @RequestParam String variety,

            @RequestParam String grade,

            @RequestParam BigDecimal quantity,

            @RequestParam BigDecimal costPerKm) {

        return recommendationService.recommendMandis(

                latitude,
                longitude,
                radius,
                commodity,
                variety,
                grade,
                quantity,
                costPerKm
        );
    }
}
