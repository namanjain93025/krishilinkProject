import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Warehouse, Search, Loader2, Snowflake, Boxes, ArrowUpDown, Info, CalendarDays, CheckCircle2, ShieldAlert, Scale } from "lucide-react";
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
import { getCommodities } from "../api/commodityApi";
import { formatCurrency, formatDistance, formatDate } from "../utils/formatters";
import warehouseImage from "../assets/images/warehouse.jpg";

const TYPE_LABELS = { GENERAL: "General warehouse", COLD_STORAGE: "Cold storage" };
const RADIUS_OPTIONS = [10, 25, 50, 100];
const DURATION_PRESETS = [1, 3, 7, 15, 30];

const SORTS = {
    cost: { label: "Lowest total cost", fn: (a, b) => Number(a.totalStorageCost) - Number(b.totalStorageCost) },
    distance: { label: "Nearest to you", fn: (a, b) => a.distanceKm - b.distanceKm },
    capacity: { label: "Confirmed capacity first", fn: (a, b) => (a.capacityStatus === "AVAILABLE" ? 0 : 1) - (b.capacityStatus === "AVAILABLE" ? 0 : 1) || Number(a.totalStorageCost) - Number(b.totalStorageCost) }
};

function WarehousingPage() {
    const s = useAppState();
    const values = s.warehouseFormValues;
    const [commodities, setCommodities] = useState([]);
    const [commodityError, setCommodityError] = useState("");
    const [errors, setErrors] = useState({});
    const [sortKey, setSortKey] = useState("cost");
    const [activeId, setActiveId] = useState(null);
    const durationTimerRef = useRef(null);

    useEffect(() => {
        let mounted = true;
        getCommodities()
            .then((data) => mounted && setCommodities(Array.isArray(data) ? data : []))
            .catch(() => mounted && setCommodityError("Unable to load commodities from the backend."));
        return () => {
            mounted = false;
        };
    }, []);

    useEffect(() => () => clearTimeout(durationTimerRef.current), []);

    const buildParams = (overrides = {}) => {
        const merged = { ...values, ...overrides };
        return {
            latitude: Number(s.farmerLocation.latitude),
            longitude: Number(s.farmerLocation.longitude),
            commodity: merged.commodity,
            quantity: Number(merged.quantity),
            days: Number(merged.days),
            radius: Number(merged.radius)
        };
    };

    const setField = (field, value) => {
        setErrors((prev) => ({ ...prev, [field]: null }));
        s.setWarehouseFormValues({ ...values, [field]: value });
    };

    // Duration changes refresh costs from the backend automatically once results exist
    const setDuration = (days) => {
        const clamped = Math.min(90, Math.max(1, Number(days) || 1));
        setField("days", clamped);
        const sub = s.warehouseSubmitted;
        const canRefresh = s.warehouseResult && sub && s.farmerLocation &&
            sub.commodity === values.commodity && Number(sub.quantity) === Number(values.quantity) &&
            Number(sub.radius) === Number(values.radius) &&
            Number(sub.latitude) === Number(s.farmerLocation.latitude) &&
            Number(sub.longitude) === Number(s.farmerLocation.longitude);
        if (canRefresh) {
            clearTimeout(durationTimerRef.current);
            durationTimerRef.current = setTimeout(() => {
                s.handleWarehouseSearch(buildParams({ days: clamped }), { silent: true });
            }, 400);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const next = {};
        if (!s.farmerLocation?.latitude || !s.farmerLocation?.longitude) next.location = "Set your location.";
        if (!values.commodity) next.commodity = "Select a commodity.";
        const qty = Number(values.quantity);
        if (!values.quantity || !Number.isFinite(qty) || qty <= 0) next.quantity = "Enter a quantity greater than 0.";
        else if (qty > 100000) next.quantity = "Quantity cannot exceed 100000 quintals.";
        setErrors(next);
        if (Object.keys(next).length) return;
        setActiveId(null);
        s.handleWarehouseSearch(buildParams());
    };

    const result = s.warehouseResult;
    const list = useMemo(() => {
        const filtered = (result?.warehouses || []).filter((w) => !values.warehouseType || w.warehouseType === values.warehouseType);
        return [...filtered].sort(SORTS[sortKey].fn);
    }, [result, values.warehouseType, sortKey]);
    const lowest = (result?.warehouses || []).find((w) => w.lowestCost);

    return (
        <>
            <PageHeader
                route="warehousing"
                title="Warehousing"
                description="Find nearby warehouses and cold storage that accept your crop, compare daily and total storage costs, and use them in Sell or Wait."
                image={warehouseImage}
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
                                <label className="form-label" htmlFor="wh-commodity">Commodity <span className="required-star">*</span></label>
                                <select
                                    id="wh-commodity"
                                    className={`form-select ${errors.commodity ? "input-error" : ""}`}
                                    value={values.commodity}
                                    onChange={(e) => setField("commodity", e.target.value)}
                                >
                                    <option value="">-- Select commodity --</option>
                                    {values.commodity && !commodities.includes(values.commodity) && <option value={values.commodity}>{values.commodity}</option>}
                                    {commodities.map((c) => <option key={c} value={c}>{c}</option>)}
                                </select>
                                {(errors.commodity || commodityError) && <span className="field-error-msg" role="alert">{errors.commodity || commodityError}</span>}
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="wh-qty">Quantity (quintals) <span className="required-star">*</span></label>
                                <input
                                    id="wh-qty"
                                    type="number"
                                    min="0"
                                    step="any"
                                    className={`form-input ${errors.quantity ? "input-error" : ""}`}
                                    value={values.quantity}
                                    onChange={(e) => setField("quantity", e.target.value)}
                                    placeholder="e.g. 20"
                                />
                                {errors.quantity && <span className="field-error-msg" role="alert">{errors.quantity}</span>}
                            </div>
                            <div className="form-group">
                                <span className="form-label">Search radius</span>
                                <div className="chip-row" role="group" aria-label="Warehouse search radius">
                                    {RADIUS_OPTIONS.map((r) => (
                                        <button key={r} type="button" className={`chip ${Number(values.radius) === r ? "is-active" : ""}`} onClick={() => setField("radius", r)}>
                                            {r} km
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="wh-type">Warehouse type</label>
                                <select id="wh-type" className="form-select" value={values.warehouseType} onChange={(e) => setField("warehouseType", e.target.value)}>
                                    <option value="">All types</option>
                                    {Object.entries(TYPE_LABELS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                                </select>
                                <span className="field-helper">Filters results instantly.</span>
                            </div>
                        </div>
                        <div className="form-group duration-control">
                            <label className="form-label" htmlFor="wh-days"><CalendarDays size={15} /> Storage duration: <strong>{values.days} day{Number(values.days) > 1 ? "s" : ""}</strong></label>
                            <input id="wh-days" type="range" min="1" max="90" value={values.days} onChange={(e) => setDuration(e.target.value)} className="range-slider" />
                            <div className="chip-row">
                                {DURATION_PRESETS.map((d) => (
                                    <button key={d} type="button" className={`chip ${Number(values.days) === d ? "is-active" : ""}`} onClick={() => setDuration(d)}>
                                        {d} day{d > 1 ? "s" : ""}
                                    </button>
                                ))}
                            </div>
                            <span className="field-helper">Once results are shown, changing the duration updates the costs automatically.</span>
                        </div>
                        <div className="submit-btn-row">
                            <button type="button" onClick={handleSubmit} className="btn btn-primary btn-submit-search" disabled={s.warehouseLoading}>
                                {s.warehouseLoading ? <><Loader2 size={18} className="spin" /> Searching...</> : <><Search size={18} /> Find Warehouses</>}
                            </button>
                        </div>
                    </div>

                    <div className="results-area">
                        {s.warehouseLoading && !result && <Skeleton count={3} label="Finding compatible warehouses" />}

                        {s.warehouseError && !s.warehouseLoading && (
                            <ErrorMessage
                                title="Warehouses Unavailable"
                                message={s.warehouseError}
                                onRetry={() => s.warehouseSubmitted && s.handleWarehouseSearch(s.warehouseSubmitted)}
                                retryLabel="Retry"
                            />
                        )}

                        {s.isWarehouseStale && !s.warehouseLoading && (
                            <div className="inline-alert warning mb-4" role="status">
                                <AlertCircle size={16} aria-hidden="true" />
                                <span>Location, commodity, quantity or radius changed. Search again to update costs.</span>
                            </div>
                        )}

                        {!result && !s.warehouseLoading && !s.warehouseError && (
                            <div className="hint-card">
                                <Warehouse size={18} aria-hidden="true" />
                                <span>Choose a commodity and quantity to find storage near you.</span>
                            </div>
                        )}

                        {result && (
                            <div className={s.isWarehouseStale ? "is-stale" : ""}>
                                <div className="stat-strip">
                                    <div><Boxes size={16} /><span>Crop</span><strong>{result.commodity} · {Number(result.quantity)} qtl</strong></div>
                                    <div><CalendarDays size={16} /><span>Duration</span><strong>{result.storageDays} day{result.storageDays > 1 ? "s" : ""}</strong></div>
                                    <div><Warehouse size={16} /><span>Compatible warehouses</span><strong>{result.warehouses.length}</strong></div>
                                    <div><CheckCircle2 size={16} /><span>Lowest total cost</span><strong>{lowest ? formatCurrency(lowest.totalStorageCost) : "—"}</strong></div>
                                </div>
                                {s.warehouseLoading && <div className="refresh-indicator"><Loader2 size={14} className="spin" /> Updating costs...</div>}

                                <div className="assumption-note">
                                    <Info size={16} aria-hidden="true" />
                                    <span>
                                        {result.capacityNote}
                                        {result.excludedForInsufficientCapacity > 0 && ` ${result.excludedForInsufficientCapacity} warehouse(s) were hidden because their reported capacity is below ${Number(result.quantity)} qtl.`}
                                    </span>
                                </div>

                                {result.warehouses.length === 0 ? (
                                    <EmptyState
                                        title="No compatible warehouses found in this radius."
                                        description="Try a wider radius or a smaller quantity. Only warehouses registered in the Smart Mandi database that accept this commodity are shown."
                                    />
                                ) : (
                                    <div className="results-two-column-layout">
                                        <div>
                                            <div className="toolbar">
                                                <label className="toolbar-field">
                                                    <ArrowUpDown size={14} aria-hidden="true" />
                                                    <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} aria-label="Sort warehouses">
                                                        {Object.entries(SORTS).map(([k, { label }]) => <option key={k} value={k}>{label}</option>)}
                                                    </select>
                                                </label>
                                                <span className="toolbar-count">{list.length} of {result.warehouses.length}</span>
                                            </div>
                                            {list.length === 0 && (
                                                <div className="hint-card"><Info size={18} /><span>No warehouses of this type. Choose <strong>All types</strong>.</span></div>
                                            )}
                                            <div className="option-grid">
                                                {list.map((w, i) => {
                                                    const confirmed = w.capacityStatus === "AVAILABLE";
                                                    return (
                                                        <article
                                                            key={w.warehouseId}
                                                            className={`option-card result-card ${w.lowestCost ? "is-best" : ""} ${activeId === w.warehouseId ? "is-active" : ""}`}
                                                            style={{ "--i": i }}
                                                            onClick={() => setActiveId(w.warehouseId)}
                                                        >
                                                            <div className="option-card-head">
                                                                <div>
                                                                    <h3>{w.warehouseName}</h3>
                                                                    <div className="badge-row">
                                                                        <span className={`badge ${w.warehouseType === "COLD_STORAGE" ? "badge-blue" : "badge-neutral"}`}>
                                                                            {w.warehouseType === "COLD_STORAGE" ? <Snowflake size={12} /> : <Warehouse size={12} />} {TYPE_LABELS[w.warehouseType] || w.warehouseType}
                                                                        </span>
                                                                        {w.lowestCost && <span className="badge badge-green">Lowest cost</span>}
                                                                        {isDemoContact(w.phoneNumber) && <span className="badge badge-amber">Demo data</span>}
                                                                    </div>
                                                                </div>
                                                                <div className="option-price">
                                                                    <strong>{formatCurrency(w.totalStorageCost)}</strong>
                                                                    <span>for {result.storageDays} day{result.storageDays > 1 ? "s" : ""}</span>
                                                                </div>
                                                            </div>
                                                            <dl className="option-facts">
                                                                <div><dt>Daily cost</dt><dd>{formatCurrency(w.dailyStorageCost)}</dd></div>
                                                                <div><dt>Rate</dt><dd>{formatCurrency(w.storageRate)}/qtl/day</dd></div>
                                                                <div><dt>Distance</dt><dd>{formatDistance(w.distanceKm)}</dd></div>
                                                                <div>
                                                                    <dt>Capacity</dt>
                                                                    <dd>{w.availableCapacityQuintals !== null ? `${Number(w.availableCapacityQuintals)} qtl` : "Unknown"}</dd>
                                                                </div>
                                                            </dl>
                                                            <p className={`capacity-status ${confirmed ? "is-ok" : "is-warn"}`}>
                                                                {confirmed ? <CheckCircle2 size={14} /> : <ShieldAlert size={14} />}
                                                                {confirmed
                                                                    ? `Reported space available (updated ${formatDate(w.capacityUpdatedOn)}). Not a reservation.`
                                                                    : w.capacityUpdatedOn
                                                                        ? `Capacity last reported ${formatDate(w.capacityUpdatedOn)}. Confirm availability.`
                                                                        : "Capacity not reported. Confirm availability."}
                                                            </p>
                                                            {w.supportedCommodities?.length > 0 && (
                                                                <p className="option-formula">Accepts: {w.supportedCommodities.slice(0, 6).join(", ")}{w.supportedCommodities.length > 6 ? ` +${w.supportedCommodities.length - 6} more` : ""}</p>
                                                            )}
                                                            <div className="option-actions">
                                                                <ContactButton phone={w.phoneNumber} name={w.warehouseName} />
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm btn-primary"
                                                                    disabled={s.isWarehouseStale || s.warehouseLoading}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        s.applyStorageCostToSellWait(w);
                                                                    }}
                                                                >
                                                                    <Scale size={14} /> Use Storage Cost in Sell-or-Wait
                                                                </button>
                                                            </div>
                                                        </article>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                        <div className="results-map-column">
                                            <div className="sticky-map-wrapper">
                                                <LocationsMap
                                                    title="Warehouses near you"
                                                    farmerLocation={{ latitude: s.warehouseSubmitted.latitude, longitude: s.warehouseSubmitted.longitude }}
                                                    radiusKm={result.searchRadiusKm}
                                                    activeId={activeId}
                                                    onSelect={setActiveId}
                                                    items={list.map((w) => ({ id: w.warehouseId, latitude: w.latitude, longitude: w.longitude, best: w.lowestCost, data: w }))}
                                                    renderPopup={(item) => (
                                                        <div className="map-popup-card">
                                                            <strong>{item.data.warehouseName}</strong>
                                                            <div>{TYPE_LABELS[item.data.warehouseType]}</div>
                                                            <div>{formatCurrency(item.data.dailyStorageCost)}/day · {formatCurrency(item.data.totalStorageCost)} total</div>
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

export default WarehousingPage;
