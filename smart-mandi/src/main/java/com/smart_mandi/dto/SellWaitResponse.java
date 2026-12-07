package com.smart_mandi.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.smart_mandi.enums.SellingDecision;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SellWaitResponse {

    private Long mandiId;

    private String marketName;

    private String commodity;

    private String variety;

    private SellingDecision decision;

    private BigDecimal quantity;

    private BigDecimal currentPrice;

    private LocalDate latestPriceDate;

    private BigDecimal expectedFuturePrice;

    private BigDecimal currentRevenue;

    private BigDecimal expectedFutureRevenue;

    private BigDecimal dailyStorageCost;

    private BigDecimal holdingCost;

    private BigDecimal expectedNetRevenue;

    private BigDecimal potentialAdditionalRevenue;

    private BigDecimal expectedRevenueChangePercent;

    private Integer recommendedWaitingDays;

    private LocalDate recommendedSellingDate;

    private String forecastingModel;

    private BigDecimal validationMae;

    private BigDecimal volatility;

    private String reason;
}