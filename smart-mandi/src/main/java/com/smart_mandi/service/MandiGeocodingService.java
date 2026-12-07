package com.smart_mandi.service;


import java.util.List;

import org.springframework.stereotype.Service;

import com.smart_mandi.client.NominatimApiClient;
import com.smart_mandi.dto.external.NominatimResponse;
import com.smart_mandi.entity.Mandi;
import com.smart_mandi.repository.MandiRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class MandiGeocodingService {

    private final NominatimApiClient nominatimApiClient;

    private final MandiRepository mandiRepository;


    // Search for mandi coordinates

    public List<NominatimResponse> searchMandi(Long mandiId) {

        Mandi mandi = findMandi(mandiId);

        return nominatimApiClient.search(

                mandi.getMarketName(),

                mandi.getDistrict(),

                mandi.getState()
        );
    }


    // Save verified coordinates

    public Mandi saveCoordinates(
            Long mandiId,
            double latitude,
            double longitude) {

        if (!Double.isFinite(latitude)
                || latitude < -90
                || latitude > 90) {

            throw new IllegalArgumentException(
                    "Invalid latitude"
            );
        }

        if (!Double.isFinite(longitude)
                || longitude < -180
                || longitude > 180) {

            throw new IllegalArgumentException(
                    "Invalid longitude"
            );
        }

        Mandi mandi = findMandi(mandiId);

        mandi.setLatitude(latitude);

        mandi.setLongitude(longitude);

        Mandi updatedMandi = mandiRepository.save(mandi);

        log.info(
                "Coordinates saved for {}: {}, {}",
                mandi.getMarketName(),
                latitude,
                longitude
        );

        return updatedMandi;
    }


    // Find mandis without coordinates

    public List<Mandi> getPendingMandis() {

        return mandiRepository
                .findByLatitudeIsNullOrLongitudeIsNull();
    }


    private Mandi findMandi(Long mandiId) {

        return mandiRepository.findById(mandiId)

                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Mandi not found: " + mandiId
                        )
                );
    }
}
