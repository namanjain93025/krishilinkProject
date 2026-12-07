package com.smart_mandi.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.smart_mandi.dto.DailyForecast;
import com.smart_mandi.util.LinearRegressionUtil;
import com.smart_mandi.util.LinearRegressionUtil.RegressionModel;
import com.smart_mandi.util.MovingAverageUtil;
import com.smart_mandi.util.StatisticsUtil;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class StatisticalForecastService {

    private static final int MIN_HISTORICAL_RECORDS = 14;

    private static final int MOVING_AVERAGE_WINDOW = 7;

    private static final int VALIDATION_SIZE = 3;

    private static final int MAX_FORECAST_DAYS = 7;

    private static final double TREND_THRESHOLD = 1.0;


    public record StatisticalForecastResult(

            String model,

            BigDecimal validationMae,

            BigDecimal currentPrice,

            BigDecimal expectedPriceChangePercent,

            BigDecimal volatility,

            String trend,

            List<DailyForecast> forecasts

    ) {
    }


    public StatisticalForecastResult generateForecast(
            List<LocalDate> dates,
            List<Double> prices,
            LocalDate forecastStartDate,
            int forecastDays) {

        validateInput(
                dates,
                prices,
                forecastStartDate,
                forecastDays
        );


        // 1. Split training and validation data

        int trainingSize =
                prices.size() - VALIDATION_SIZE;

        List<LocalDate> trainingDates =
                dates.subList(0, trainingSize);

        List<Double> trainingPrices =
                prices.subList(0, trainingSize);

        List<LocalDate> validationDates =
                dates.subList(trainingSize, dates.size());

        List<Double> validationPrices =
                prices.subList(trainingSize, prices.size());


        // 2. Evaluate Moving Average

        List<Double> movingAverageValidation =
                MovingAverageUtil.forecast(
                        trainingPrices,
                        MOVING_AVERAGE_WINDOW,
                        VALIDATION_SIZE
                );

        double movingAverageMae =
                StatisticsUtil.calculateMAE(
                        validationPrices,
                        movingAverageValidation
                );


        // 3. Evaluate Linear Regression

        double linearRegressionMae =
                evaluateLinearRegression(
                        trainingDates,
                        trainingPrices,
                        validationDates,
                        validationPrices
                );


        // 4. Select the better model

        String selectedModel;

        double selectedMae;

        List<Double> predictedPrices;

        if (linearRegressionMae < movingAverageMae) {

            try {

                RegressionModel finalModel =
                        LinearRegressionUtil.train(
                                dates,
                                prices
                        );

                predictedPrices =
                        LinearRegressionUtil.forecast(
                                finalModel,
                                forecastStartDate,
                                forecastDays
                        );

                selectedModel = "LINEAR_REGRESSION";

                selectedMae = linearRegressionMae;

            } catch (IllegalArgumentException ex) {

                log.warn(
                    "Invalid regression forecast. "
                    + "Using moving average instead."
                );

                predictedPrices =
                        MovingAverageUtil.forecast(
                                prices,
                                MOVING_AVERAGE_WINDOW,
                                forecastDays
                        );

                selectedModel = "MOVING_AVERAGE";

                selectedMae = movingAverageMae;
            }

        } else {

            predictedPrices =
                    MovingAverageUtil.forecast(
                            prices,
                            MOVING_AVERAGE_WINDOW,
                            forecastDays
                    );

            selectedModel = "MOVING_AVERAGE";

            selectedMae = movingAverageMae;
        }


        // 5. Calculate price statistics

        double currentPrice =
                prices.get(prices.size() - 1);

        double finalPredictedPrice =
                predictedPrices.get(
                        predictedPrices.size() - 1
                );

        double percentageChange =
                StatisticsUtil.calculatePercentageChange(
                        currentPrice,
                        finalPredictedPrice
                );

        double volatility =
                StatisticsUtil.calculateVolatility(prices);

        String trend =
                determineTrend(percentageChange);


        // 6. Convert predictions into DTOs

        List<DailyForecast> forecasts =
                new ArrayList<>();

        for (int i = 0; i < forecastDays; i++) {

            DailyForecast dailyForecast =
                    DailyForecast.builder()

                        .date(
                            forecastStartDate.plusDays(i)
                        )

                        .predictedPrice(
                            round(predictedPrices.get(i))
                        )

                        .build();

            forecasts.add(dailyForecast);
        }


        // 7. Log model evaluation

        log.info(
            "Forecast generated: model={}, "
            + "movingAverageMAE={}, "
            + "linearRegressionMAE={}, "
            + "observations={}",

            selectedModel,
            movingAverageMae,
            linearRegressionMae,
            prices.size()
        );


        // 8. Return forecasting result

        return new StatisticalForecastResult(

                selectedModel,

                round(selectedMae),

                round(currentPrice),

                round(percentageChange),

                round(volatility),

                trend,

                List.copyOf(forecasts)
        );
    }


    private double evaluateLinearRegression(
            List<LocalDate> trainingDates,
            List<Double> trainingPrices,
            List<LocalDate> validationDates,
            List<Double> validationPrices) {

        try {

            RegressionModel model =
                    LinearRegressionUtil.train(
                            trainingDates,
                            trainingPrices
                    );

            List<Double> predictions =
                    new ArrayList<>();

            for (LocalDate date : validationDates) {

                double predictedPrice =
                        model.predict(date);

                if (!Double.isFinite(predictedPrice)
                        || predictedPrice <= 0) {

                    return Double.POSITIVE_INFINITY;
                }

                predictions.add(predictedPrice);
            }

            return StatisticsUtil.calculateMAE(
                    validationPrices,
                    predictions
            );

        } catch (IllegalArgumentException ex) {

            log.warn(
                "Linear regression validation failed"
            );

            return Double.POSITIVE_INFINITY;
        }
    }


    private String determineTrend(
            double percentageChange) {

        if (percentageChange >= TREND_THRESHOLD) {

            return "INCREASING";
        }

        if (percentageChange <= -TREND_THRESHOLD) {

            return "DECREASING";
        }

        return "STABLE";
    }


    private BigDecimal round(double value) {

        return BigDecimal.valueOf(value)
                .setScale(2, RoundingMode.HALF_UP);
    }


    private void validateInput(
            List<LocalDate> dates,
            List<Double> prices,
            LocalDate forecastStartDate,
            int forecastDays) {

        if (dates == null || prices == null) {

            throw new IllegalArgumentException(
                    "Historical dates and prices are required");
        }

        if (dates.size() != prices.size()) {

            throw new IllegalArgumentException(
                    "Dates and prices must have equal size");
        }

        if (prices.size() < MIN_HISTORICAL_RECORDS) {

            throw new IllegalArgumentException(
                    "At least 14 historical observations "
                    + "are required");
        }

        if (forecastDays < 1
                || forecastDays > MAX_FORECAST_DAYS) {

            throw new IllegalArgumentException(
                    "Forecast days must be between 1 and 7");
        }

        for (int i = 0; i < dates.size(); i++) {

            LocalDate date = dates.get(i);

            Double price = prices.get(i);

            if (date == null) {

                throw new IllegalArgumentException(
                        "Historical date cannot be null");
            }

            if (price == null
                    || !Double.isFinite(price)
                    || price <= 0) {

                throw new IllegalArgumentException(
                        "Invalid historical price");
            }

            if (i > 0
                    && !date.isAfter(dates.get(i - 1))) {

                throw new IllegalArgumentException(
                        "Dates must be unique and ascending");
            }
        }

        LocalDate latestDate =
                dates.get(dates.size() - 1);

        if (forecastStartDate == null
                || !forecastStartDate.isAfter(latestDate)) {

            throw new IllegalArgumentException(
                    "Forecast start date must be "
                    + "after the latest historical date");
        }
    }
}