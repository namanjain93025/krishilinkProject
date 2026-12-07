package com.smart_mandi.config;


import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    @Value("${api.dharun.base-url}")
    private String baseUrl;

    @Value("${api.connect-timeout}")
    private int connectTimeout;

    @Value("${api.read-timeout}")
    private int readTimeout;

    @Value("${api.agmarknet.base-url}")
    private String agmarknetBaseUrl;
    
    @Value("${api.nominatim.base-url}")
    private String nominatimBaseUrl;

    @Value("${api.nominatim.user-agent}")
    private String nominatimUserAgent;
    
    @Value("${api.osrm.base-url}")
    private String osrmBaseUrl;
    
    @Bean("dharunRestClient")
    public RestClient dharunRestClient() {

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(connectTimeout);
        factory.setReadTimeout(readTimeout);

        return RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .build();
    }
    @Bean("osrmRestClient")
    public RestClient osrmRestClient() {

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(connectTimeout);

        factory.setReadTimeout(readTimeout);

        return RestClient.builder()

                .baseUrl(osrmBaseUrl)

                .requestFactory(factory)

                .build();
    }
    
    @Bean("agmarknetRestClient")
    public RestClient agmarknetRestClient() {

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(connectTimeout);

        factory.setReadTimeout(readTimeout);

        return RestClient.builder()
                .baseUrl(agmarknetBaseUrl)
                .requestFactory(factory)
                .build();
    }
    
    @Bean("nominatimRestClient")
    public RestClient nominatimRestClient() {

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(connectTimeout);

        factory.setReadTimeout(readTimeout);

        return RestClient.builder()

                .baseUrl(nominatimBaseUrl)

                .defaultHeader(
                        "User-Agent",
                        nominatimUserAgent
                )

                .requestFactory(factory)

                .build();
    }
}