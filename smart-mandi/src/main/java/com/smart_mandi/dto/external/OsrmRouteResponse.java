package com.smart_mandi.dto.external;



import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class OsrmRouteResponse {

    private String code;

    private List<Route> routes;


    @Getter
    @Setter
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Route {

        private Double distance;

        private Double duration;

        private Geometry geometry;
    }


    @Getter
    @Setter
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Geometry {

        private String type;

        private List<List<Double>> coordinates;
    }
}