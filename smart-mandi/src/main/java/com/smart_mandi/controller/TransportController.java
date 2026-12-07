package com.smart_mandi.controller;

import java.math.BigDecimal;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smart_mandi.dto.TransportOptionsResponse;
import com.smart_mandi.service.TransportService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/transport")
@RequiredArgsConstructor
public class TransportController {

    private final TransportService transportService;

    @GetMapping("/options")
    public TransportOptionsResponse getTransportOptions(

            @RequestParam double latitude,

            @RequestParam double longitude,

            @RequestParam Long mandiId,

            @RequestParam BigDecimal quantity,

            @RequestParam(defaultValue = "50") double radius,

            @RequestParam(required = false) String vehicleType) {

        return transportService.findTransportOptions(
                latitude,
                longitude,
                mandiId,
                quantity,
                radius,
                vehicleType
        );
    }
}
