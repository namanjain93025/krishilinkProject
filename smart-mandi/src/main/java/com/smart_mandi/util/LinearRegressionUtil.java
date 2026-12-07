
package com.smart_mandi.util;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

public final class LinearRegressionUtil {

    private LinearRegressionUtil() {
    }

    public record RegressionModel(
            double slope,
            double intercept,
            LocalDate referenceDate) {

        public double predict(LocalDate date) {

            long elapsedDays = ChronoUnit.DAYS.between(
                    referenceDate,
                    date
            );

            return slope * elapsedDays + intercept;
        }
    }

    public static RegressionModel train(
            List<LocalDate> dates,
            List<Double> prices) {

        if (dates == null || prices == null) {
            throw new IllegalArgumentException(
                    "Dates and prices cannot be null");
        }

        if (dates.size() != prices.size()) {
            throw new IllegalArgumentException(
                    "Dates and prices must have equal size");
        }

        if (dates.size() < 2) {
            throw new IllegalArgumentException(
                    "At least two observations are required");
        }

        LocalDate firstDate = dates.get(0);

        if (firstDate == null) {
            throw new IllegalArgumentException(
                    "Historical date cannot be null");
        }

        int n = prices.size();

        double sumX = 0.0;
        double sumY = 0.0;
        double sumXY = 0.0;
        double sumXSquare = 0.0;

        for (int i = 0; i < n; i++) {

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

            double x = ChronoUnit.DAYS.between(
                    firstDate,
                    date
            );

            double y = price;

            sumX += x;
            sumY += y;
            sumXY += x * y;
            sumXSquare += x * x;
        }

        double denominator =
                n * sumXSquare - sumX * sumX;

        if (denominator == 0.0) {
            throw new IllegalArgumentException(
                    "Cannot calculate regression slope");
        }

        double slope =
                (n * sumXY - sumX * sumY)
                / denominator;

        double intercept =
                (sumY - slope * sumX) / n;

        return new RegressionModel(
                slope,
                intercept,
                firstDate
        );
    }

    public static List<Double> forecast(
            RegressionModel model,
            LocalDate startDate,
            int forecastDays) {

        if (model == null || startDate == null) {
            throw new IllegalArgumentException(
                    "Model and start date are required");
        }

        if (forecastDays <= 0) {
            throw new IllegalArgumentException(
                    "Forecast days must be greater than zero");
        }

        List<Double> predictions = new ArrayList<>();

        for (int i = 0; i < forecastDays; i++) {

            LocalDate forecastDate =
                    startDate.plusDays(i);

            double predictedPrice =
                    model.predict(forecastDate);

            if (!Double.isFinite(predictedPrice)
                    || predictedPrice <= 0) {

                throw new IllegalArgumentException(
                        "Invalid predicted price");
            }

            predictions.add(predictedPrice);
        }

        return predictions;
    }
}