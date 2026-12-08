import { useState } from "react";
import {
    Trophy, Navigation, MapPin, Clock, Calendar, Route, ExternalLink, Loader2,
    TrendingUp, Scale, Truck, Warehouse, ChevronDown, X
} from "lucide-react";
import { formatCurrency, formatDistance, formatDuration, formatDate } from "../utils/formatters";

function MandiCard({
    mandi,
    index = 0,
    bestNetRevenue,
    isSelected,
    isRouteLoading,
    onViewRoute,
    onSelect,
    onViewForecast,
    onSellWait,
    onTransport,
    onWarehouses,
    transportSelection,
    onClearTransport
}) {
    const [expanded, setExpanded] = useState(Boolean(mandi.recommended));
    const isRecommended = Boolean(mandi.recommended);

    // A selected transport estimate replaces (never stacks with) the default round-trip estimate
    const transportCost = transportSelection ? transportSelection.estimatedCost : Number(mandi.transportationCost);
    const netRevenue = transportSelection
        ? Number(mandi.grossRevenue) - transportSelection.estimatedCost
        : Number(mandi.netRevenue);
    const gapToBest = bestNetRevenue !== undefined ? Number(bestNetRevenue) - netRevenue : 0;
    const netShare = bestNetRevenue > 0 ? Math.max(0, Math.min(100, (netRevenue / bestNetRevenue) * 100)) : 0;

    const stop = (fn) => (e) => {
        e.stopPropagation();
        fn?.();
    };

    const handleNavigation = () => {
        if (!mandi.latitude || !mandi.longitude) return;
        const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${mandi.latitude},${mandi.longitude}&travelmode=driving&dir_action=navigate`;
        window.open(navUrl, "_blank", "noopener,noreferrer");
    };

    return (
        <article
            className={`mandi-card result-card ${isRecommended ? "recommended-card" : ""} ${isSelected ? "selected-card" : ""}`}
            style={{ "--i": index }}
            onClick={() => onSelect(mandi)}
            aria-label={`${mandi.marketName} Mandi, rank ${mandi.rank}`}
        >
            <div className="card-top-header">
                <div className="rank-and-title">
                    <span className={`rank-badge ${mandi.rank === 1 ? "rank-first" : ""}`}>#{mandi.rank}</span>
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
                        <Trophy size={14} aria-hidden="true" />
                        <span>Recommended</span>
                    </div>
                )}
            </div>

            <div className="mandi-metrics">
                <div>
                    <span className="metric-label">Mandi price</span>
                    <strong>{formatCurrency(mandi.modalPrice)}<small>/qtl</small></strong>
                </div>
                <div>
                    <span className="metric-label">Distance</span>
                    <strong>{formatDistance(mandi.roadDistanceKm)}</strong>
                </div>
                <div>
                    <span className="metric-label">Travel time</span>
                    <strong>{formatDuration(mandi.travelDurationMinutes)}</strong>
                </div>
                <div className="metric-net">
                    <span className="metric-label">Est. net revenue</span>
                    <strong className="price-green">{formatCurrency(netRevenue)}</strong>
                </div>
            </div>

            <div className="revenue-meter" aria-hidden="true">
                <div className="revenue-meter-fill" style={{ width: `${netShare}%` }} />
            </div>
            <div className="revenue-meter-caption">
                {gapToBest <= 0
                    ? "Highest estimated net revenue among results"
                    : `${formatCurrency(gapToBest)} less than the top mandi's default estimate`}
            </div>

            {transportSelection && (
                <div className="applied-transport" onClick={(e) => e.stopPropagation()}>
                    <Truck size={14} aria-hidden="true" />
                    <span>
                        Using <strong>{transportSelection.providerName}</strong> estimate {formatCurrency(transportSelection.estimatedCost)} instead of the default {formatCurrency(mandi.transportationCost)}.
                    </span>
                    <button type="button" className="icon-btn" onClick={stop(onClearTransport)} aria-label="Remove selected transport estimate">
                        <X size={14} />
                    </button>
                </div>
            )}

            <button
                type="button"
                className="expand-toggle"
                aria-expanded={expanded}
                onClick={stop(() => setExpanded((v) => !v))}
            >
                <span>{expanded ? "Hide" : "Show"} cost breakdown</span>
                <ChevronDown size={16} className={expanded ? "rotated" : ""} aria-hidden="true" />
            </button>

            {expanded && (
                <div className="card-expand">
                    <div className="crop-spec-tags">
                        <span className="spec-tag">{mandi.commodity}</span>
                        <span className="spec-tag">{mandi.variety}</span>
                        <span className="spec-tag grade-tag">{mandi.grade}</span>
                        {mandi.arrivalDate && (
                            <span className="arrival-date-tag" title="Price arrival date">
                                <Calendar size={12} aria-hidden="true" />
                                <span>{formatDate(mandi.arrivalDate)}</span>
                            </span>
                        )}
                    </div>
                    <div className="financial-breakdown">
                        <div className="fin-row">
                            <span className="fin-label">Gross revenue ({mandi.quantity} qtl × {formatCurrency(mandi.modalPrice)})</span>
                            <span className="fin-value">{formatCurrency(mandi.grossRevenue)}</span>
                        </div>
                        <div className="fin-row transport-cost-row">
                            <span className="fin-label">
                                {transportSelection ? "Selected transport estimate" : "Est. transport cost (round trip)"}
                            </span>
                            <span className="fin-value text-muted-red">−{formatCurrency(transportCost)}</span>
                        </div>
                        <div className="fin-divider" />
                        <div className="fin-row net-revenue-row">
                            <span className="net-label">Est. net revenue</span>
                            <span className="net-value price-green">{formatCurrency(netRevenue)}</span>
                        </div>
                    </div>
                    <div className="travel-details-row">
                        <div className="travel-detail-item">
                            <Route size={15} aria-hidden="true" />
                            <span>Road distance: <strong>{formatDistance(mandi.roadDistanceKm)}</strong></span>
                        </div>
                        <div className="travel-detail-item">
                            <Clock size={15} aria-hidden="true" />
                            <span>Travel time: <strong>{formatDuration(mandi.travelDurationMinutes)}</strong></span>
                        </div>
                    </div>
                </div>
            )}

            <div className="card-actions">
                <button
                    type="button"
                    onClick={stop(() => onViewRoute(mandi))}
                    disabled={isRouteLoading}
                    className={`btn btn-sm ${isSelected ? "btn-primary" : "btn-outline"}`}
                >
                    {isRouteLoading && isSelected
                        ? <><Loader2 size={15} className="spin" aria-hidden="true" /> Loading route</>
                        : <><Route size={15} aria-hidden="true" /> View route</>}
                </button>
                <button type="button" onClick={stop(() => onViewForecast?.(mandi))} className="btn btn-sm btn-outline">
                    <TrendingUp size={15} aria-hidden="true" /> Forecast
                </button>
                <button type="button" onClick={stop(() => onSellWait?.(mandi))} className="btn btn-sm btn-outline">
                    <Scale size={15} aria-hidden="true" /> Sell or wait
                </button>
                <button type="button" onClick={stop(() => onTransport?.(mandi))} className="btn btn-sm btn-outline">
                    <Truck size={15} aria-hidden="true" /> Transport
                </button>
                <button
                    type="button"
                    onClick={stop(() => onWarehouses?.({ commodity: mandi.commodity, quantity: mandi.quantity }))}
                    className="btn btn-sm btn-outline"
                >
                    <Warehouse size={15} aria-hidden="true" /> Warehouses
                </button>
                <button
                    type="button"
                    onClick={stop(handleNavigation)}
                    className="btn btn-sm btn-ghost"
                    disabled={!mandi.latitude || !mandi.longitude}
                    aria-label={`Open Google Maps navigation to ${mandi.marketName} Mandi`}
                >
                    <Navigation size={15} aria-hidden="true" /> Navigate <ExternalLink size={12} aria-hidden="true" />
                </button>
            </div>
        </article>
    );
}

export default MandiCard;
