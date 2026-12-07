package com.smart_mandi.util;

import java.util.List;

public final class StatisticsUtil {

    private StatisticsUtil() {
    }

    public static double calculateMean(
            List<Double> prices) {

        validatePrices(prices);

        double sum = 0.0;

        for (double price : prices) {
            sum += price;
        }

        return sum / prices.size();
    }

    public static double calculateMAE(
            List<Double> actualPrices,
            List<Double> predictedPrices) {

        validatePrices(actualPrices);
        validatePrices(predictedPrices);

        if (actualPrices.size() != predictedPrices.size()) {

            throw new IllegalArgumentException(
                    "Actual and predicted prices must have equal size");
        }

        double totalError = 0.0;

        for (int i = 0; i < actualPrices.size(); i++) {

            double error = Math.abs(
                    actualPrices.get(i)
                    - predictedPrices.get(i)
            );

            totalError += error;
        }

        return totalError / actualPrices.size();
    }

    public static double calculateStandardDeviation(
            List<Double> prices) {

        double mean = calculateMean(prices);

        double sumSquaredDifferences = 0.0;

        for (double price : prices) {

            double difference = price - mean;

            sumSquaredDifferences +=
                    difference * difference;
        }

        double variance =
                sumSquaredDifferences / prices.size();

        return Math.sqrt(variance);
    }

    public static double calculateVolatility(
            List<Double> prices) {

        double mean = calculateMean(prices);

        double standardDeviation =
                calculateStandardDeviation(prices);

        return (standardDeviation / mean) * 100;
    }

    public static double calculatePercentageChange(
            double currentPrice,
            double futurePrice) {

        if (!Double.isFinite(currentPrice)
                || currentPrice <= 0) {

            throw new IllegalArgumentException(
                    "Current price must be positive and finite");
        }

        if (!Double.isFinite(futurePrice)
                || futurePrice <= 0) {

            throw new IllegalArgumentException(
                    "Future price must be positive and finite");
        }

        return ((futurePrice - currentPrice)
                / currentPrice) * 100;
    }

    private static void validatePrices(
            List<Double> prices) {

        if (prices == null || prices.isEmpty()) {

            throw new IllegalArgumentException(
                    "Prices cannot be empty");
        }

        for (Double price : prices) {

            if (price == null
                    || !Double.isFinite(price)
                    || price <= 0) {

                throw new IllegalArgumentException(
                        "Invalid price value");
            }
        }
    }
}