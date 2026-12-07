package com.smart_mandi.client;

import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.dto.NearbyMandiPriceDto;
import com.smart_mandi.dto.external.OsrmRouteResponse;
import com.smart_mandi.dto.external.OsrmRouteResponse.Route;
import com.smart_mandi.dto.external.OsrmTableResponse;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class OsrmApiClient {

    private final RestClient restClient;

    public OsrmApiClient(
            @Qualifier("osrmRestClient")
            RestClient restClient) {

        this.restClient = restClient;
    }


    public OsrmTableResponse getRoadDistances(

            double farmerLatitude,

            double farmerLongitude,

            List<NearbyMandiPriceDto> mandis) {

        if (mandis.isEmpty()) {

            throw new IllegalArgumentException(
                    "Destination list cannot be empty"
            );
        }
        

        // 1. Add farmer coordinates

        StringBuilder coordinates = new StringBuilder();

        coordinates.append(farmerLongitude)
                   .append(",")
                   .append(farmerLatitude);


        // 2. Add mandi coordinates

        for (NearbyMandiPriceDto mandi : mandis) {

            coordinates.append(";")
                       .append(mandi.getLongitude())
                       .append(",")
                       .append(mandi.getLatitude());
        }


        // 3. Generate destination indexes

        String destinations = IntStream

                .rangeClosed(1, mandis.size())

                .mapToObj(String::valueOf)

                .collect(Collectors.joining(";"));


        log.info(
                "Fetching road distances for {} mandis",
                mandis.size()
        );


        // 4. Call OSRM Table API

        OsrmTableResponse response = restClient.get()

                .uri(uriBuilder -> uriBuilder

                        .path("/table/v1/driving/")

                        .path(coordinates.toString())

                        .queryParam("sources", "0")

                        .queryParam(
                                "destinations",
                                destinations
                        )

                        .queryParam(
                                "annotations",
                                "distance,duration"
                        )

                        .build()
                )

                .retrieve()

                .body(OsrmTableResponse.class);
        log.info("OSRM response: {}", response.toString());

        // 5. Validate response

        if (response == null

                || !"Ok".equals(response.getCode())

                || response.getDistances() == null

                || response.getDurations() == null

                || response.getDistances().size() != 1

                || response.getDurations().size() != 1

                || response.getDistances().get(0) == null

                || response.getDurations().get(0) == null

                || response.getDistances().get(0).size()
                   != mandis.size()

                || response.getDurations().get(0).size()
                   != mandis.size()) {

            throw new IllegalStateException(
                    "Invalid OSRM response"
            );
        }

        return response;
    }
    
    public OsrmRouteResponse.Route getRoute(

            double farmerLatitude,

            double farmerLongitude,

            double mandiLatitude,

            double mandiLongitude) {


        // 1. Build coordinates

        String coordinates = farmerLongitude + ","
                + farmerLatitude + ";"
                + mandiLongitude + ","
                + mandiLatitude;


        // 2. Call OSRM Route API

        OsrmRouteResponse response;

        try {

            response = restClient.get()

                    .uri(uriBuilder -> uriBuilder

                            .path("/route/v1/driving/")

                            .path(coordinates)

                            .queryParam("overview", "full")

                            .queryParam("geometries", "geojson")

                            .queryParam("steps", false)

                            .build()
                    )

                    .retrieve()

                    .body(OsrmRouteResponse.class);

        } catch (RestClientResponseException e) {

            // OSRM may return HTTP 400 for NoRoute

            try {

                OsrmRouteResponse error =
                        e.getResponseBodyAs(
                                OsrmRouteResponse.class
                        );

                if (error != null
                        && "NoRoute".equals(error.getCode())) {

                    throw new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "No driving route found"
                    );
                }

            } catch (RestClientException ignored) {
                // Error response could not be decoded
            }

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Routing service returned an error"
            );

        } catch (RestClientException e) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Routing service is unavailable"
            );
        }


        // 3. Validate response

        if (response != null
                && "NoRoute".equals(response.getCode())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "No driving route found"
            );
        }

        if (response == null

                || !"Ok".equals(response.getCode())

                || response.getRoutes() == null

                || response.getRoutes().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Invalid OSRM route response"
            );
        }


        // 4. Retrieve first route

        OsrmRouteResponse.Route route =
                response.getRoutes().get(0);


        if (route == null

                || route.getDistance() == null

                || route.getDuration() == null

                || route.getGeometry() == null

                || route.getGeometry().getCoordinates() == null

                || route.getGeometry().getCoordinates().size() < 2) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Incomplete route information"
            );
        }

        return route;
    }


//	public Route getRoute(double latitude, double longitude, Double latitude2, Double longitude2) {
//		// TODO Auto-generated method stub
//		return null;
//	}

}
