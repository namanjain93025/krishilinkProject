package com.smart_mandi.util;

import static org.junit.jupiter.api.Assertions.*;

import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;

import com.smart_mandi.util.LinearRegressionUtil.RegressionModel;

class LinearRegressionUtilTest {

    private final LocalDate firstDate =
            LocalDate.of(2026, 12, 1);

    @Test
    void testIncreasingTrend() {

        List<LocalDate> dates = List.of(
                firstDate,
                firstDate.plusDays(1),
                firstDate.plusDays(2),
                firstDate.plusDays(3),
                firstDate.plusDays(4)
        );

        List<Double> prices = List.of(
                2400.0,
                2420.0,
                2440.0,
                2460.0,
                2480.0
        );

        RegressionModel model =
                LinearRegressionUtil.train(dates, prices);

        assertEquals(20.0, model.slope(), 0.001);

        assertEquals(2400.0, model.intercept(), 0.001);

        assertEquals(
                2500.0,
                model.predict(firstDate.plusDays(5)),
                0.001
        );
    }

    @Test
    void testDecreasingTrend() {

        List<LocalDate> dates = List.of(
                firstDate,
                firstDate.plusDays(1),
                firstDate.plusDays(2)
        );

        List<Double> prices = List.of(
                2500.0,
                2450.0,
                2400.0
        );

        RegressionModel model =
                LinearRegressionUtil.train(dates, prices);

        assertEquals(-50.0, model.slope(), 0.001);

        assertEquals(
                2350.0,
                model.predict(firstDate.plusDays(3)),
                0.001
        );
    }

    @Test
    void testStablePrices() {

        List<LocalDate> dates = List.of(
                firstDate,
                firstDate.plusDays(1),
                firstDate.plusDays(2)
        );

        List<Double> prices = List.of(
                2400.0,
                2400.0,
                2400.0
        );

        RegressionModel model =
                LinearRegressionUtil.train(dates, prices);

        assertEquals(0.0, model.slope(), 0.001);

        assertEquals(
                2400.0,
                model.predict(firstDate.plusDays(7)),
                0.001
        );
    }

    @Test
    void testMissingHistoricalDates() {

        List<LocalDate> dates = List.of(
                firstDate,
                firstDate.plusDays(2),
                firstDate.plusDays(9)
        );

        List<Double> prices = List.of(
                2400.0,
                2440.0,
                2580.0
        );

        RegressionModel model =
                LinearRegressionUtil.train(dates, prices);

        assertEquals(20.0, model.slope(), 0.001);

        assertEquals(
                2600.0,
                model.predict(firstDate.plusDays(10)),
                0.001
        );
    }

    @Test
    void testSevenDayForecast() {

        RegressionModel model = new RegressionModel(
                20.0,
                2400.0,
                firstDate
        );

        List<Double> predictions =
                LinearRegressionUtil.forecast(
                        model,
                        firstDate.plusDays(5),
                        7
                );

        assertEquals(7, predictions.size());

        assertEquals(2500.0, predictions.get(0), 0.001);

        assertEquals(2620.0, predictions.get(6), 0.001);
    }

    @Test
    void testInsufficientData() {

        assertThrows(
                IllegalArgumentException.class,
                () -> LinearRegressionUtil.train(
                        List.of(firstDate),
                        List.of(2400.0)
                )
        );
    }

    @Test
    void testDuplicateDates() {

        assertThrows(
                IllegalArgumentException.class,
                () -> LinearRegressionUtil.train(
                        List.of(firstDate, firstDate),
                        List.of(2400.0, 2450.0)
                )
        );
    }

    @Test
    void testInvalidPrediction() {

        RegressionModel model = new RegressionModel(
                -100.0,
                200.0,
                firstDate
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> LinearRegressionUtil.forecast(
                        model,
                        firstDate.plusDays(3),
                        7
                )
        );
    }
}