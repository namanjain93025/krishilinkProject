
package com.smart_mandi.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.Getter;
import lombok.Builder;

@Getter
@Builder
public class DailyForecast {

    private LocalDate date;

    private BigDecimal predictedPrice;
}