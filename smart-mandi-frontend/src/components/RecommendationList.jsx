import { useMemo, useState } from "react";
import { Info, ArrowUpDown, Filter } from "lucide-react";
import MandiCard from "./MandiCard";

const SORTS = {
    rank: { label: "Best net revenue", fn: (a, b) => a.rank - b.rank },
    price: { label: "Highest mandi price", fn: (a, b) => Number(b.modalPrice) - Number(a.modalPrice) },
    distance: { label: "Shortest distance", fn: (a, b) => Number(a.roadDistanceKm) - Number(b.roadDistanceKm) },
    transport: { label: "Lowest transport cost", fn: (a, b) => Number(a.transportationCost) - Number(b.transportationCost) }
};

const DISTANCE_FILTERS = [0, 25, 50, 100, 150];

function RecommendationList({
    recommendations,
    selectedMandi,
    isRouteLoading,
    onViewRoute,
    onSelectMandi,
    onViewForecast,
    onSellWait,
    onTransport,
    onWarehouses,
    transportSelectionFor,
    onClearTransport
}) {
    const [sortKey, setSortKey] = useState("rank");
    const [maxDistance, setMaxDistance] = useState(0);
    const [profitableOnly, setProfitableOnly] = useState(false);

    const visible = useMemo(() => {
        const list = (recommendations || []).filter((m) =>
            (!maxDistance || Number(m.roadDistanceKm) <= maxDistance) &&
            (!profitableOnly || Number(m.netRevenue) > 0)
        );
        return [...list].sort(SORTS[sortKey].fn);
    }, [recommendations, sortKey, maxDistance, profitableOnly]);

    if (!recommendations || recommendations.length === 0) {
        return null;
    }

    const bestNet = Math.max(...recommendations.map((m) => Number(m.netRevenue) || 0));

    return (
        <section className="recommendation-list-wrapper" aria-label="Mandi Recommendations List">
            <div className="list-header">
                <h2 className="list-title">Ranked Mandis</h2>
                <span className="list-subtitle">Select a card to show it on the map. Expand a card for the full cost breakdown.</span>
            </div>

            <div className="toolbar" role="group" aria-label="Sort and filter mandis">
                <label className="toolbar-field">
                    <ArrowUpDown size={14} aria-hidden="true" />
                    <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} aria-label="Sort mandis">
                        {Object.entries(SORTS).map(([key, { label }]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                </label>
                <label className="toolbar-field">
                    <Filter size={14} aria-hidden="true" />
                    <select value={maxDistance} onChange={(e) => setMaxDistance(Number(e.target.value))} aria-label="Maximum road distance">
                        {DISTANCE_FILTERS.map((d) => (
                            <option key={d} value={d}>{d ? `Within ${d} km` : "Any distance"}</option>
                        ))}
                    </select>
                </label>
                <label className="toolbar-check">
                    <input type="checkbox" checked={profitableOnly} onChange={(e) => setProfitableOnly(e.target.checked)} />
                    <span>Positive net revenue only</span>
                </label>
                <span className="toolbar-count">{visible.length} of {recommendations.length}</span>
            </div>

            {visible.length === 0 ? (
                <div className="hint-card">
                    <Info size={18} aria-hidden="true" />
                    <span>No mandis match these filters. Widen the distance filter to see more.</span>
                </div>
            ) : (
                <div className="mandi-cards-stack">
                    {visible.map((mandi, i) => (
                        <MandiCard
                            key={mandi.mandiId || `mandi-${mandi.rank}`}
                            index={i}
                            mandi={mandi}
                            bestNetRevenue={bestNet}
                            isSelected={selectedMandi && selectedMandi.mandiId === mandi.mandiId}
                            isRouteLoading={isRouteLoading && selectedMandi && selectedMandi.mandiId === mandi.mandiId}
                            onViewRoute={onViewRoute}
                            onSelect={onSelectMandi}
                            onViewForecast={onViewForecast}
                            onSellWait={onSellWait}
                            onTransport={onTransport}
                            onWarehouses={onWarehouses}
                            transportSelection={transportSelectionFor ? transportSelectionFor(mandi) : null}
                            onClearTransport={onClearTransport}
                        />
                    ))}
                </div>
            )}

            <div className="mandi-location-notice">
                <Info size={16} aria-hidden="true" />
                <span>
                    Mandi coordinates may point to the market yard or town centre. Confirm the gate location and current rates before dispatching produce.
                </span>
            </div>
        </section>
    );
}

export default RecommendationList;
