import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Cell
} from "recharts";
import { Info } from "lucide-react";
import {
    formatNullableCurrency,
    formatSignedPercent,
    formatDate
} from "../utils/formatters";

function RevenueTooltip({ active, payload }) {
    if (!active || !payload || payload.length === 0) return null;
    const item = payload[0]?.payload;
    if (!item) return null;
    return (
        <div className="chart-custom-tooltip">
            <p className="tooltip-date">{item.option}</p>
            <p className="tooltip-value">
                Net Revenue: <strong>{formatNullableCurrency(item.revenue)}</strong>
            </p>
        </div>
    );
}

function RevenueComparison({ result }) {
    if (!result || result.decision === "INSUFFICIENT_DATA") {
        return null;
    }

    const isWait = result.decision === "WAIT";
    const addRev =
        result.potentialAdditionalRevenue !== null &&
        result.potentialAdditionalRevenue !== undefined &&
        !isNaN(Number(result.potentialAdditionalRevenue))
            ? Number(result.potentialAdditionalRevenue)
            : null;
    const isReduction = addRev !== null && addRev < 0;

    const hasChartData =
        result.currentRevenue !== null &&
        result.currentRevenue !== undefined &&
        result.expectedNetRevenue !== null &&
        result.expectedNetRevenue !== undefined;

    const chartData = hasChartData
        ? [
              {
                  option: "Sell Now",
                  revenue: Number(result.currentRevenue),
                  fill: "#0284C7"
              },
              {
                  option: isWait ? "Wait (Net After Storage)" : "Best Future Alt. (Net)",
                  revenue: Number(result.expectedNetRevenue),
                  fill: isWait ? "#166534" : "#64748B"
              }
          ]
        : [];

    return (
        <div className="revenue-comparison-section">
            <h4 className="comparison-heading">Financial Comparison</h4>

            <div className="comparison-cards-grid">
                {/* Selling Now Card */}
                <div className="comparison-card">
                    <div className="comparison-card-header">
                        <span className="comparison-badge now-badge">Current Option</span>
                        <h5>Selling Now</h5>
                    </div>
                    <div className="comparison-rows">
                        <div className="fin-row">
                            <span className="fin-label">Latest Observed Price:</span>
                            <span className="fin-value">
                                {formatNullableCurrency(result.currentPrice)} / Qtl
                            </span>
                        </div>
                        <div className="fin-row">
                            <span className="fin-label">Price Date:</span>
                            <span className="fin-value">
                                {result.latestPriceDate ? formatDate(result.latestPriceDate) : "Not available"}
                            </span>
                        </div>
                        <div className="fin-row">
                            <span className="fin-label">Crop Quantity:</span>
                            <span className="fin-value">
                                {result.quantity !== null && result.quantity !== undefined
                                    ? `${result.quantity} Qtl`
                                    : "Not available"}
                            </span>
                        </div>
                        <div className="fin-divider" />
                        <div className="fin-row net-revenue-row">
                            <span className="net-label">Current Est. Revenue:</span>
                            <span className="net-value">
                                {formatNullableCurrency(result.currentRevenue)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Best Evaluated Future Option Card */}
                <div className={`comparison-card ${isWait ? "comparison-card-recommended" : ""}`}>
                    <div className="comparison-card-header">
                        <span className={`comparison-badge ${isWait ? "rec-future-badge" : "alt-future-badge"}`}>
                            {isWait ? "Recommended Future Option" : "Best Evaluated Future Alternative"}
                        </span>
                        <h5>
                            {isWait && result.recommendedSellingDate
                                ? `Selling on ${formatDate(result.recommendedSellingDate)}`
                                : "Evaluated Future Selling"}
                        </h5>
                    </div>
                    <div className="comparison-rows">
                        <div className="fin-row">
                            <span className="fin-label">Expected Future Price:</span>
                            <span className="fin-value">
                                {formatNullableCurrency(result.expectedFuturePrice)} / Qtl
                            </span>
                        </div>
                        <div className="fin-row">
                            <span className="fin-label">Expected Gross Revenue:</span>
                            <span className="fin-value">
                                {formatNullableCurrency(result.expectedFutureRevenue)}
                            </span>
                        </div>
                        <div className="fin-row">
                            <span className="fin-label">
                                Est. Total Storage Cost ({formatNullableCurrency(result.dailyStorageCost)}/day):
                            </span>
                            <span className="fin-value text-muted-red">
                                {result.holdingCost !== null && result.holdingCost !== undefined
                                    ? `−${formatNullableCurrency(result.holdingCost)}`
                                    : "Not available"}
                            </span>
                        </div>
                        <div className="fin-divider" />
                        <div className="fin-row net-revenue-row">
                            <span className="net-label">Expected Net Revenue:</span>
                            <span className={`net-value ${isWait ? "price-green" : ""}`}>
                                {formatNullableCurrency(result.expectedNetRevenue)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Financial Difference Card */}
                <div className="comparison-card">
                    <div className="comparison-card-header">
                        <span className="comparison-badge diff-badge">Net Difference</span>
                        <h5>
                            {isReduction ? "Estimated Reduction in Revenue" : "Potential Additional Revenue"}
                        </h5>
                    </div>
                    <div className="comparison-rows">
                        <div className="fin-row">
                            <span className="fin-label">
                                {isReduction ? "Estimated Reduction:" : "Potential Gain:"}
                            </span>
                            <span
                                className={`fin-value ${
                                    addRev === null
                                        ? ""
                                        : addRev > 0
                                        ? "price-green"
                                        : addRev < 0
                                        ? "text-muted-red"
                                        : ""
                                }`}
                            >
                                <strong>{formatNullableCurrency(result.potentialAdditionalRevenue)}</strong>
                            </span>
                        </div>
                        <div className="fin-row">
                            <span className="fin-label">Expected Revenue Change:</span>
                            <span
                                className={`fin-value ${
                                    Number(result.expectedRevenueChangePercent) > 0
                                        ? "price-green"
                                        : Number(result.expectedRevenueChangePercent) < 0
                                        ? "text-muted-red"
                                        : ""
                                }`}
                            >
                                <strong>{formatSignedPercent(result.expectedRevenueChangePercent)}</strong>
                            </span>
                        </div>
                        {result.recommendedWaitingDays !== null && result.recommendedWaitingDays !== undefined && (
                            <div className="fin-row">
                                <span className="fin-label">Evaluated Waiting Period:</span>
                                <span className="fin-value">
                                    {result.recommendedWaitingDays}{" "}
                                    {result.recommendedWaitingDays === 1 ? "day" : "days"}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Bar Chart Comparison */}
            {hasChartData && (
                <div className="forecast-chart-card mt-4">
                    <div className="chart-header">
                        <h5 className="chart-title">Net Revenue Comparison (₹)</h5>
                        <p className="chart-subtitle">
                            Direct comparison between current selling revenue and expected net revenue after storage costs.
                        </p>
                    </div>
                    <div className="chart-responsive-box">
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={chartData} margin={{ top: 16, right: 24, left: 16, bottom: 8 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                                <XAxis dataKey="option" tick={{ fontSize: 13, fill: "#1F2937" }} />
                                <YAxis
                                    tick={{ fontSize: 12, fill: "#64748B" }}
                                    tickFormatter={(val) => `₹${val}`}
                                    width={80}
                                />
                                <Tooltip content={<RevenueTooltip />} />
                                <Bar dataKey="revenue" name="Estimated Revenue (₹)" radius={[6, 6, 0, 0]} maxBarSize={90}>
                                    {chartData.map((entry) => (
                                        <Cell key={entry.option} fill={entry.fill} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            <div className="mandi-location-notice mt-4">
                <Info size={16} aria-hidden="true" />
                <span>
                    Estimated revenue considers the available mandi prices and specified storage costs. Transportation costs, spoilage, market fees, and other expenses are not included, and actual returns are not guaranteed.
                </span>
            </div>
        </div>
    );
}

export default RevenueComparison;
