import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ReferenceLine
} from "recharts";
import { formatNullableCurrency, formatShortDate, formatDate } from "../utils/formatters";

function ForecastTooltip({ active, payload }) {
    if (!active || !payload || payload.length === 0) return null;
    const point = payload[0]?.payload;
    if (!point) return null;

    return (
        <div className="chart-custom-tooltip">
            <p className="tooltip-date">{formatDate(point.date)}</p>
            {point.observedPrice !== null && (
                <p className="tooltip-value observed">
                    Latest Observed: <strong>{formatNullableCurrency(point.observedPrice)} / Qtl</strong>
                </p>
            )}
            {point.predictedPrice !== null && (
                <p className="tooltip-value predicted">
                    Predicted Price: <strong>{formatNullableCurrency(point.predictedPrice)} / Qtl</strong>
                </p>
            )}
        </div>
    );
}

function ForecastChart({ forecast }) {
    if (!forecast || !Array.isArray(forecast.forecasts) || forecast.forecasts.length === 0) {
        return null;
    }

    const hasObserved =
        forecast.currentPrice !== null &&
        forecast.currentPrice !== undefined &&
        !isNaN(Number(forecast.currentPrice));

    const chartData = [];

    if (hasObserved && forecast.latestPriceDate) {
        chartData.push({
            date: forecast.latestPriceDate,
            shortDate: formatShortDate(forecast.latestPriceDate),
            observedPrice: Number(forecast.currentPrice),
            predictedPrice: null
        });
    }

    forecast.forecasts.forEach((item) => {
        if (item && item.date) {
            chartData.push({
                date: item.date,
                shortDate: formatShortDate(item.date),
                observedPrice: null,
                predictedPrice:
                    item.predictedPrice !== null && item.predictedPrice !== undefined
                        ? Number(item.predictedPrice)
                        : null
            });
        }
    });

    return (
        <div className="forecast-chart-card">
            <div className="chart-header">
                <h4 className="chart-title">
                    Price Forecast Trajectory ({forecast.commodity} — {forecast.variety})
                </h4>
                <p className="chart-subtitle">
                    Comparing latest observed price ({formatDate(forecast.latestPriceDate)}) with predicted prices for the next {forecast.forecastDays} {forecast.forecastDays === 1 ? "day" : "days"}.
                </p>
            </div>

            <div className="chart-responsive-box">
                <ResponsiveContainer width="100%" height={320}>
                    <LineChart data={chartData} margin={{ top: 16, right: 24, left: 10, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis
                            dataKey="shortDate"
                            tick={{ fontSize: 12, fill: "#64748B" }}
                            tickMargin={8}
                        />
                        <YAxis
                            domain={["auto", "auto"]}
                            tick={{ fontSize: 12, fill: "#64748B" }}
                            tickFormatter={(val) => `₹${val}`}
                            width={70}
                        />
                        <Tooltip content={<ForecastTooltip />} />
                        <Legend wrapperStyle={{ fontSize: "13px", paddingTop: "8px" }} />
                        {hasObserved && (
                            <ReferenceLine
                                y={Number(forecast.currentPrice)}
                                stroke="#64748B"
                                strokeDasharray="3 3"
                                label={{
                                    value: `Latest: ₹${Number(forecast.currentPrice).toFixed(0)}`,
                                    position: "insideTopRight",
                                    fill: "#475569",
                                    fontSize: 11
                                }}
                            />
                        )}
                        <Line
                            type="monotone"
                            dataKey="observedPrice"
                            name="Latest Observed Price (₹/Qtl)"
                            stroke="#0284C7"
                            strokeWidth={2}
                            dot={{ r: 6, fill: "#0284C7", stroke: "#FFFFFF", strokeWidth: 2 }}
                            connectNulls={false}
                            isAnimationActive={false}
                        />
                        <Line
                            type="monotone"
                            dataKey="predictedPrice"
                            name="Predicted Price (₹/Qtl)"
                            stroke="#166534"
                            strokeWidth={2.5}
                            strokeDasharray="6 4"
                            dot={{ r: 4, fill: "#166534", stroke: "#FFFFFF", strokeWidth: 1.5 }}
                            activeDot={{ r: 6 }}
                            connectNulls={false}
                            isAnimationActive={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default ForecastChart;
