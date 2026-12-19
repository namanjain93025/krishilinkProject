package com.smart_mandi.dto.external;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import lombok.Getter;
import lombok.Setter;

import java.util.List;
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class MandiApiResponse {

    private List<MandiPriceDto> data;

    private Meta meta;

    public MandiApiResponse() {
    }

    public MandiApiResponse(List<MandiPriceDto> data) {
        this.data = data;
    }

    @Getter
    @Setter
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Meta {
        private Integer total;
    }
}