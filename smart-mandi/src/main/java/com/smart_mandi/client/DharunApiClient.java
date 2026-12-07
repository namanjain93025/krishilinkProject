package com.smart_mandi.client;

import com.smart_mandi.dto.external.MandiApiResponse;
import com.smart_mandi.dto.external.MandiPriceDto;

import lombok.extern.slf4j.Slf4j;

import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;

@Component
@Slf4j
public class DharunApiClient {

    private final RestClient restClient;

    @Value("${api.dharun.mandi-endpoint}")
    private String endpoint;

    @Value("${api.dharun.limit}")
    private int limit;

    public DharunApiClient(
            @Qualifier("dharunRestClient")
            RestClient restClient) {

        this.restClient = restClient;
    }

    @CircuitBreaker(name = "dharunApi")
    public List<MandiPriceDto> fetchPrices (
          
    		String state,
            String district,
            String commodity,
            LocalDate date) {

        log.info(
                "Fetching mandi prices: state={}, district={}, " +
                "commodity={}, date={}",
                state, district, commodity, date
        );

        try {

             @Nullable
			MandiApiResponse response = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path(endpoint)
                            .queryParamIfPresent(
                                    "state",
                                    optionalString(state)
                            )
                            .queryParamIfPresent(
                                    "district",
                                    optionalString(district)
                            )
                            .queryParamIfPresent(
                                    "commodity",
                                    optionalString(commodity)
                            )
                            .queryParamIfPresent(
                                    "date",
                                    Optional.ofNullable(date)
                            )
                            .queryParam("limit", limit)
                            .build()
                    )
                    .retrieve()
                    .body(MandiApiResponse.class);

            if (response == null || response.getData() == null) {
                throw new IllegalStateException(
                        "Invalid response from Dharun API"
                );
            }

            List<MandiPriceDto> records = response.getData();

            log.info("Fetched {} records", records.size());

            if (records.size() >= limit) {
                log.warn(
                        "Response reached API limit. " +
                        "Data may be incomplete."
                );
            }

            return records;

        } catch (RestClientException e) {

            log.error("Failed to fetch mandi prices", e);

            throw new IllegalStateException(
                    "Unable to fetch mandi prices", e
            );
        }
    }

    private Optional<String> optionalString(String value) {

        return Optional.ofNullable(value)
                .map(String::trim)
                .filter(v -> !v.isEmpty());
    }
}


//import com.smart_mandi.dto.external.MandiApiResponse;
//import com.smart_mandi.dto.external.MandiPriceDto;
//
//import org.slf4j.Logger;
//import org.slf4j.LoggerFactory;
//
//import org.springframework.beans.factory.annotation.Qualifier;
//import org.springframework.beans.factory.annotation.Value;
//import org.springframework.stereotype.Component;
//import org.springframework.web.client.RestClient;
//import org.springframework.web.client.RestClientException;
//
//import java.time.LocalDate;
//import java.util.List;
//import java.util.Optional;




//@Component
//public class DharunApiClient {
//
//    private static final Logger log =
//            LoggerFactory.getLogger(DharunApiClient.class);
//
//    private final RestClient restClient;
//    private final String endpoint;
//    private final int limit;
//
//    public DharunApiClient(
//            @Qualifier("dharunRestClient")
//            RestClient restClient,
//
//            @Value("${api.dharun.mandi-endpoint}")
//            String endpoint,
//
//            @Value("${api.dharun.limit}")
//            int limit) {
//
//        this.restClient = restClient;
//        this.endpoint = endpoint;
//
//        if (limit < 1 || limit > 1000) {
//            throw new IllegalArgumentException(
//                    "API limit must be between 1 and 1000"
//            );
//        }
//
//        this.limit = limit;
//    }
//
//    public List<MandiPriceDto> fetchPrices(
//            String state,
//            String district,
//            String market,
//            String commodity,
//            LocalDate date) {
//
//        log.info(
//                "Fetching prices: state={}, district={}, " +
//                "market={}, commodity={}, date={}",
//                state, district, market, commodity, date
//        );
//
//        MandiApiResponse response;
//
//        try {
//
//            response = restClient.get()
//                    .uri(uriBuilder -> uriBuilder
//                            .path(endpoint)
//                            .queryParamIfPresent(
//                                    "state",
//                                    optionalString(state)
//                            )
//                            .queryParamIfPresent(
//                                    "district",
//                                    optionalString(district)
//                            )
//                            .queryParamIfPresent(
//                                    "market",
//                                    optionalString(market)
//                            )
//                            .queryParamIfPresent(
//                                    "commodity",
//                                    optionalString(commodity)
//                            )
//                            .queryParamIfPresent(
//                                    "date",
//                                    Optional.ofNullable(date)
//                                            .map(LocalDate::toString)
//                            )
//                            .queryParam("limit", limit)
//                            .build()
//                    )
//                    .retrieve()
//                    .body(MandiApiResponse.class);}
//             catch (RestClientException e) {
//
//            log.error("Dharun API request failed", e);
//
//            throw new IllegalStateException(
//             "Unable to fetch mandi prices", e
//            );
//        }
//
//        if (response == null || response.getData() == null) {
//            throw new IllegalStateException(
//                    "Invalid response from Dharun API"
//            );
//        }
//
//        List<MandiPriceDto> records = response.getData();
//
//        log.info(
//                "Fetched {} mandi price records",
//                records.size()
//        );
//
//        if (records.size() >= limit) {
//
//            log.warn(
//                    "API response reached the limit of {}. " +
//                    "Records may be incomplete.",
//                    limit
//            );
//        }
//
//        return records;
//    }
//
//    private Optional<String> optionalString(String value) {
//
//        return Optional.ofNullable(value)
//                .map(String::trim)
//                .filter(v -> !v.isEmpty());
//    }
//}