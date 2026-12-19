package com.smart_mandi.controller;


import java.util.List;

import org.springframework.context.annotation.Profile;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smart_mandi.client.AgmarknetApiClient;
import com.smart_mandi.dto.external.MandiPriceDto;
import com.smart_mandi.dto.external.AgmarknetApiResponse;

import lombok.RequiredArgsConstructor;

@RestController
@Profile("!prod")
@PreAuthorize("hasRole('ADMIN')")
@RequestMapping("/api/test/agmarknet")
@RequiredArgsConstructor
public class AgmarknetTestController {

    private final AgmarknetApiClient agmarknetApiClient;

    @GetMapping("/page")
    public AgmarknetApiResponse fetchPage(
            @RequestParam String state,
            @RequestParam(defaultValue = "0") int offset) {

        return agmarknetApiClient.fetchPage(state, offset);
    }

    @GetMapping
    public List<MandiPriceDto> fetchPrices(
            @RequestParam String state) {

        return agmarknetApiClient.fetchPrices(state);
    }
}