import { useMemo, useState } from "react";
import { AlertCircle, Truck, Search, Loader2, Route, Clock, Package, ArrowUpDown, BadgeCheck, MapPin, TrendingDown, TrendingUp, Info } from "lucide-react";
import PageHeader from "../components/PageHeader";
import SelectionBar from "../components/SelectionBar";
import LocationSelector from "../components/LocationSelector";
import LocationsMap from "../components/LocationsMap";
import ContactButton from "../components/ContactButton";
import { isDemoContact } from "../utils/contact";
import Skeleton from "../components/Skeleton";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import { useAppState } from "../context/AppState";
import { formatCurrency, formatDistance, formatDuration } from "../utils/formatters";
import fieldImage from "../assets/images/crop-field.jpg";

const VEHICLE_LABELS = {
    PICKUP: "Pickup",
    MINI_TRUCK: "Mini truck",
    TRACTOR_TROLLEY: "Tractor trolley",
    TRUCK: "Truck"
};

const RADIUS_OPTIONS = [10, 25, 50, 100];

const SORTS = {
    cost: { label: "Lowest total cost", fn: (a, b) => Number(a.estimatedCost) - Number(b.estimatedCost) },
    distance: { label: "Nearest to you", fn: (a, b) => a.distanceFromFarmerKm - b.distanceFromFarmerKm },
    trips: { label: "Fewest trips", fn: (a, b) => a.requiredTrips - b.requiredTrips || Number(a.estimatedCost) - Number(b.estimatedCost) },
    capacity: { label: "Largest capacity", fn: (a, b) => Number(b.capacityQuintals) - Number(a.capacityQuintals) }
};

