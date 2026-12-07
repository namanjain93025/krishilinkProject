package com.smart_mandi.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SellWaitRequest {

    private Long mandiId;

    private String commodity;

    private String variety;

    private BigDecimal quantity;

    private BigDecimal dailyStorageCost;

    @Builder.Default
    private int days = 7;
}