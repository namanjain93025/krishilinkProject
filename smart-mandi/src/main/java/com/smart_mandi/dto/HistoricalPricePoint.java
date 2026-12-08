package com.smart_mandi.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class HistoricalPricePoint {

    private LocalDate date;

    // Average modal price observed on this date
    private BigDecimal price;
}
