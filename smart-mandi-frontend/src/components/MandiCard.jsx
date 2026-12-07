import { Trophy, Navigation, MapPin, Clock, Calendar, Route, ExternalLink, Loader2, TrendingUp, Scale } from "lucide-react";
import { formatCurrency, formatDistance, formatDuration, formatDate } from "../utils/formatters";

function MandiCard({
    mandi,
    isSelected,
    isRouteLoading,
    onViewRoute,
    onSelect,
    onViewForecast,
    onSellWait
}) {
    const isRecommended = Boolean(mandi.recommended);

    const handleNavigation = (e) => {
        e.stopPropagation();
        if (!mandi.latitude || !mandi.longitude) {
            alert("Coordinates are not available for this mandi.");
            return;
        }
        const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${mandi.latitude},${mandi.longitude}&travelmode=driving&dir_action=navigate`;
        window.open(navUrl, "_blank", "noopener,noreferrer");
    };

    const handleRouteClick = (e) => {
        e.stopPropagation();
        onViewRoute(mandi);
    };

    const handleForecastClick = (e) => {
        e.stopPropagation();
        if (onViewForecast) {
            onViewForecast(mandi);
        }
    };

    const handleSellWaitClick = (e) => {
        e.stopPropagation();
        if (onSellWait) {
            onSellWait(mandi);
        }
    };

    return (
        <article
            className={`mandi-card ${isRecommended ? "recommended-card" : ""} ${isSelected ? "selected-card" : ""}`}
            onClick={() => onSelect(mandi)}
            aria-label={`${mandi.marketName} Mandi Recommendation, Rank ${mandi.rank}`}
        >
            {/* Top Header Badge Row */}
            <div className="card-top-header">
                <div className="rank-and-title">
                    <span className={`rank-badge ${mandi.rank === 1 ? "rank-first" : ""}`}>
                        #{mandi.rank}
                    </span>
                    <div className="market-identity">
                        <h3 className="market-name">{mandi.marketName} Mandi</h3>
                        <span className="market-location">
                            <MapPin size={13} aria-hidden="true" />
                            {mandi.district}, {mandi.state}
                        </span>
                    </div>
                </div>

                {isRecommended && (
                    <div className="recommended-badge" role="status">
                        <Trophy size={14} className="trophy-icon" aria-hidden="true" />
                        <span>Best Recommendation</span>
                    </div>
                )}
            </div>

            {/* Crop Specifics */}
            <div className="crop-spec-tags">
                <span className="spec-tag">{mandi.commodity}</span>
                <span className="spec-tag">{mandi.variety}</span>
                <span className="spec-tag grade-tag">{mandi.grade}</span>
                {mandi.arrivalDate && (
                    <span className="arrival-date-tag" title="Price Arrival Date">
                        <Calendar size={12} aria-hidden="true" />
                        <span>{formatDate(mandi.arrivalDate)}</span>
                    </span>
                )}
            </div>

            {/* Financial Breakdown Table / Grid */}
            <div className="financial-breakdown">
                <div className="fin-row">
                    <span className="fin-label">Modal Price:</span>
                    <span className="fin-value">{formatCurrency(mandi.modalPrice)} / Qtl</span>
                </div>
                <div className="fin-row">
                    <span className="fin-label">Gross Revenue ({mandi.quantity} Qtl):</span>
                    <span className="fin-value">{formatCurrency(mandi.grossRevenue)}</span>
                </div>
                <div className="fin-row transport-cost-row">
                    <span className="fin-label">Est. Transport Cost (Round-trip):</span>
                    <span className="fin-value text-muted-red">
                        −{formatCurrency(mandi.transportationCost)}
                    </span>
                </div>
                <div className="fin-divider" />
                <div className="fin-row net-revenue-row">
                    <span className="net-label">Est. Net Revenue:</span>
                    <span className="net-value price-green">{formatCurrency(mandi.netRevenue)}</span>
                </div>
            </div>

            {/* Road Travel Info */}
            <div className="travel-details-row">
                <div className="travel-detail-item">
                    <Route size={15} aria-hidden="true" />
                    <span>Road Distance: <strong>{formatDistance(mandi.roadDistanceKm)}</strong></span>
                </div>
                <div className="travel-detail-item">
                    <Clock size={15} aria-hidden="true" />
                    <span>Travel Time: <strong>{formatDuration(mandi.travelDurationMinutes)}</strong></span>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="card-actions">
                <button
                    type="button"
                    onClick={handleRouteClick}
                    disabled={isRouteLoading}
                    className={`btn ${isSelected ? "btn-primary" : "btn-outline"} route-action-btn`}
                    aria-label={`View road route to ${mandi.marketName} Mandi`}
                >
                    {isRouteLoading && isSelected ? (
                        <>
                            <Loader2 size={15} className="spin" aria-hidden="true" />
                            <span>Loading Route...</span>
                        </>
                    ) : (
                        <>
                            <Route size={15} aria-hidden="true" />
                            <span>{isSelected ? "Route Active" : "View Route"}</span>
                        </>
                    )}
                </button>

                <button
                    type="button"
                    onClick={handleNavigation}
                    className="btn btn-secondary nav-action-btn"
                    aria-label={`Open Google Maps navigation to ${mandi.marketName} Mandi`}
                >
                    <Navigation size={15} aria-hidden="true" />
                    <span>Start Navigation</span>
                    <ExternalLink size={12} className="ext-icon" aria-hidden="true" />
                </button>
            </div>

            <div className="card-secondary-actions">
                <button
                    type="button"
                    onClick={handleForecastClick}
                    className="btn btn-outline btn-sm"
                    aria-label={`View price forecast for ${mandi.marketName} Mandi`}
                >
                    <TrendingUp size={14} aria-hidden="true" />
                    <span>View Price Forecast</span>
                </button>

                <button
                    type="button"
                    onClick={handleSellWaitClick}
                    className="btn btn-outline btn-sm"
                    aria-label={`Evaluate sell or wait for ${mandi.marketName} Mandi`}
                >
                    <Scale size={14} aria-hidden="true" />
                    <span>Sell or Wait</span>
                </button>
            </div>
        </article>
    );
}

export default MandiCard;
