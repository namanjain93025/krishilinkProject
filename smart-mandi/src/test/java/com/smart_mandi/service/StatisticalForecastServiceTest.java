package com.smart_mandi.service;

import static org.junit.jupiter.api.Assertions.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.Test;

import com.smart_mandi.service.StatisticalForecastService
        .StatisticalForecastResult;

class StatisticalForecastServiceTest {

    private final StatisticalForecastService service =
            new StatisticalForecastService();

    private final LocalDate startDate =
            LocalDate.of(2026, 11, 1);


    private List<LocalDate> generateDates(int count) {

        List<LocalDate> dates = new ArrayList<>();

        for (int i = 0; i < count; i++) {

            dates.add(startDate.plusDays(i));
        }

        return dates;
    }


    private List<Double> generatePrices(
            int count,
            double initialPrice,
            double dailyChange) {

        List<Double> prices = new ArrayList<>();

        for (int i = 0; i < count; i++) {

            prices.add(
                    initialPrice + i * dailyChange
            );
        }

        return prices;
    }


    @Test
    void testIncreasingPriceForecast() {

        List<LocalDate> dates =
                generateDates(20);

        List<Double> prices =
                generatePrices(20, 2400.0, 20.0);

        StatisticalForecastResult result =
                service.generateForecast(
                        dates,
                        prices,
                        startDate.plusDays(20),
                        7
                );

        assertEquals(
                "LINEAR_REGRESSION",
                result.model()
        );

        assertEquals(
                "INCREASING",
                result.trend()
        );

        assertEquals(
                0.0,
                result.validationMae().doubleValue(),
                0.001
        );

        assertEquals(7, result.forecasts().size());

        assertEquals(
                2780.0,
                result.currentPrice().doubleValue(),
                0.001
        );

        assertEquals(
                2920.0,
                result.forecasts().get(6)
                        .getPredictedPrice().doubleValue(),
                0.001
        );
    }


    @Test
    void testDecreasingPriceForecast() {

        StatisticalForecastResult result =
                service.generateForecast(
                        generateDates(20),
                        generatePrices(20, 3000.0, -20.0),
                        startDate.plusDays(20),
                        7
                );

        assertEquals(
                "LINEAR_REGRESSION",
                result.model()
        );

        assertEquals(
                "DECREASING",
                result.trend()
        );

        assertEquals(
                2480.0,
                result.forecasts().get(6)
                        .getPredictedPrice().doubleValue(),
                0.001
        );
    }


    @Test
    void testStablePriceForecast() {

        StatisticalForecastResult result =
                service.generateForecast(
                        generateDates(20),
                        generatePrices(20, 2500.0, 0.0),
                        startDate.plusDays(20),
                        7
                );

        assertEquals(
                "MOVING_AVERAGE",
                result.model()
        );

        assertEquals(
                "STABLE",
                result.trend()
        );

        assertEquals(
                0.0,
                result.volatility().doubleValue(),
                0.001
        );

        for (var forecast : result.forecasts()) {

            assertEquals(
                    2500.0,
                    forecast.getPredictedPrice()
                            .doubleValue(),
                    0.001
            );
        }
    }


    @Test
    void testInsufficientHistoricalData() {

        assertThrows(
                IllegalArgumentException.class,

                () -> service.generateForecast(
                        generateDates(3),
                        generatePrices(3, 2400.0, 20.0),
                        startDate.plusDays(3),
                        7
                )
        );
    }


    @Test
    void testInvalidForecastDays() {

        assertThrows(
                IllegalArgumentException.class,

                () -> service.generateForecast(
                        generateDates(20),
                        generatePrices(20, 2400.0, 20.0),
                        startDate.plusDays(20),
                        10
                )
        );
    }


    @Test
    void testForecastDates() {

        LocalDate forecastStart =
                startDate.plusDays(22);

        StatisticalForecastResult result =
                service.generateForecast(
                        generateDates(20),
                        generatePrices(20, 2400.0, 20.0),
                        forecastStart,
                        7
                );

        assertEquals(
                forecastStart,
                result.forecasts().get(0).getDate()
        );

        assertEquals(
                forecastStart.plusDays(6),
                result.forecasts().get(6).getDate()
        );

        assertEquals(
                2840.0,
                result.forecasts().get(0)
                        .getPredictedPrice().doubleValue(),
                0.001
        );
    }


    @Test
    void testInvalidRegressionFallback() {

        StatisticalForecastResult result =
                service.generateForecast(
                        generateDates(14),
                        generatePrices(14, 1400.0, -100.0),
                        startDate.plusDays(14),
                        7
                );

        assertEquals(
                "MOVING_AVERAGE",
                result.model()
        );

        assertEquals(
                400.0,
                result.forecasts().get(0)
                        .getPredictedPrice().doubleValue(),
                0.001
        );
    }
}