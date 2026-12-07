
package com.smart_mandi.util;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;

import org.junit.jupiter.api.Test;

class StatisticsUtilTest {

    @Test
    void testCalculateMean() {

        List<Double> prices = List.of(
                2400.0,
                2500.0,
                2600.0
        );

        double result =
                StatisticsUtil.calculateMean(prices);

        assertEquals(2500.0, result, 0.001);
    }

    @Test
    void testCalculateMAE() {

        List<Double> actual = List.of(
                2450.0,
                2480.0,
                2500.0
        );

        List<Double> predicted = List.of(
                2440.0,
                2470.0,
                2490.0
        );

        double result =
                StatisticsUtil.calculateMAE(
                        actual, predicted);

        assertEquals(10.0, result, 0.001);
    }

    @Test
    void testCalculateStandardDeviation() {

        List<Double> prices = List.of(
                2400.0,
                2500.0,
                2600.0
        );

        double result =
                StatisticsUtil
                        .calculateStandardDeviation(prices);

        assertEquals(81.649658, result, 0.001);
    }

    @Test
    void testStablePrices() {

        List<Double> prices = List.of(
                2500.0,
                2500.0,
                2500.0
        );

        assertEquals(
                0.0,
                StatisticsUtil.calculateVolatility(prices),
                0.001
        );
    }

    @Test
    void testCalculateVolatility() {

        List<Double> prices = List.of(
                2400.0,
                2600.0
        );

        assertEquals(
                4.0,
                StatisticsUtil.calculateVolatility(prices),
                0.001
        );
    }

    @Test
    void testPositivePercentageChange() {

        double result =
                StatisticsUtil.calculatePercentageChange(
                        2500.0, 2600.0);

        assertEquals(4.0, result, 0.001);
    }

    @Test
    void testNegativePercentageChange() {

        double result =
                StatisticsUtil.calculatePercentageChange(
                        2500.0, 2400.0);

        assertEquals(-4.0, result, 0.001);
    }

    @Test
    void testEmptyPrices() {

        assertThrows(
                IllegalArgumentException.class,
                () -> StatisticsUtil.calculateMean(
                        List.of())
        );
    }

    @Test
    void testMismatchedLists() {

        assertThrows(
                IllegalArgumentException.class,
                () -> StatisticsUtil.calculateMAE(
                        List.of(2400.0, 2500.0),
                        List.of(2400.0))
        );
    }

    @Test
    void testInvalidCurrentPrice() {

        assertThrows(
                IllegalArgumentException.class,
                () -> StatisticsUtil
                        .calculatePercentageChange(
                                0.0, 2500.0)
        );
    }

    @Test
    void testInvalidHistoricalPrice() {

        assertThrows(
                IllegalArgumentException.class,
                () -> StatisticsUtil.calculateMean(
                        List.of(2400.0, Double.NaN))
        );
    }
}