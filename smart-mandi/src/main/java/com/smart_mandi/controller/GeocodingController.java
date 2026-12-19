package com.smart_mandi.controller;


import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.smart_mandi.dto.external.NominatimResponse;
import com.smart_mandi.entity.Mandi;
import com.smart_mandi.service.MandiGeocodingService;

import lombok.RequiredArgsConstructor;

@RestController
@PreAuthorize("hasRole('ADMIN')")
@RequestMapping("/api/geocoding")
@RequiredArgsConstructor
public class GeocodingController {

    private final MandiGeocodingService geocodingService;


    @GetMapping("/pending")
    public List<Mandi> getPendingMandis() {

        return geocodingService.getPendingMandis();
    }


    @GetMapping("/{mandiId}/search")
    public List<NominatimResponse> searchMandi(
            @PathVariable Long mandiId) {

        return geocodingService.searchMandi(mandiId);
    }


    @PutMapping("/{mandiId}")
    public Mandi saveCoordinates(

            @PathVariable Long mandiId,

            @RequestParam double latitude,

            @RequestParam double longitude) {

        return geocodingService.saveCoordinates(
                mandiId,
                latitude,
                longitude
        );
    }
}
