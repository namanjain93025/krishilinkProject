package com.smart_mandi.controller;


import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.smart_mandi.dto.MandiRouteDto;
import com.smart_mandi.dto.NearbyMandiDto;
import com.smart_mandi.dto.NearbyMandiPriceDto;
import com.smart_mandi.service.MandiRouteService;
import com.smart_mandi.service.NearbyMandiService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/mandis")
@RequiredArgsConstructor
public class MandiController {

    private final NearbyMandiService nearbyMandiService;
    
    private final MandiRouteService mandiRouteService;

    @GetMapping("/nearby")
    public List<NearbyMandiDto> findNearbyMandis(

            @RequestParam double latitude,

            @RequestParam double longitude,

            @RequestParam(defaultValue = "100")
            double radius) {

        return nearbyMandiService.findNearbyMandis(
                latitude,
                longitude,
                radius
        );
    }
    
    @GetMapping("/nearby/prices")
    public List<NearbyMandiPriceDto> findNearbyMandiPrices(

            @RequestParam double latitude,

            @RequestParam double longitude,

            @RequestParam(defaultValue = "100")
            double radius,

            @RequestParam String commodity) {

        return nearbyMandiService.findNearbyMandiPrices(

                latitude,

                longitude,

                radius,

                commodity
        );
        
        
    }
    @GetMapping("/nearby/road-prices")
    public List<NearbyMandiPriceDto> findNearbyMandiRoadPrices(

            @RequestParam double latitude,

            @RequestParam double longitude,

            @RequestParam(defaultValue = "100")
            double radius,

            @RequestParam String commodity) {

        return nearbyMandiService.findNearbyMandiRoadPrices(

                latitude,

                longitude,

                radius,

                commodity
        );
    }
    
    @GetMapping("/{mandiId}/route")
    public MandiRouteDto getMandiRoute(

            @PathVariable Long mandiId,

            @RequestParam double latitude,

            @RequestParam double longitude) {

        return mandiRouteService.getMandiRoute(

                mandiId,

                latitude,

                longitude
        );
    }
}
