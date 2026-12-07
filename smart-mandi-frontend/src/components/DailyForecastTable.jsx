import { formatNullableCurrency, formatDate } from "../utils/formatters";

function DailyForecastTable({ forecast }) {
    if (!forecast || !Array.isArray(forecast.forecasts) || forecast.forecasts.length === 0) {
        return null;
    }

    const basePrice =
        forecast.currentPrice !== null &&
        forecast.currentPrice !== undefined &&
        !isNaN(Number(forecast.currentPrice))
            ? Number(forecast.currentPrice)
            : null;

    return (
        <div className="forecast-table-card">
            <div className="table-header-row">
                <h4 className="chart-title">Daily Forecast Breakdown</h4>
                <span className="table-note">
                    Showing all {forecast.forecasts.length} predicted {forecast.forecasts.length === 1 ? "date" : "dates"}
                </span>
            </div>

            <div className="table-scroll-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th scope="col">Forecast Date</th>
                            <th scope="col">Predicted Price (₹/Qtl)</th>
                            <th scope="col">Est. Difference vs Latest Observed (Frontend)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {forecast.forecasts.map((item) => {
                            const pred =
                                item.predictedPrice !== null &&
                                item.predictedPrice !== undefined &&
                                !isNaN(Number(item.predictedPrice))
                                    ? Number(item.predictedPrice)
                                    : null;

                            const diff = basePrice !== null && pred !== null ? pred - basePrice : null;
                            const diffPct =
                                diff !== null && basePrice > 0 ? (diff / basePrice) * 100 : null;

                            return (
                                <tr key={item.date}>
                                    <td>{formatDate(item.date)}</td>
                                    <td>
                                        <strong>{formatNullableCurrency(item.predictedPrice)}</strong>
                                    </td>
                                    <td>
                                        {diff === null ? (
                                            <span className="text-muted">Not available</span>
                                        ) : (
                                            <span
                                                className={
                                                    diff > 0
                                                        ? "price-green"
                                                        : diff < 0
                                                        ? "text-muted-red"
                                                        : ""
                                                }
                                            >
                                                {diff > 0 ? "+" : ""}
                                                {formatNullableCurrency(diff)}
                                                {diffPct !== null
                                                    ? ` (${diffPct > 0 ? "+" : ""}${diffPct.toFixed(2)}%)`
                                                    : ""}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default DailyForecastTable;
