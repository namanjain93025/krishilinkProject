package com.smart_mandi.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smart_mandi.dto.ForecastRequest;
import com.smart_mandi.dto.ForecastResponse;
import com.smart_mandi.service.PriceForecastService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/forecast")
@RequiredArgsConstructor
public class ForecastController {

    private final PriceForecastService priceForecastService;

    @GetMapping
    public ForecastResponse getForecast(

            @RequestParam Long mandiId,

            @RequestParam String commodity,

            @RequestParam String variety,

            @RequestParam(defaultValue = "7") int days) {

        ForecastRequest request = ForecastRequest.builder()

                .mandiId(mandiId)

                .commodity(commodity)

                .variety(variety)

                .days(days)

                .build();

        return priceForecastService.getForecast(request);
    }
}