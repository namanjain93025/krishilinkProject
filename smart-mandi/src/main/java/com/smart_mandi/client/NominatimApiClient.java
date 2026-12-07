package com.smart_mandi.client;



import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.smart_mandi.dto.external.NominatimResponse;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class NominatimApiClient {

    private final RestClient restClient;

    public NominatimApiClient(
            @Qualifier("nominatimRestClient")
            RestClient restClient) {

        this.restClient = restClient;
    }

    public synchronized List<NominatimResponse> search(
            String market,
            String district,
            String state) {

//        String query = market + ", "
//                + district + ", "
//                + state + ", India";
//    	String cleanMarket = market
//    	        .replaceAll("(?i)\\bAPMC\\b", "")
//    	        .replaceAll("(?i)\\bMandi\\b", "")
//    	        .replaceAll("\\s+", " ")
//    	        .trim();
//
//    	String query = cleanMarket + ", "
//    	        + district + ", "
//    	        + state + ", India";
    	String cleanMarket = market

    	        // Remove content inside parentheses
    	        .replaceAll("\\([^)]*\\)", "")

    	        // Remove APMC
    	        .replaceAll("(?i)\\bAPMC\\b", "")

    	        // Remove Mandi
    	        .replaceAll("(?i)\\bMandi\\b", "")

    	        // Remove extra spaces
    	        .replaceAll("\\s+", " ")

    	        .trim();

    	String query;

    	if (cleanMarket.equalsIgnoreCase(district)) {

    	    query = cleanMarket + ", "
    	            + state + ", India";

    	} else {

    	    query = cleanMarket + ", "
    	            + district + ", "
    	            + state + ", India";
    	}

    	log.info("Geocoding query: {}", query);

        try {

            NominatimResponse[] response =
                    restClient.get()

                    .uri(uriBuilder -> uriBuilder

                            .path("/search")

                            .queryParam("q", query)

                            .queryParam("format", "json")

                            .queryParam("limit", 3)

                            .queryParam("countrycodes", "in")

                            .build()
                    )

                    .retrieve()

                    .body(NominatimResponse[].class);

            return response == null
                    ? List.of()
                    : Arrays.asList(response);

        } finally {

            // Respect the public API rate limit

            try {

                Thread.sleep(1100);

            } catch (InterruptedException e) {

                Thread.currentThread().interrupt();
            }
        }
    }
}
