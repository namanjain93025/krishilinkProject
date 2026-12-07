package com.smart_mandi.service;


import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.client.OsrmApiClient;
import com.smart_mandi.dto.MandiRouteDto;
import com.smart_mandi.dto.external.OsrmRouteResponse;
import com.smart_mandi.entity.Mandi;
import com.smart_mandi.repository.MandiRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MandiRouteService {

    private final MandiRepository mandiRepository;

    private final OsrmApiClient osrmApiClient;


    public MandiRouteDto getMandiRoute(

            Long mandiId,

            double latitude,

            double longitude) {


        // 1. Validate farmer coordinates

        if (!Double.isFinite(latitude)

                || !Double.isFinite(longitude)

                || latitude < -90

                || latitude > 90

                || longitude < -180

                || longitude > 180) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid farmer coordinates"
            );
        }


        // 2. Find mandi

        Mandi mandi = mandiRepository

                .findById(mandiId)

                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Mandi not found"
                        )
                );


        // 3. Check mandi coordinates

        if (mandi.getLatitude() == null

                || mandi.getLongitude() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mandi coordinates are unavailable"
            );
        }


        // 4. Retrieve road route

        OsrmRouteResponse.Route route =
                osrmApiClient.getRoute(

                        latitude,

                        longitude,

                        mandi.getLatitude(),

                        mandi.getLongitude()
                );


        // 5. Build frontend response

        return MandiRouteDto.builder()

                .mandiId(mandi.getId())

                .marketName(mandi.getMarketName())

                .latitude(mandi.getLatitude())

                .longitude(mandi.getLongitude())

                .roadDistanceKm(
                        route.getDistance() / 1000.0
                )

                .travelDurationMinutes(
                        route.getDuration() / 60.0
                )

                .coordinates(
                        route.getGeometry().getCoordinates()
                )

                .build();
    }
}
