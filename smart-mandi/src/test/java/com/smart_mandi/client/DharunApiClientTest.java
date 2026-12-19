package com.smart_mandi.client;

import com.smart_mandi.dto.external.DharunFetchResult;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.client.ExpectedCount.once;
import static org.springframework.test.web.client.ExpectedCount.times;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class DharunApiClientTest {

    private MockRestServiceServer server;
    private DharunApiClient client;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder().baseUrl("https://api.dharun.dev");
        server = MockRestServiceServer.bindTo(builder).build();
        client = new DharunApiClient(builder.build());
        ReflectionTestUtils.setField(client, "endpoint", "/v1/mandi");
        ReflectionTestUtils.setField(client, "limit", 1000);
        ReflectionTestUtils.setField(client, "maxRetries", 3);
        ReflectionTestUtils.setField(client, "retryBackoffMs", 10L);
    }

    @Test
    void fetchPricesWithMeta_detectsTruncationWhenMetaTotalExceedsReturned() {
        String body = """
                {
                  "data": [
                    {
                      "date": "2026-12-08",
                      "state": "Madhya Pradesh",
                      "district": "Indore",
                      "market": "Indore APMC",
                      "commodity": "Wheat",
                      "variety": "Wheat",
                      "grade": "FAQ",
                      "min_price": 2500,
                      "max_price": 2700,
                      "modal_price": 2600
                    }
                  ],
                  "meta": { "total": 1200 }
                }
                """;

        server.expect(once(), requestTo("https://api.dharun.dev/v1/mandi?state=Madhya%20Pradesh&district=Indore&date=2026-12-08&limit=1000"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess(body, MediaType.APPLICATION_JSON));

        DharunFetchResult result = client.fetchPricesWithMeta(
                "Madhya Pradesh", "Indore", null, LocalDate.of(2026, 12, 8)
        );

        assertEquals(1, result.records().size());
        assertEquals(1200, result.total());
        assertTrue(result.truncated());
        server.verify();
    }

    @Test
    void fetchPricesWithMeta_retriesOn429AndSucceeds() {
        String body = """
                {
                  "data": [],
                  "meta": { "total": 0 }
                }
                """;

        server.expect(once(), requestTo("https://api.dharun.dev/v1/mandi?state=Madhya%20Pradesh&district=Indore&date=2026-12-08&limit=1000"))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));
        server.expect(once(), requestTo("https://api.dharun.dev/v1/mandi?state=Madhya%20Pradesh&district=Indore&date=2026-12-08&limit=1000"))
                .andRespond(withSuccess(body, MediaType.APPLICATION_JSON));

        DharunFetchResult result = client.fetchPricesWithMeta(
                "Madhya Pradesh", "Indore", null, LocalDate.of(2026, 12, 8)
        );

        assertTrue(result.records().isEmpty());
        assertFalse(result.truncated());
        server.verify();
    }

    @Test
    void fetchPricesWithMeta_doesNotRetryPermanent400Error() {
        server.expect(once(), requestTo("https://api.dharun.dev/v1/mandi?state=Madhya%20Pradesh&district=Indore&date=2026-12-08&limit=1000"))
                .andRespond(withBadRequest());

        IllegalStateException ex = assertThrows(
                IllegalStateException.class,
                () -> client.fetchPricesWithMeta("Madhya Pradesh", "Indore", null, LocalDate.of(2026, 12, 8))
        );

        assertTrue(ex.getMessage().contains("Permanent HTTP 400"));
        server.verify();
    }

    @Test
    void fetchPricesWithMeta_retries5xxUpToMaxRetriesThenFails() {
        server.expect(times(3), requestTo("https://api.dharun.dev/v1/mandi?state=Madhya%20Pradesh&district=Indore&date=2026-12-08&limit=1000"))
                .andRespond(withServerError());

        assertThrows(
                IllegalStateException.class,
                () -> client.fetchPricesWithMeta("Madhya Pradesh", "Indore", null, LocalDate.of(2026, 12, 8))
        );

        server.verify();
    }
}
