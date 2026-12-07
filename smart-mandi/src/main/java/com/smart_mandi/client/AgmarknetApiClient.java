package com.smart_mandi.client;


import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.smart_mandi.dto.external.AgmarknetApiResponse;
import com.smart_mandi.dto.external.MandiPriceDto;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class  AgmarknetApiClient  {

    private final RestClient restClient;

    @Value("${api.agmarknet.endpoint}")
    private String endpoint;

    @Value("${api.agmarknet.api-key}")
    private String apiKey;

    @Value("${api.agmarknet.limit}")
    private int limit;

    public AgmarknetApiClient(
            @Qualifier("agmarknetRestClient")
            RestClient restClient) {

        this.restClient = restClient;
    }


    // Fetch a single page

    public AgmarknetApiResponse fetchPage(
            String state, int offset) {

        log.info(
                "Fetching AGMARKNET prices: state={}, offset={}",
                state, offset
        );

        AgmarknetApiResponse response = restClient.get()

                .uri(uriBuilder -> uriBuilder

                        .path(endpoint)

                        .queryParam("api-key", apiKey)

                        .queryParam("format", "json")

                        .queryParam("filters[state.keyword]", state)

                        .queryParam("limit", limit)

                        .queryParam("offset", offset)

                        .build()
                )

                .retrieve()

                .body(AgmarknetApiResponse.class);


        if (response == null
                || response.getRecords() == null
                || !"ok".equalsIgnoreCase(response.getStatus())) {

            throw new IllegalStateException(
                    "Invalid AGMARKNET API response"
            );
        }

        return response;
    }


    // Fetch all available records for a state

    public List<MandiPriceDto> fetchPrices(String state) {

        List<MandiPriceDto> allRecords = new ArrayList<>();

        int offset = 0;

        while (true) {

            AgmarknetApiResponse response =
                    fetchPage(state, offset);

            List<MandiPriceDto> records =
                    response.getRecords();

            if (records.isEmpty()) {

                if (response.getTotal() != null
                        && offset < response.getTotal()) {

                    throw new IllegalStateException(
                            "Incomplete AGMARKNET pagination"
                    );
                }

                break;
            }

            allRecords.addAll(records);

            offset += records.size();

            log.info(
                    "Fetched {} records, total collected: {}",
                    records.size(),
                    allRecords.size()
            );

            if (response.getTotal() != null
                    && offset >= response.getTotal()) {

                break;
            }
        }

        log.info(
                "Total AGMARKNET records fetched for {}: {}",
                state,
                allRecords.size()
        );

        return allRecords;
    }
}
