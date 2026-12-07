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

    public MandiApiResponse() {
    }

    public MandiApiResponse(List<MandiPriceDto> data) {
        this.data = data;
    }

//    public List<MandiPriceDto> getData() {
//        return data;
//    }

//    public void setData(List<MandiPriceDto> data) {
//        this.data = data;
//    }
}