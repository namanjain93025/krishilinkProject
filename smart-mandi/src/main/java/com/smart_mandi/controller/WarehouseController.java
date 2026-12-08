package com.smart_mandi.controller;

import java.math.BigDecimal;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smart_mandi.dto.WarehouseSearchResponse;
import com.smart_mandi.service.WarehouseService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/warehouses")
@RequiredArgsConstructor
public class WarehouseController {

    private final WarehouseService warehouseService;

    @GetMapping("/nearby")
    public WarehouseSearchResponse getNearbyWarehouses(

            @RequestParam double latitude,

            @RequestParam double longitude,

            @RequestParam String commodity,

            @RequestParam BigDecimal quantity,

            @RequestParam(defaultValue = "7") int days,

            @RequestParam(defaultValue = "50") double radius,

            @RequestParam(required = false) String warehouseType) {

        return warehouseService.findNearbyWarehouses(
                latitude,
                longitude,
                commodity,
                quantity,
                days,
                radius,
                warehouseType
        );
    }
}
