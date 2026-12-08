package com.smart_mandi.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.smart_mandi.dto.ForecastRequest;
import com.smart_mandi.dto.ForecastResponse;
import com.smart_mandi.dto.HistoricalPricePoint;
import com.smart_mandi.entity.Commodity;
import com.smart_mandi.entity.CropPrice;
import com.smart_mandi.entity.Mandi;
import com.smart_mandi.repository.CommodityRepository;
import com.smart_mandi.repository.CropPriceRepository;
import com.smart_mandi.repository.MandiRepository;
import com.smart_mandi.service.StatisticalForecastService
        .StatisticalForecastResult;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class PriceForecastService {

    private final MandiRepository mandiRepository;

    private final CommodityRepository commodityRepository;

    private final CropPriceRepository cropPriceRepository;

    private final StatisticalForecastService
            statisticalForecastService;


    private static final int LOOKBACK_DAYS = 30;

    private static final int MIN_HISTORICAL_RECORDS = 14;

    private static final int MAX_FORECAST_DAYS = 7;

    private static final int MAX_DATA_AGE_DAYS = 3;

    private static final ZoneId INDIA_ZONE =
            ZoneId.of("Asia/Kolkata");


    @Transactional(readOnly = true)
    public ForecastResponse getForecast(
            ForecastRequest request) {

        // 1. Validate request

        validateRequest(request);


        // 2. Find mandi

        Mandi mandi = mandiRepository
                .findById(request.getMandiId())
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Mandi not found"
                    )
                );


        // 3. Find commodity

        Commodity commodity = commodityRepository
                .findByNameIgnoreCase(
                    request.getCommodity().trim()
                )
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Commodity not found"
                    )
                );


        String variety = request.getVariety().trim();


        // 4. Determine historical date range

        LocalDate today = LocalDate.now(INDIA_ZONE);

        LocalDate fromDate =
                today.minusDays(LOOKBACK_DAYS - 1);


        // 5. Retrieve historical crop prices

        List<CropPrice> historicalPrices =
                cropPriceRepository
                    .findHistoricalPricesForForecast(
                        mandi.getId(),
                        commodity.getId(),
                        variety,
                        fromDate,
                        today
                    );


        if (historicalPrices.isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "No historical prices available "
                    + "for the selected mandi, "
                    + "commodity and variety"
            );
        }


        // 6. Aggregate prices by arrival date

        Map<LocalDate, Double> dailyPrices =
                aggregateDailyPrices(historicalPrices);


        // 7. Validate historical observations

        if (dailyPrices.size() < MIN_HISTORICAL_RECORDS) {

            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_ENTITY,

                    "Insufficient historical data. "
                    + "At least "
                    + MIN_HISTORICAL_RECORDS
                    + " distinct historical dates are required. "
                    + "Available: "
                    + dailyPrices.size()
            );
        }


        // 8. Prepare dates and prices

        List<LocalDate> dates =
                new ArrayList<>(dailyPrices.keySet());

        List<Double> prices =
                new ArrayList<>(dailyPrices.values());


        LocalDate historicalStartDate =
                dates.get(0);

        LocalDate latestPriceDate =
                dates.get(dates.size() - 1);


        // 9. Check historical data freshness

        validateDataFreshness(
                latestPriceDate,
                today
        );


        // 10. Generate statistical forecast

        LocalDate forecastStartDate =
                today.plusDays(1);

        StatisticalForecastResult result =
                statisticalForecastService
                    .generateForecast(
                        dates,
                        prices,
                        forecastStartDate,
                        request.getDays()
                    );


        log.info(
            "Price forecast generated: mandiId={}, "
            + "commodity={}, variety={}, observations={}, "
            + "model={}",

            mandi.getId(),
            commodity.getName(),
            variety,
            dates.size(),
            result.model()
        );


        // 11. Build API response

        return ForecastResponse.builder()

                .mandiId(mandi.getId())

                .marketName(mandi.getMarketName())

                .district(mandi.getDistrict())

                .state(mandi.getState())

                .commodity(commodity.getName())

                .variety(variety)

                .currentPrice(result.currentPrice())

                .latestPriceDate(latestPriceDate)

                .historicalRecords(dates.size())

                .historicalStartDate(historicalStartDate)

                .historicalEndDate(latestPriceDate)

                .forecastDays(request.getDays())

                .model(result.model())

                .validationMae(result.validationMae())

                .volatility(result.volatility())

                .trend(result.trend())

                .expectedPriceChangePercent(
                    result.expectedPriceChangePercent()
                )

                .forecasts(result.forecasts())

                .historicalPrices(
                    dailyPrices.entrySet()
                            .stream()
                            .map(entry -> HistoricalPricePoint.builder()
                                    .date(entry.getKey())
                                    .price(BigDecimal.valueOf(entry.getValue())
                                            .setScale(2, RoundingMode.HALF_UP))
                                    .build())
                            .toList()
                )

                .build();
    }


    private Map<LocalDate, Double> aggregateDailyPrices(
            List<CropPrice> historicalPrices) {

        return historicalPrices.stream()

                .filter(price ->
                    price.getArrivalDate() != null
                    && price.getModalPrice() != null
                    && price.getModalPrice().signum() > 0
                )

                .collect(Collectors.groupingBy(

                    CropPrice::getArrivalDate,

                    TreeMap::new,

                    Collectors.averagingDouble(
                        price -> price.getModalPrice()
                                      .doubleValue()
                    )
                ));
    }


    private void validateDataFreshness(
            LocalDate latestPriceDate,
            LocalDate today) {

        long dataAge = ChronoUnit.DAYS.between(
                latestPriceDate,
                today
        );

        if (dataAge > MAX_DATA_AGE_DAYS) {

            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_ENTITY,

                    "Historical price data is outdated. "
                    + "Latest available price date: "
                    + latestPriceDate
                    + ". Please wait for updated mandi prices."
            );
        }
    }


    private void validateRequest(
            ForecastRequest request) {

        if (request == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Forecast request is required"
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

        if (request.getDays() < 1
                || request.getDays() > MAX_FORECAST_DAYS) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Forecast days must be between 1 and 7"
            );
        }
    }
}