import MandiCard from "./MandiCard";
import { Info } from "lucide-react";

function RecommendationList({
    recommendations,
    selectedMandi,
    isRouteLoading,
    onViewRoute,
    onSelectMandi,
    onViewForecast,
    onSellWait
}) {
    if (!recommendations || recommendations.length === 0) {
        return null;
    }

    return (
        <section className="recommendation-list-wrapper" aria-label="Mandi Recommendations List">
            <div className="list-header">
                <h2 className="list-title">Ranked Mandis by Estimated Net Revenue</h2>
                <span className="list-subtitle">
                    Select a card to inspect on map, view driving route, forecast prices, or check Sell-or-Wait
                </span>
            </div>

            <div className="mandi-cards-stack">
                {recommendations.map((mandi) => (
                    <MandiCard
                        key={mandi.mandiId || `mandi-${mandi.rank}`}
                        mandi={mandi}
                        isSelected={selectedMandi && selectedMandi.mandiId === mandi.mandiId}
                        isRouteLoading={isRouteLoading && selectedMandi && selectedMandi.mandiId === mandi.mandiId}
                        onViewRoute={onViewRoute}
                        onSelect={onSelectMandi}
                        onViewForecast={onViewForecast}
                        onSellWait={onSellWait}
                    />
                ))}
            </div>

            <div className="mandi-location-notice">
                <Info size={16} aria-hidden="true" />
                <span>
                    <strong>Market Advisory:</strong> Mandi coordinates may reflect approximate market yards or town centers. Please verify exact gate entry and prevailing spot rates before dispatching produce.
                </span>
            </div>
        </section>
    );
}

export default RecommendationList;
