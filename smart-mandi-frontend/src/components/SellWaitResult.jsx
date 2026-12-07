import { CheckCircle2, Clock, MinusCircle, AlertTriangle, Calendar } from "lucide-react";
import {
    formatNullableCurrency,
    formatDate,
    formatModelName
} from "../utils/formatters";
import RevenueComparison from "./RevenueComparison";

function SellWaitResult({ result }) {
    if (!result) return null;

    const getDecisionConfig = (decision) => {
        switch (decision) {
            case "SELL_NOW":
                return {
                    title: "Sell Now",
                    badgeText: "SELL NOW",
                    subtitle: "Selling now may be financially more beneficial than the evaluated future alternatives.",
                    className: "decision-sell-now",
                    Icon: CheckCircle2
                };
            case "WAIT":
                return {
                    title: "Consider Waiting",
                    badgeText: "CONSIDER WAITING",
                    subtitle: "Waiting for the recommended selling window shows a potential net revenue advantage after storage costs.",
                    className: "decision-wait",
                    Icon: Clock
                };
            case "HOLD":
                return {
                    title: "No Clear Advantage",
                    badgeText: "NO CLEAR ADVANTAGE",
                    subtitle: "The predicted financial difference is not sufficient to confidently favour selling now or waiting.",
                    className: "decision-hold",
                    Icon: MinusCircle
                };
            case "INSUFFICIENT_DATA":
            default:
                return {
                    title: "Not Enough Historical Data",
                    badgeText: "INSUFFICIENT DATA",
                    subtitle: "Recent historical price data is insufficient to evaluate a Sell-or-Wait decision for this mandi and crop. Please try another mandi, commodity, or variety.",
                    className: "decision-insufficient",
                    Icon: AlertTriangle
                };
        }
    };

    const config = getDecisionConfig(result.decision);
    const DecisionIcon = config.Icon;
    const isInsufficient = result.decision === "INSUFFICIENT_DATA";
    const isWait = result.decision === "WAIT";

    return (
        <div className="sellwait-result-wrapper">
            {/* Prominent Decision Card */}
            <div className={`decision-card ${config.className}`} role="region" aria-label="Selling Decision">
                <div className="decision-top-row">
                    <div className="decision-title-group">
                        <div className="decision-icon-wrap" aria-hidden="true">
                            <DecisionIcon size={28} />
                        </div>
                        <div>
                            <span className="decision-pill">{config.badgeText}</span>
                            <h3 className="decision-heading">{config.title}</h3>
                        </div>
                    </div>

                    <div className="decision-context-tags">
                        <span className="spec-tag">{result.marketName} Mandi</span>
                        <span className="spec-tag">{result.commodity}</span>
                        <span className="spec-tag">{result.variety}</span>
                    </div>
                </div>

                <p className="decision-subtitle">{config.subtitle}</p>

                {result.reason && (
                    <div className="decision-reason-box">
                        <strong>Backend Analysis: </strong>
                        <span>{result.reason}</span>
                    </div>
                )}

                {/* WAIT-specific highlights */}
                {isWait && (
                    <div className="wait-highlights-grid">
                        <div className="wait-highlight-item">
                            <span className="wait-label">Recommended Waiting Days</span>
                            <strong className="wait-value">
                                {result.recommendedWaitingDays !== null && result.recommendedWaitingDays !== undefined
                                    ? `${result.recommendedWaitingDays} ${result.recommendedWaitingDays === 1 ? "day" : "days"}`
                                    : "Not available"}
                            </strong>
                        </div>
                        <div className="wait-highlight-item">
                            <span className="wait-label">
                                <Calendar size={13} aria-hidden="true" /> Recommended Selling Date
                            </span>
                            <strong className="wait-value">
                                {result.recommendedSellingDate
                                    ? formatDate(result.recommendedSellingDate)
                                    : "Not available"}
                            </strong>
                        </div>
                        <div className="wait-highlight-item">
                            <span className="wait-label">Expected Future Price</span>
                            <strong className="wait-value">
                                {formatNullableCurrency(result.expectedFuturePrice)} / Qtl
                            </strong>
                        </div>
                        <div className="wait-highlight-item">
                            <span className="wait-label">Estimated Storage Cost</span>
                            <strong className="wait-value">
                                {formatNullableCurrency(result.holdingCost)}
                            </strong>
                        </div>
                        <div className="wait-highlight-item">
                            <span className="wait-label">Potential Additional Revenue</span>
                            <strong className="wait-value price-green">
                                {formatNullableCurrency(result.potentialAdditionalRevenue)}
                            </strong>
                        </div>
                    </div>
                )}

                {/* Model & Volatility Metadata (when available) */}
                {!isInsufficient && (
                    <div className="decision-meta-strip">
                        <span>
                            <strong>Latest Observed Date:</strong>{" "}
                            {result.latestPriceDate ? formatDate(result.latestPriceDate) : "Not available"}
                        </span>
                        <span>
                            <strong>Forecasting Model:</strong>{" "}
                            {formatModelName(result.forecastingModel)}
                        </span>
                        <span>
                            <strong>Validation MAE:</strong>{" "}
                            {result.validationMae !== null && result.validationMae !== undefined
                                ? `${formatNullableCurrency(result.validationMae)} / Qtl`
                                : "Not available"}
                        </span>
                        <span>
                            <strong>Historical Volatility:</strong>{" "}
                            {result.volatility !== null && result.volatility !== undefined && !isNaN(Number(result.volatility))
                                ? `${Number(result.volatility).toFixed(2)}%`
                                : "Not available"}
                        </span>
                    </div>
                )}
            </div>

            {/* Financial Comparison (only for valid decisions, never for INSUFFICIENT_DATA) */}
            {!isInsufficient && <RevenueComparison result={result} />}
        </div>
    );
}

export default SellWaitResult;
