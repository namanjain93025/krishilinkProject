import { useState } from "react";
import {
    ResponsiveContainer,
    ComposedChart,
    Line,
    Area,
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
                    Observed: <strong>{formatNullableCurrency(point.observedPrice)} / qtl</strong>
                </p>
            )}
            {point.predictedPrice !== null && (
                <p className="tooltip-value predicted">
                    Predicted: <strong>{formatNullableCurrency(point.predictedPrice)} / qtl</strong>
                </p>
            )}
        </div>
    );
}

const toNumber = (v) => (v !== null && v !== undefined && !isNaN(Number(v)) ? Number(v) : null);

// Plots only real observed daily prices from the backend and the model's predictions
function ForecastChart({ forecast }) {
    const [showHistory, setShowHistory] = useState(true);

    if (!forecast || !Array.isArray(forecast.forecasts) || forecast.forecasts.length === 0) {
        return null;
    }

    const history = Array.isArray(forecast.historicalPrices) ? forecast.historicalPrices : [];
    const currentPrice = toNumber(forecast.currentPrice);
    const chartData = [];

    if (showHistory && history.length > 0) {
        history.forEach((p) => {
            if (p?.date) {
                chartData.push({ date: p.date, shortDate: formatShortDate(p.date), observedPrice: toNumber(p.price), predictedPrice: null });
            }
        });
    } else if (currentPrice !== null && forecast.latestPriceDate) {
        chartData.push({
            date: forecast.latestPriceDate,
            shortDate: formatShortDate(forecast.latestPriceDate),
            observedPrice: currentPrice,
            predictedPrice: null
        });
    }

    forecast.forecasts.forEach((item) => {
        if (item?.date) {
            chartData.push({
                date: item.date,
                shortDate: formatShortDate(item.date),
                observedPrice: null,
                predictedPrice: toNumber(item.predictedPrice)
            });
        }
    });

    const firstForecastDate = forecast.forecasts[0]?.date;

    return (
        <div className="forecast-chart-card">
            <div className="chart-header">
                <div>
                    <h4 className="chart-title">Observed and Predicted Prices</h4>
                    <p className="chart-subtitle">
                        Solid line: observed daily prices{history.length ? ` (${history.length} days)` : ""}. Dashed line: model predictions.
                    </p>
                </div>
                {history.length > 0 && (
                    <div className="segmented" role="group" aria-label="Chart range">
                        <button type="button" className={showHistory ? "is-active" : ""} onClick={() => setShowHistory(true)}>History + forecast</button>
                        <button type="button" className={!showHistory ? "is-active" : ""} onClick={() => setShowHistory(false)}>Forecast only</button>
                    </div>
                )}
            </div>
            <div className="chart-responsive-box">
                <ResponsiveContainer width="100%" height={320}>
                    <ComposedChart data={chartData} margin={{ top: 16, right: 20, left: 4, bottom: 4 }}>
                        <defs>
                            <linearGradient id="observedFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#2E7D4F" stopOpacity={0.18} />
                                <stop offset="100%" stopColor="#2E7D4F" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ECE6D6" vertical={false} />
                        <XAxis dataKey="shortDate" tick={{ fontSize: 12, fill: "#64748B" }} tickLine={false} axisLine={{ stroke: "#E7E1D2" }} minTickGap={12} />
                        <YAxis
                            tick={{ fontSize: 12, fill: "#64748B" }}
                            tickLine={false}
                            axisLine={false}
                            domain={["auto", "auto"]}
                            tickFormatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`}
                            width={72}
                        />
                        <Tooltip content={<ForecastTooltip />} />
                        <Legend wrapperStyle={{ fontSize: "13px", paddingTop: "8px" }} />
                        {firstForecastDate && (
                            <ReferenceLine
                                x={formatShortDate(firstForecastDate)}
                                stroke="#B45309"
                                strokeDasharray="4 4"
                                label={{ value: "Forecast starts", position: "insideTopLeft", fill: "#B45309", fontSize: 11 }}
                            />
                        )}
                        <Area
                            type="monotone"
                            dataKey="observedPrice"
                            name="Observed price (₹/qtl)"
                            stroke="#2E7D4F"
                            strokeWidth={2.25}
                            fill="url(#observedFill)"
                            dot={{ r: 3, fill: "#2E7D4F", strokeWidth: 0 }}
                            connectNulls={false}
                        />
                        <Line
                            type="monotone"
                            dataKey="predictedPrice"
                            name="Predicted price (₹/qtl)"
                            stroke="#B45309"
                            strokeWidth={2.5}
                            strokeDasharray="6 4"
                            dot={{ r: 4, fill: "#B45309", stroke: "#FFFFFF", strokeWidth: 1.5 }}
                            activeDot={{ r: 6 }}
                            connectNulls={false}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default ForecastChart;
