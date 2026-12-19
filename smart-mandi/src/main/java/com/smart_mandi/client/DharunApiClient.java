package com.smart_mandi.client;

import com.smart_mandi.dto.external.DharunFetchResult;
import com.smart_mandi.dto.external.MandiApiResponse;
import com.smart_mandi.dto.external.MandiPriceDto;

import lombok.extern.slf4j.Slf4j;

import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;

@Component
@Slf4j
public class DharunApiClient {

    private static final long MAX_RETRY_AFTER_MS = 10_000L;

    private final RestClient restClient;

    @Value("${api.dharun.mandi-endpoint}")
    private String endpoint;

    @Value("${api.dharun.limit}")
    private int limit;

    @Value("${api.dharun.max-retries:3}")
    private int maxRetries;

    @Value("${api.dharun.retry-backoff-ms:1000}")
    private long retryBackoffMs;

    public DharunApiClient(
            @Qualifier("dharunRestClient")
            RestClient restClient) {

        this.restClient = restClient;
    }

    @CircuitBreaker(name = "dharunApi")
    public List<MandiPriceDto> fetchPrices(
            String state,
            String district,
            String commodity,
            LocalDate date) {

        return executeFetch(state, district, commodity, date).records();
    }

    @CircuitBreaker(name = "dharunApi")
    public DharunFetchResult fetchPricesWithMeta(
            String state,
            String district,
            String commodity,
            LocalDate date) {

        return executeFetch(state, district, commodity, date);
    }

    private DharunFetchResult executeFetch(
            String state,
            String district,
            String commodity,
            LocalDate date) {

        log.info(
                "Fetching Dharun mandi prices: state={}, district={}, commodity={}, date={}",
                state, district, commodity, date
        );

        int attempts = Math.max(1, maxRetries);
        RestClientException lastException = null;

        for (int attempt = 1; attempt <= attempts; attempt++) {
            try {
                @Nullable
                MandiApiResponse response = restClient.get()
                        .uri(uriBuilder -> uriBuilder
                                .path(endpoint)
                                .queryParamIfPresent("state", optionalString(state))
                                .queryParamIfPresent("district", optionalString(district))
                                .queryParamIfPresent("commodity", optionalString(commodity))
                                .queryParamIfPresent("date", Optional.ofNullable(date))
                                .queryParam("limit", limit)
                                .build()
                        )
                        .retrieve()
                        .body(MandiApiResponse.class);

                if (response == null || response.getData() == null) {
                    throw new IllegalStateException("Invalid response from Dharun API");
                }

                List<MandiPriceDto> records = response.getData();
                Integer total = response.getMeta() != null ? response.getMeta().getTotal() : null;
                boolean truncated = records.size() >= limit
                        || (total != null && total > records.size());

                log.info("Fetched {} records from Dharun API (total={})", records.size(), total);

                if (truncated) {
                    log.warn(
                            "Dharun API response may be truncated: returned={}, limit={}, metaTotal={}, state={}, district={}, date={}",
                            records.size(), limit, total, state, district, date
                    );
                }

                return new DharunFetchResult(records, total, truncated);

            } catch (HttpClientErrorException e) {
                HttpStatusCode status = e.getStatusCode();
                if (!isRetryableClientStatus(status)) {
                    log.error(
                            "Permanent HTTP {} error from Dharun API for state={}, district={}, date={}",
                            status.value(), state, district, date
                    );
                    throw new IllegalStateException(
                            "Permanent HTTP " + status.value() + " error from Dharun API", e
                    );
                }
                lastException = e;
                if (attempt < attempts) {
                    long delayMs = resolveRetryDelayMs(e.getResponseHeaders(), attempt);
                    log.warn(
                            "Dharun API rate-limited/timeout (HTTP {}), retrying attempt {}/{} after {} ms",
                            status.value(), attempt + 1, attempts, delayMs
                    );
                    sleepQuietly(delayMs);
                }
            } catch (HttpServerErrorException | ResourceAccessException e) {
                lastException = e;
                if (attempt < attempts) {
                    long delayMs = computeBackoffMs(attempt);
                    log.warn(
                            "Transient Dharun API error ({}), retrying attempt {}/{} after {} ms",
                            e.getClass().getSimpleName(), attempt + 1, attempts, delayMs
                    );
                    sleepQuietly(delayMs);
                }
            } catch (RestClientException e) {
                log.error(
                        "Dharun API request failed ({}) for state={}, district={}, date={}",
                        e.getClass().getSimpleName(), state, district, date
                );
                throw new IllegalStateException("Unable to fetch mandi prices", e);
            }
        }

        log.error(
                "Dharun API failed after {} attempts ({}) for state={}, district={}, date={}",
                attempts,
                lastException != null ? lastException.getClass().getSimpleName() : "Unknown",
                state, district, date
        );
        throw new IllegalStateException("Unable to fetch mandi prices", lastException);
    }

    private boolean isRetryableClientStatus(HttpStatusCode status) {
        int code = status.value();
        return code == 429 || code == 408;
    }

    private long resolveRetryDelayMs(@Nullable HttpHeaders headers, int attempt) {
        if (headers != null) {
            String retryAfter = headers.getFirst(HttpHeaders.RETRY_AFTER);
            if (retryAfter != null) {
                try {
                    long seconds = Long.parseLong(retryAfter.trim());
                    if (seconds > 0) {
                        return Math.min(seconds * 1000L, MAX_RETRY_AFTER_MS);
                    }
                } catch (NumberFormatException ignored) {
                    // Fall back to exponential backoff when Retry-After is not numeric seconds.
                }
            }
        }
        return computeBackoffMs(attempt);
    }

    private long computeBackoffMs(int attempt) {
        long base = Math.max(100L, retryBackoffMs);
        return Math.min(base * (1L << (attempt - 1)), MAX_RETRY_AFTER_MS);
    }

    private void sleepQuietly(long delayMs) {
        if (delayMs <= 0) {
            return;
        }
        try {
            Thread.sleep(delayMs);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while waiting to retry Dharun API", e);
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