package com.smart_mandi.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.dto.DailyForecast;
import com.smart_mandi.dto.ForecastRequest;
import com.smart_mandi.dto.ForecastResponse;
import com.smart_mandi.dto.SellWaitRequest;
import com.smart_mandi.dto.SellWaitResponse;
import com.smart_mandi.enums.SellingDecision;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class SellWaitService {

    private final PriceForecastService priceForecastService;

    private static final BigDecimal MIN_BENEFIT_RATE =
            new BigDecimal("0.03");

    private static final int MAX_WAITING_DAYS = 7;


    public SellWaitResponse getRecommendation(
            SellWaitRequest request) {

        // 1. Validate request

        validateRequest(request);


        // 2. Build forecasting request

        ForecastRequest forecastRequest =
                ForecastRequest.builder()

                    .mandiId(request.getMandiId())

                    .commodity(request.getCommodity())

                    .variety(request.getVariety())

                    .days(request.getDays())

                    .build();


        // 3. Retrieve price forecast

        ForecastResponse forecast;

        try {

            forecast = priceForecastService
                    .getForecast(forecastRequest);

        } catch (ResponseStatusException ex) {

            if (ex.getStatusCode().value() == 422) {

                return buildInsufficientDataResponse(
                        request,
                        ex.getReason()
                );
            }

            throw ex;
        }


        // 4. Calculate current estimated revenue

        BigDecimal quantity = request.getQuantity();

        BigDecimal dailyStorageCost =
                request.getDailyStorageCost();

        BigDecimal currentPrice =
                forecast.getCurrentPrice();

        BigDecimal currentRevenue =
                currentPrice.multiply(quantity);


        // 5. Determine forecast reference date

        LocalDate today = forecast.getForecasts()
                .get(0)
                .getDate()
                .minusDays(1);


        // 6. Find the best future selling option

        SellingOption bestOption = null;

        for (DailyForecast dailyForecast :
                forecast.getForecasts()) {

            int waitingDays = (int) ChronoUnit.DAYS.between(
                    today,
                    dailyForecast.getDate()
            );

            BigDecimal futurePrice =
                    dailyForecast.getPredictedPrice();

            BigDecimal futureRevenue =
                    futurePrice.multiply(quantity);

            BigDecimal holdingCost =
                    dailyStorageCost.multiply(
                        BigDecimal.valueOf(waitingDays)
                    );

            BigDecimal netRevenue =
                    futureRevenue.subtract(holdingCost);

            BigDecimal additionalRevenue =
                    netRevenue.subtract(currentRevenue);


            SellingOption option = new SellingOption(

                    dailyForecast.getDate(),

                    waitingDays,

                    futurePrice,

                    futureRevenue,

                    holdingCost,

                    netRevenue,

                    additionalRevenue
            );


            if (bestOption == null
                    || option.netRevenue().compareTo(
                        bestOption.netRevenue()
                    ) > 0) {

                bestOption = option;
            }
        }


        // 7. Calculate decision threshold

        BigDecimal minimumBenefit =
                currentRevenue.multiply(MIN_BENEFIT_RATE);

        BigDecimal uncertaintyAllowance =
                forecast.getValidationMae()
                        .multiply(quantity);

        BigDecimal decisionThreshold =
                minimumBenefit.add(uncertaintyAllowance);


        // 8. Determine selling decision

        SellingDecision decision = determineDecision(
                bestOption.additionalRevenue(),
                decisionThreshold
        );


        // 9. Calculate expected percentage change

        BigDecimal revenueChangePercent =
                bestOption.additionalRevenue()

                    .multiply(BigDecimal.valueOf(100))

                    .divide(
                        currentRevenue,
                        2,
                        RoundingMode.HALF_UP
                    );


        // 10. Determine recommended selling date

        int recommendedWaitingDays = 0;

        LocalDate recommendedSellingDate = null;

        if (decision == SellingDecision.WAIT) {

            recommendedWaitingDays =
                    bestOption.waitingDays();

            recommendedSellingDate =
                    bestOption.sellingDate();

        } else if (decision == SellingDecision.SELL_NOW) {

            recommendedSellingDate = today;
        }


        // 11. Generate human-readable reason

        String reason = generateReason(
                decision,
                bestOption,
                decisionThreshold
        );


        log.info(
            "Sell-or-wait recommendation: mandiId={}, "
            + "commodity={}, decision={}, waitingDays={}",

            request.getMandiId(),
            request.getCommodity(),
            decision,
            recommendedWaitingDays
        );


        // 12. Build final response

        return SellWaitResponse.builder()

                .mandiId(forecast.getMandiId())

                .marketName(forecast.getMarketName())

                .commodity(forecast.getCommodity())

                .variety(forecast.getVariety())

                .decision(decision)

                .quantity(quantity)

                .currentPrice(currentPrice)

                .latestPriceDate(
                    forecast.getLatestPriceDate()
                )

                .expectedFuturePrice(
                    bestOption.futurePrice()
                )

                .currentRevenue(round(currentRevenue))

                .expectedFutureRevenue(
                    round(bestOption.futureRevenue())
                )

                .dailyStorageCost(
                    round(dailyStorageCost)
                )

                .holdingCost(
                    round(bestOption.holdingCost())
                )

                .expectedNetRevenue(
                    round(bestOption.netRevenue())
                )

                .potentialAdditionalRevenue(
                    round(bestOption.additionalRevenue())
                )

                .expectedRevenueChangePercent(
                    revenueChangePercent
                )

                .recommendedWaitingDays(
                    recommendedWaitingDays
                )

                .recommendedSellingDate(
                    recommendedSellingDate
                )

                .forecastingModel(forecast.getModel())

                .validationMae(forecast.getValidationMae())

                .volatility(forecast.getVolatility())

                .reason(reason)

                .build();
    }


    private SellingDecision determineDecision(
            BigDecimal additionalRevenue,
            BigDecimal decisionThreshold) {

        if (additionalRevenue.compareTo(
                decisionThreshold) > 0) {

            return SellingDecision.WAIT;
        }

        if (additionalRevenue.compareTo(
                decisionThreshold.negate()) < 0) {

            return SellingDecision.SELL_NOW;
        }

        return SellingDecision.HOLD;
    }


    private String generateReason(
            SellingDecision decision,
            SellingOption bestOption,
            BigDecimal decisionThreshold) {

        return switch (decision) {

            case WAIT ->

                "Waiting for "
                + bestOption.waitingDays()
                + " days may provide additional revenue of Rs. "
                + round(bestOption.additionalRevenue())
                + " after estimated storage costs. "
                + "The expected benefit exceeds the "
                + "decision threshold of Rs. "
                + round(decisionThreshold)
                + ".";


            case SELL_NOW ->

                "Selling now may be more beneficial because "
                + "even the best future selling option "
                + "is expected to reduce revenue by Rs. "
                + round(
                    bestOption.additionalRevenue().abs()
                )
                + " after storage costs.";


            case HOLD ->

                "There is no clear financial advantage "
                + "to selling now or waiting. "
                + "The expected revenue difference is "
                + "within the uncertainty and minimum "
                + "benefit threshold of Rs. "
                + round(decisionThreshold)
                + ". Check updated mandi prices before deciding.";


            case INSUFFICIENT_DATA ->

                "Sufficient recent historical prices "
                + "are not available.";
        };
    }


    private SellWaitResponse buildInsufficientDataResponse(
            SellWaitRequest request,
            String reason) {

        return SellWaitResponse.builder()

                .mandiId(request.getMandiId())

                .commodity(request.getCommodity())

                .variety(request.getVariety())

                .quantity(request.getQuantity())

                .dailyStorageCost(
                    request.getDailyStorageCost()
                )

                .decision(
                    SellingDecision.INSUFFICIENT_DATA
                )

                .reason(reason)

                .build();
    }


    private BigDecimal round(BigDecimal value) {

        return value.setScale(
                2,
                RoundingMode.HALF_UP
        );
    }


    private void validateRequest(
            SellWaitRequest request) {

        if (request == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Sell-or-wait request is required"
            );
        }

        if (request.getMandiId() == null
                || request.getMandiId() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Valid mandi ID is required"
            );
        }

        if (request.getCommodity() == null
                || request.getCommodity().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Commodity is required"
            );
        }

        if (request.getVariety() == null
                || request.getVariety().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Variety is required"
            );
        }

        if (request.getQuantity() == null
                || request.getQuantity().signum() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero"
            );
        }

        if (request.getDailyStorageCost() == null
                || request.getDailyStorageCost().signum() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Daily storage cost must be zero or positive"
            );
        }

        if (request.getDays() < 1
                || request.getDays() > MAX_WAITING_DAYS) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Waiting days must be between 1 and 7"
            );
        }
    }


    private record SellingOption(

            LocalDate sellingDate,

            int waitingDays,

            BigDecimal futurePrice,

            BigDecimal futureRevenue,

            BigDecimal holdingCost,

            BigDecimal netRevenue,

            BigDecimal additionalRevenue

    ) {
    }
}