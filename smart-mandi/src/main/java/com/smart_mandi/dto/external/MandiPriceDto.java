package com.smart_mandi.dto.external;


import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class MandiPriceDto {

    private String state;

    private String district;

    private String market;

    private String commodity;

    private String variety;

    private String grade;

    @JsonAlias({"arrival_date", "date"})
    private String arrivalDate;

    @JsonAlias("min_price")
    private BigDecimal minPrice;

    @JsonAlias("max_price")
    private BigDecimal maxPrice;

    @JsonAlias("modal_price")
    private BigDecimal modalPrice;
}