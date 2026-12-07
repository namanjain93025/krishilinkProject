import { TrendingUp, TrendingDown, Minus, Scale, Calendar, Activity, Info } from "lucide-react";
import {
    formatNullableCurrency,
    formatSignedPercent,
    formatDate,
    formatModelName
} from "../utils/formatters";

function ForecastSummary({ forecast, onOpenSellWait }) {
    if (!forecast) return null;

    const forecasts = Array.isArray(forecast.forecasts) ? forecast.forecasts : [];
    const finalForecast = forecasts.length > 0 ? forecasts[forecasts.length - 1] : null;

    const getTrendConfig = (trend) => {
        switch (trend) {
            case "INCREASING":
                return {
                    label: "Increasing Trend",
                    className: "trend-badge trend-up",
                    Icon: TrendingUp
                };
            case "DECREASING":
                return {
                    label: "Decreasing Trend",
                    className: "trend-badge trend-down",
                    Icon: TrendingDown
                };
            case "STABLE":
                return {
                    label: "Stable Trend",
                    className: "trend-badge trend-stable",
                    Icon: Minus
                };
            default:
                return {
                    label: trend || "Not available",
                    className: "trend-badge trend-stable",
                    Icon: Activity
                };
        }
    };

    const trendInfo = getTrendConfig(forecast.trend);
    const TrendIcon = trendInfo.Icon;

    const handleSellWaitClick = () => {
        if (onOpenSellWait) {
            onOpenSellWait({
                mandiId: forecast.mandiId,
                marketName: forecast.marketName,
                district: forecast.district,
                state: forecast.state,
                commodity: forecast.commodity,
                variety: forecast.variety
            });
        }
    };

    return (
        <div className="forecast-summary-wrapper">
            {/* Header & CTA */}
            <div className="forecast-header-bar">
                <div>
                    <h3 className="forecast-mandi-heading">
                        {forecast.marketName} Mandi
                        {forecast.district && forecast.state
                            ? ` — ${forecast.district}, ${forecast.state}`
                            : ""}
                    </h3>
                    <p className="forecast-crop-subtitle">
                        {forecast.commodity} ({forecast.variety}) • {forecast.forecastDays}-Day Statistical Forecast
                    </p>
                </div>

                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSellWaitClick}
                >
                    <Scale size={16} aria-hidden="true" />
                    <span>Should I Sell or Wait?</span>
                </button>
            </div>

            {/* KPI Summary Cards */}
            <div className="forecast-kpi-grid">
                <div className="forecast-kpi-card">
                    <span className="kpi-label">Latest Observed Price</span>
                    <strong className="kpi-value">
                        {formatNullableCurrency(forecast.currentPrice)}
                        <span className="kpi-unit"> / Qtl</span>
                    </strong>
                    <span className="kpi-meta">
                        As of {formatDate(forecast.latestPriceDate)}
                    </span>
                </div>

                <div className="forecast-kpi-card">
                    <span className="kpi-label">
                        Predicted Final Price
                        {finalForecast?.date ? ` (${formatDate(finalForecast.date)})` : ""}
                    </span>
                    <strong className="kpi-value price-green">
                        {formatNullableCurrency(finalForecast?.predictedPrice)}
                        {finalForecast?.predictedPrice !== null &&
                        finalForecast?.predictedPrice !== undefined && (
                            <span className="kpi-unit"> / Qtl</span>
                        )}
                    </strong>
                    <span className="kpi-meta">
                        End of {forecast.forecastDays}-day window
                    </span>
                </div>

                <div className="forecast-kpi-card">
                    <span className="kpi-label">Expected Price Change</span>
                    <strong
                        className={`kpi-value ${
                            Number(forecast.expectedPriceChangePercent) > 0
                                ? "price-green"
                                : Number(forecast.expectedPriceChangePercent) < 0
                                ? "text-muted-red"
                                : ""
                        }`}
                    >
                        {formatSignedPercent(forecast.expectedPriceChangePercent)}
                    </strong>
                    <span className="kpi-meta">Across forecast horizon</span>
                </div>

                <div className="forecast-kpi-card">
                    <span className="kpi-label">Historical Observations</span>
                    <strong className="kpi-value">
                        {forecast.historicalRecords !== null && forecast.historicalRecords !== undefined
                            ? `${forecast.historicalRecords} dates`
                            : "Not available"}
                    </strong>
                    <span className="kpi-meta">
                        {forecast.historicalStartDate && forecast.historicalEndDate
                            ? `${formatDate(forecast.historicalStartDate)} – ${formatDate(forecast.historicalEndDate)}`
                            : "Lookback window"}
                    </span>
                </div>

                <div className="forecast-kpi-card">
                    <span className="kpi-label">Price Trend</span>
                    <div className="kpi-trend-wrap">
                        <span className={trendInfo.className}>
                            <TrendIcon size={16} aria-hidden="true" />
                            <span>{trendInfo.label}</span>
                        </span>
                    </div>
                    <span className="kpi-meta">Based on recent price movement</span>
                </div>
            </div>

            {/* Model & Validation Details */}
            <div className="forecast-details-box">
                <div className="forecast-detail-item">
                    <span className="detail-label">Selected Forecasting Model</span>
                    <strong className="detail-value">{formatModelName(forecast.model)}</strong>
                </div>

                <div className="forecast-detail-item">
                    <span className="detail-label">
                        Validation MAE
                        <span
                            className="info-hint"
                            title="Mean Absolute Error: average absolute prediction error on the backend's validation observations. Not a confidence percentage or guaranteed error range."
                        >
                            <Info size={13} aria-hidden="true" />
                        </span>
                    </span>
                    <strong className="detail-value">
                        {forecast.validationMae !== null && forecast.validationMae !== undefined
                            ? `${formatNullableCurrency(forecast.validationMae)} / Qtl`
                            : "Not available"}
                    </strong>
                    <span className="detail-caption">
                        Average absolute error on backend validation observations
                    </span>
                </div>

                <div className="forecast-detail-item">
                    <span className="detail-label">Historical Price Variability</span>
                    <strong className="detail-value">
                        {forecast.volatility !== null && forecast.volatility !== undefined && !isNaN(Number(forecast.volatility))
                            ? `${Number(forecast.volatility).toFixed(2)}%`
                            : "Not available"}
                    </strong>
                    <span className="detail-caption">Observed volatility in recent prices</span>
                </div>

                <div className="forecast-detail-item">
                    <span className="detail-label">
                        <Calendar size={13} aria-hidden="true" /> Historical Window
                    </span>
                    <strong className="detail-value">
                        {forecast.historicalStartDate && forecast.historicalEndDate
                            ? `${formatDate(forecast.historicalStartDate)} to ${formatDate(forecast.historicalEndDate)}`
                            : "Not available"}
                    </strong>
                    <span className="detail-caption">
                        Latest observed price on {formatDate(forecast.latestPriceDate)}
                    </span>
                </div>
            </div>
        </div>
    );
}

export default ForecastSummary;
