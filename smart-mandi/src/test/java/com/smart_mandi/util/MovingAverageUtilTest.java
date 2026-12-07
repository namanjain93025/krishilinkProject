
package com.smart_mandi.util;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;

import org.junit.jupiter.api.Test;

class MovingAverageUtilTest {

    @Test
    void testCalculateMovingAverage() {

        List<Double> prices = List.of(
                2400.0,
                2420.0,
                2450.0,
                2470.0,
                2500.0,
                2520.0,
                2530.0
        );

        double result =
                MovingAverageUtil.calculateMovingAverage(
                        prices, 7);

        assertEquals(2470.0, result, 0.001);
    }

    @Test
    void testForecast() {

        List<Double> prices = List.of(
                2400.0,
                2450.0,
                2500.0
        );

        List<Double> result =
                MovingAverageUtil.forecast(prices, 3, 7);

        assertEquals(7, result.size());

        for (Double price : result) {

            assertEquals(2450.0, price, 0.001);
        }
    }

    @Test
    void testInsufficientData() {

        List<Double> prices = List.of(
                2400.0,
                2450.0
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> MovingAverageUtil
                        .calculateMovingAverage(prices, 7)
        );
    }

    @Test
    void testInvalidWindowSize() {

        assertThrows(
                IllegalArgumentException.class,
                () -> MovingAverageUtil
                        .calculateMovingAverage(
                                List.of(2400.0), 0)
        );
    }
}