function TransportPage() {
    const s = useAppState();
    const values = s.transportFormValues;
    const [errors, setErrors] = useState({});
    const [sortKey, setSortKey] = useState("cost");
    const [activeId, setActiveId] = useState(null);

    const setField = (field, value) => {
        setErrors((prev) => ({ ...prev, [field]: null }));
        s.setTransportFormValues({ ...values, [field]: value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const next = {};
        if (!s.farmerLocation?.latitude || !s.farmerLocation?.longitude) next.location = "Set your pickup location.";
        if (!values.mandiId || !s.availableMandis.some((m) => String(m.mandiId) === String(values.mandiId))) {
            next.mandiId = "Select a destination mandi.";
        }
        const qty = Number(values.quantity);
        if (!values.quantity || !Number.isFinite(qty) || qty <= 0) next.quantity = "Enter a quantity greater than 0.";
        else if (qty > 100000) next.quantity = "Quantity cannot exceed 100000 quintals.";
        setErrors(next);
        if (Object.keys(next).length) return;
        setActiveId(null);
        s.handleTransportSearch({
            latitude: Number(s.farmerLocation.latitude),
            longitude: Number(s.farmerLocation.longitude),
            mandiId: Number(values.mandiId),
            quantity: qty,
            radius: Number(values.radius)
        });
    };

    const result = s.transportResult;
    const options = useMemo(() => {
        const list = (result?.options || []).filter((o) => !values.vehicleType || o.vehicleType === values.vehicleType);
        return [...list].sort(SORTS[sortKey].fn);
    }, [result, values.vehicleType, sortKey]);

    // Default estimate from Find Mandi for the same mandi and quantity, for a savings comparison
    const defaultEstimate = useMemo(() => {
        if (!result || !s.transportSubmitted) return null;
        const search = s.submittedSearch;
        const samePickup = search &&
            Number(search.latitude) === Number(s.transportSubmitted.latitude) &&
            Number(search.longitude) === Number(s.transportSubmitted.longitude);
        if (!samePickup) return null;
        const rec = s.recommendations.find((m) =>
            String(m.mandiId) === String(result.mandiId) && Number(m.quantity) === Number(s.transportSubmitted.quantity));
        return rec ? Number(rec.transportationCost) : null;
    }, [result, s.recommendations, s.transportSubmitted, s.submittedSearch]);

    const lowest = (result?.options || []).find((o) => o.lowestCost);
    const destination = result && { latitude: result.mandiLatitude, longitude: result.mandiLongitude, label: `${result.marketName} Mandi` };
    const sel = s.transportSelection;
    const sub = s.transportSubmitted;
    const selectedId = sel && result && sub &&
        String(sel.mandiId) === String(result.mandiId) &&
        Number(sel.quantity) === Number(sub.quantity) &&
        Number(sel.latitude) === Number(sub.latitude) &&
        Number(sel.longitude) === Number(sub.longitude)
        ? sel.providerId : null;

    return (
        <>
            <PageHeader
                route="transport"
                title="Transportation"
                description="Find nearby transport providers and compare estimated round-trip costs to your chosen mandi. No booking, just estimates and contacts."
                image={fieldImage}
            >
                <SelectionBar />
            </PageHeader>

            <div className="page-body">
                <div className="section-container">
                    <div className="panel">
                        <LocationSelector location={s.farmerLocation} onLocationChange={s.handleLocationChange} validationError={errors.location} />
                        <div className="section-divider" />
                        <div className="form-grid-row">
                            <div className="form-group">
                                <label className="form-label" htmlFor="transport-mandi">Destination mandi <span className="required-star">*</span></label>
                                <select
                                    id="transport-mandi"
                                    className={`form-select ${errors.mandiId ? "input-error" : ""}`}
                                    value={values.mandiId}
                                    onChange={(e) => setField("mandiId", e.target.value)}
                                    disabled={s.availableMandis.length === 0}
                                >
                                    <option value="">{s.availableMandis.length ? "-- Select a mandi --" : "-- Discover mandis first --"}</option>
                                    {s.availableMandis.map((m) => (
                                        <option key={m.mandiId} value={m.mandiId}>{m.marketName} ({m.district}, {m.state})</option>
                                    ))}
                                </select>
                                {errors.mandiId && <span className="field-error-msg" role="alert">{errors.mandiId}</span>}
                                <button type="button" className="btn btn-sm btn-outline mt-2" onClick={s.handleLoadNearbyMandis} disabled={s.nearbyLoading}>
                                    {s.nearbyLoading ? <Loader2 size={14} className="spin" /> : <MapPin size={14} />}
                                    {s.availableMandis.length === 0 ? " Discover nearby mandis" : " Discover mandis near this pickup"}
                                </button>
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="transport-qty">Crop quantity (quintals) <span className="required-star">*</span></label>
                                <input
                                    id="transport-qty"
                                    type="number"
                                    min="0"
                                    step="any"
                                    className={`form-input ${errors.quantity ? "input-error" : ""}`}
                                    value={values.quantity}
                                    onChange={(e) => setField("quantity", e.target.value)}
                                    placeholder="e.g. 40"
                                />
                                {errors.quantity && <span className="field-error-msg" role="alert">{errors.quantity}</span>}
                            </div>
                            <div className="form-group">
                                <span className="form-label">Provider search radius</span>
                                <div className="chip-row" role="group" aria-label="Provider search radius">
                                    {RADIUS_OPTIONS.map((r) => (
                                        <button key={r} type="button" className={`chip ${Number(values.radius) === r ? "is-active" : ""}`} onClick={() => setField("radius", r)}>
                                            {r} km
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="transport-vehicle">Vehicle type</label>
                                <select id="transport-vehicle" className="form-select" value={values.vehicleType} onChange={(e) => setField("vehicleType", e.target.value)}>
                                    <option value="">All vehicles</option>
                                    {Object.entries(VEHICLE_LABELS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                                </select>
                                <span className="field-helper">Filters results instantly.</span>
                            </div>
                        </div>
                        <div className="submit-btn-row">
                            <button type="button" onClick={handleSubmit} className="btn btn-primary btn-submit-search" disabled={s.transportLoading}>
                                {s.transportLoading ? <><Loader2 size={18} className="spin" /> Finding providers...</> : <><Search size={18} /> Find Transport Options</>}
                            </button>
                        </div>
                    </div>

                    <div className="results-area">
                        {s.transportLoading && <Skeleton count={3} label="Calculating road distance and trip costs" />}

                        {s.transportError && !s.transportLoading && (
                            <ErrorMessage
                                title="Transport Options Unavailable"
                                message={s.transportError}
                                onRetry={() => s.transportSubmitted && s.handleTransportSearch(s.transportSubmitted)}
                                retryLabel="Retry"
                            />
                        )}

                        {s.isTransportStale && !s.transportLoading && (
                            <div className="inline-alert warning mb-4" role="status">
                                <AlertCircle size={16} aria-hidden="true" />
                                <span>Pickup location, mandi, quantity or radius changed. Search again to update estimates.</span>
                            </div>
                        )}

                        {!result && !s.transportLoading && !s.transportError && (
                            <div className="hint-card">
                                <Truck size={18} aria-hidden="true" />
                                <span>Choose a pickup location, destination mandi and quantity. Use <strong>Transport</strong> on a mandi card to fill these in.</span>
                            </div>
                        )}

                        {result && !s.transportLoading && (
                            <div className={s.isTransportStale ? "is-stale" : ""}>
                                <div className="stat-strip">
                                    <div><Route size={16} /><span>Road distance to {result.marketName}</span><strong>{formatDistance(result.roadDistanceKm)}</strong></div>
                                    <div><Clock size={16} /><span>Travel time (one way)</span><strong>{formatDuration(result.travelDurationMinutes)}</strong></div>
                                    <div><Package size={16} /><span>Quantity</span><strong>{Number(result.quantity)} qtl</strong></div>
                                    <div><BadgeCheck size={16} /><span>Lowest estimate</span><strong>{lowest ? formatCurrency(lowest.estimatedCost) : "—"}</strong></div>
                                </div>

                                <div className="assumption-note">
                                    <Info size={16} aria-hidden="true" />
                                    <span>{result.pricingAssumption}</span>
                                </div>

                                {result.options.length === 0 ? (
                                    <EmptyState
                                        title="No active transport providers found in this radius."
                                        description="Try a wider search radius. Only providers registered in the Smart Mandi database are shown."
                                    />
                                ) : (
                                    <div className="results-two-column-layout">
                                        <div>
                                            <div className="toolbar">
                                                <label className="toolbar-field">
                                                    <ArrowUpDown size={14} aria-hidden="true" />
                                                    <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} aria-label="Sort transport options">
                                                        {Object.entries(SORTS).map(([k, { label }]) => <option key={k} value={k}>{label}</option>)}
                                                    </select>
                                                </label>
                                                <span className="toolbar-count">{options.length} of {result.options.length}</span>
                                            </div>
                                            {options.length === 0 && (
                                                <div className="hint-card"><Info size={18} /><span>No providers with this vehicle type. Choose <strong>All vehicles</strong>.</span></div>
                                            )}
                                            <div className="option-grid">
                                                {options.map((o, i) => {
                                                    const diff = defaultEstimate !== null ? Number(o.estimatedCost) - defaultEstimate : null;
                                                    const isSelected = selectedId === o.providerId;
                                                    return (
                                                        <article
                                                            key={o.providerId}
                                                            className={`option-card result-card ${o.lowestCost ? "is-best" : ""} ${activeId === o.providerId ? "is-active" : ""}`}
                                                            style={{ "--i": i }}
                                                            onClick={() => setActiveId(o.providerId)}
                                                        >
                                                            <div className="option-card-head">
                                                                <div>
                                                                    <h3>{o.providerName}</h3>
                                                                    <div className="badge-row">
                                                                        <span className="badge badge-neutral"><Truck size={12} /> {VEHICLE_LABELS[o.vehicleType] || o.vehicleType}</span>
                                                                        {o.lowestCost && <span className="badge badge-green">Lowest cost</span>}
                                                                        {isDemoContact(o.phoneNumber) && <span className="badge badge-amber">Demo data</span>}
                                                                    </div>
                                                                </div>
                                                                <div className="option-price">
                                                                    <strong>{formatCurrency(o.estimatedCost)}</strong>
                                                                    <span>{formatCurrency(o.costPerQuintal)}/qtl</span>
                                                                </div>
                                                            </div>
                                                            <dl className="option-facts">
                                                                <div><dt>Capacity</dt><dd>{Number(o.capacityQuintals)} qtl</dd></div>
                                                                <div><dt>Rate</dt><dd>{formatCurrency(o.costPerKm)}/km</dd></div>
                                                                <div><dt>Trips needed</dt><dd>{o.requiredTrips}</dd></div>
                                                                <div><dt>From you</dt><dd>{formatDistance(o.distanceFromFarmerKm)}</dd></div>
                                                            </dl>
                                                            <p className="option-formula">
                                                                {Number(result.roadDistanceKm)} km × 2 × {formatCurrency(o.costPerKm)} × {o.requiredTrips} trip{o.requiredTrips > 1 ? "s" : ""}
                                                            </p>
                                                            {diff !== null && diff !== 0 && (
                                                                <p className={`savings ${diff < 0 ? "is-saving" : "is-extra"}`}>
                                                                    {diff < 0 ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
                                                                    {formatCurrency(Math.abs(diff))} {diff < 0 ? "less" : "more"} than the default estimate in Find Mandi
                                                                </p>
                                                            )}
                                                            <div className="option-actions">
                                                                <ContactButton phone={o.phoneNumber} name={o.providerName} />
                                                                <button
                                                                    type="button"
                                                                    className={`btn btn-sm ${isSelected ? "btn-primary" : "btn-outline"}`}
                                                                    disabled={s.isTransportStale}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        if (isSelected) s.clearTransportSelection();
                                                                        else s.applyTransportEstimate(o);
                                                                    }}
                                                                >
                                                                    {isSelected ? "Selected for net revenue" : "Use this estimate"}
                                                                </button>
                                                            </div>
                                                        </article>
                                                    );
                                                })}
                                            </div>
                                            {selectedId && (
                                                <div className="inline-alert success mt-4">
                                                    <BadgeCheck size={16} />
                                                    <span>This estimate replaces the default transport cost on the {result.marketName} card in <a className="inline-link" href="#/find-mandi">Find Mandi</a>.</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="results-map-column">
                                            <div className="sticky-map-wrapper">
                                                <LocationsMap
                                                    title="Providers near you"
                                                    farmerLocation={{ latitude: s.transportSubmitted.latitude, longitude: s.transportSubmitted.longitude }}
                                                    destination={destination}
                                                    radiusKm={result.searchRadiusKm}
                                                    activeId={activeId}
                                                    onSelect={setActiveId}
                                                    items={options.map((o) => ({ id: o.providerId, latitude: o.latitude, longitude: o.longitude, best: o.lowestCost, data: o }))}
                                                    renderPopup={(item) => (
                                                        <div className="map-popup-card">
                                                            <strong>{item.data.providerName}</strong>
                                                            <div>{VEHICLE_LABELS[item.data.vehicleType]} · {Number(item.data.capacityQuintals)} qtl</div>
                                                            <div>Estimate: <strong>{formatCurrency(item.data.estimatedCost)}</strong></div>
                                                        </div>
                                                    )}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

export default TransportPage;
