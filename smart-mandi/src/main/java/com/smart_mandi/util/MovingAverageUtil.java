package com.smart_mandi.util;

import java.util.ArrayList;
import java.util.List;

public final class MovingAverageUtil {

    private MovingAverageUtil() {
    }

    public static double calculateMovingAverage(
            List<Double> prices,
            int windowSize) {

        if (prices == null || prices.isEmpty()) {
            throw new IllegalArgumentException(
                    "Historical prices cannot be empty");
        }

        if (windowSize <= 0) {
            throw new IllegalArgumentException(
                    "Window size must be greater than zero");
        }

        if (prices.size() < windowSize) {
            throw new IllegalArgumentException(
                    "Insufficient prices for moving average");
        }

        double sum = 0.0;

        int startIndex = prices.size() - windowSize;

        for (int i = startIndex; i < prices.size(); i++) {

            Double price = prices.get(i);

            if (price == null
                    || !Double.isFinite(price)
                    || price <= 0) {

                throw new IllegalArgumentException(
                        "Invalid historical price");
            }

            sum += price;
        }

        return sum / windowSize;
    }

    public static List<Double> forecast(
            List<Double> prices,
            int windowSize,
            int forecastDays) {

        if (forecastDays <= 0) {
            throw new IllegalArgumentException(
                    "Forecast days must be greater than zero");
        }

        double predictedPrice =
                calculateMovingAverage(prices, windowSize);

        List<Double> predictions = new ArrayList<>();

        for (int i = 0; i < forecastDays; i++) {

            predictions.add(predictedPrice);
        }

        return predictions;
    }
}