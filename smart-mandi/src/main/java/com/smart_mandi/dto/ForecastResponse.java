package com.smart_mandi.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import lombok.Getter;
import lombok.Builder;

@Getter
@Builder
public class ForecastResponse {

    private Long mandiId;

    private String marketName;

    private String district;

    private String state;

    private String commodity;

    private String variety;

    private BigDecimal currentPrice;
    
    private BigDecimal volatility;

    private LocalDate latestPriceDate;

    private int historicalRecords;

    private LocalDate historicalStartDate;

    private LocalDate historicalEndDate;

    private int forecastDays;

    private String model;

    private BigDecimal validationMae;

    private String trend;

    private BigDecimal expectedPriceChangePercent;

    private List<DailyForecast> forecasts;

    // Observed daily prices used to train the forecast (oldest first)
    private List<HistoricalPricePoint> historicalPrices;
}