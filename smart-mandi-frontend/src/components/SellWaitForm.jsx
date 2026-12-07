import { useState, useEffect, useRef } from "react";
import { Scale, Store, Sprout, Layers, Warehouse, CalendarDays, MapPin, Loader2 } from "lucide-react";
import { getCommodities, getVarieties } from "../api/commodityApi";
import { validateSellWaitForm } from "../utils/validators";

const DURATION_OPTIONS = [1, 2, 3, 4, 5, 6, 7];

function SellWaitForm({
    availableMandis,
    farmerLocation,
    onLoadNearbyMandis,
    nearbyLoading,
    values,
    onChangeValues,
    onSubmit,
    isLoading
}) {
    const [commodities, setCommodities] = useState([]);
    const [varieties, setVarieties] = useState([]);

    const [commoditiesLoading, setCommoditiesLoading] = useState(false);
    const [varietiesLoading, setVarietiesLoading] = useState(false);

    const [commodityFetchError, setCommodityFetchError] = useState("");
    const [varietyFetchError, setVarietyFetchError] = useState("");
    const [formErrors, setFormErrors] = useState({});

    const varietyRequestIdRef = useRef(0);

    // Load commodities on mount
    useEffect(() => {
        let isMounted = true;
        const loadCommodities = async () => {
            setCommoditiesLoading(true);
            setCommodityFetchError("");
            try {
                const data = await getCommodities();
                if (isMounted) {
                    setCommodities(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                if (isMounted) {
                    setCommodityFetchError(
                        err.response?.data?.message || "Unable to load commodities from backend server."
                    );
                }
            } finally {
                if (isMounted) {
                    setCommoditiesLoading(false);
                }
            }
        };

        loadCommodities();
        return () => {
            isMounted = false;
        };
    }, []);

    // Load varieties when commodity changes
    useEffect(() => {
        const commodity = values.commodity;
        if (!commodity) {
            return;
        }

        let cancelled = false;
        const currentReqId = ++varietyRequestIdRef.current;

        const fetchVarietiesForCommodity = async () => {
            setVarietiesLoading(true);
            setVarietyFetchError("");
            try {
                const data = await getVarieties(commodity);
                if (!cancelled && currentReqId === varietyRequestIdRef.current) {
                    setVarieties(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                if (!cancelled && currentReqId === varietyRequestIdRef.current) {
                    setVarieties([]);
                    setVarietyFetchError(
                        err.response?.data?.message || `Failed to load varieties for ${commodity}.`
                    );
                }
            } finally {
                if (!cancelled && currentReqId === varietyRequestIdRef.current) {
                    setVarietiesLoading(false);
                }
            }
        };

        fetchVarietiesForCommodity();
        return () => {
            cancelled = true;
        };
    }, [values.commodity]);

    const displayedVarieties = values.commodity ? varieties : [];
    const isVarietiesLoading = Boolean(values.commodity) && varietiesLoading;

    const handleFieldChange = (field, val) => {
        setFormErrors((prev) => ({ ...prev, [field]: null }));
        if (field === "commodity") {
            setFormErrors((prev) => ({ ...prev, commodity: null, variety: null }));
            onChangeValues({ ...values, commodity: val, variety: "" });
        } else {
            onChangeValues({ ...values, [field]: val });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const validation = validateSellWaitForm(values);
        if (!validation.isValid) {
            setFormErrors(validation.errors);
            return;
        }
        setFormErrors({});
        onSubmit({
            mandiId: Number(values.mandiId),
            commodity: values.commodity,
            variety: values.variety,
            quantity: Number(values.quantity),
            dailyStorageCost: Number(values.dailyStorageCost),
            days: Number(values.days)
        });
    };

    return (
        <form onSubmit={handleSubmit} className="crop-form-container" noValidate>
            {availableMandis.length === 0 && (
                <div className="inline-alert info mb-4" role="status">
                    <div className="alert-flex-row">
                        <span>
                            No mandis are loaded yet. Search for nearby mandis first in{" "}
                            <a href="#find-mandis" className="inline-link">Find Best Mandi</a>{" "}
                            or discover nearby mandis using your selected location.
                        </span>
                        {farmerLocation && (
                            <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={onLoadNearbyMandis}
                                disabled={nearbyLoading}
                            >
                                {nearbyLoading ? (
                                    <>
                                        <Loader2 size={14} className="spin" aria-hidden="true" />
                                        <span>Loading Mandis...</span>
                                    </>
                                ) : (
                                    <>
                                        <MapPin size={14} aria-hidden="true" />
                                        <span>Discover Nearby Mandis</span>
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            )}

            <div className="form-grid-row">
                {/* Mandi Selector */}
                <div className="form-group">
                    <label htmlFor="sellwait-mandi-select" className="form-label">
                        <Store size={15} className="label-icon" aria-hidden="true" />
                        Select Mandi <span className="required-star">*</span>
                    </label>
                    <select
                        id="sellwait-mandi-select"
                        value={values.mandiId || ""}
                        onChange={(e) => handleFieldChange("mandiId", e.target.value)}
                        disabled={isLoading || availableMandis.length === 0}
                        className={`form-select ${formErrors.mandiId ? "input-error" : ""}`}
                        aria-describedby={formErrors.mandiId ? "sellwait-mandi-error" : undefined}
                    >
                        <option value="">
                            {availableMandis.length === 0
                                ? "-- Discover nearby mandis first --"
                                : "-- Select a Mandi --"}
                        </option>
                        {availableMandis.map((m) => (
                            <option key={m.mandiId} value={m.mandiId}>
                                {m.marketName} Mandi ({m.district}, {m.state})
                            </option>
                        ))}
                    </select>
                    {formErrors.mandiId && (
                        <span id="sellwait-mandi-error" className="field-error-msg" role="alert">
                            {formErrors.mandiId}
                        </span>
                    )}
                </div>

                {/* Commodity Dropdown */}
                <div className="form-group">
                    <label htmlFor="sellwait-commodity-select" className="form-label">
                        <Sprout size={15} className="label-icon" aria-hidden="true" />
                        Commodity <span className="required-star">*</span>
                    </label>
                    <div className="select-wrapper">
                        <select
                            id="sellwait-commodity-select"
                            value={values.commodity || ""}
                            onChange={(e) => handleFieldChange("commodity", e.target.value)}
                            disabled={commoditiesLoading || isLoading}
                            className={`form-select ${formErrors.commodity ? "input-error" : ""}`}
                            aria-describedby={formErrors.commodity ? "sellwait-commodity-error" : undefined}
                        >
                            <option value="">
                                {commoditiesLoading ? "Loading commodities..." : "-- Select Commodity --"}
                            </option>
                            {commodities.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                        {commoditiesLoading && <Loader2 size={16} className="select-spinner spin" />}
                    </div>
                    {commodityFetchError && (
                        <span className="field-error-msg" role="alert">{commodityFetchError}</span>
                    )}
                    {formErrors.commodity && (
                        <span id="sellwait-commodity-error" className="field-error-msg" role="alert">
                            {formErrors.commodity}
                        </span>
                    )}
                </div>

                {/* Variety Dropdown */}
                <div className="form-group">
                    <label htmlFor="sellwait-variety-select" className="form-label">
                        <Layers size={15} className="label-icon" aria-hidden="true" />
                        Variety <span className="required-star">*</span>
                    </label>
                    <div className="select-wrapper">
                        <select
                            id="sellwait-variety-select"
                            value={values.variety || ""}
                            onChange={(e) => handleFieldChange("variety", e.target.value)}
                            disabled={!values.commodity || isVarietiesLoading || isLoading}
                            className={`form-select ${formErrors.variety ? "input-error" : ""}`}
                            aria-describedby={formErrors.variety ? "sellwait-variety-error" : undefined}
                        >
                            <option value="">
                                {!values.commodity
                                    ? "-- Select Commodity First --"
                                    : isVarietiesLoading
                                    ? "Loading varieties..."
                                    : displayedVarieties.length === 0
                                    ? "-- No Varieties Available --"
                                    : "-- Select Variety --"}
                            </option>
                            {displayedVarieties.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                        {isVarietiesLoading && <Loader2 size={16} className="select-spinner spin" />}
                    </div>
                    {varietyFetchError && (
                        <span className="field-error-msg" role="alert">{varietyFetchError}</span>
                    )}
                    {formErrors.variety && (
                        <span id="sellwait-variety-error" className="field-error-msg" role="alert">
                            {formErrors.variety}
                        </span>
                    )}
                </div>
            </div>

            <div className="form-grid-row">
                {/* Quantity */}
                <div className="form-group">
                    <label htmlFor="sellwait-quantity-input" className="form-label">
                        <Scale size={15} className="label-icon" aria-hidden="true" />
                        Crop Quantity (Quintals) <span className="required-star">*</span>
                    </label>
                    <input
                        id="sellwait-quantity-input"
                        type="number"
                        step="any"
                        min="0.01"
                        placeholder="e.g. 20"
                        value={values.quantity}
                        onChange={(e) => handleFieldChange("quantity", e.target.value)}
                        disabled={isLoading}
                        className={`form-input ${formErrors.quantity ? "input-error" : ""}`}
                        aria-describedby={formErrors.quantity ? "sellwait-quantity-error" : undefined}
                    />
                    <span className="field-helper">Total quantity you plan to sell (1 Quintal = 100 kg).</span>
                    {formErrors.quantity && (
                        <span id="sellwait-quantity-error" className="field-error-msg" role="alert">
                            {formErrors.quantity}
                        </span>
                    )}
                </div>

                {/* Daily Storage Cost */}
                <div className="form-group">
                    <label htmlFor="sellwait-storage-input" className="form-label">
                        <Warehouse size={15} className="label-icon" aria-hidden="true" />
                        Daily Storage Cost (₹/Day for Entire Crop) <span className="required-star">*</span>
                    </label>
                    <input
                        id="sellwait-storage-input"
                        type="number"
                        step="any"
                        min="0"
                        placeholder="e.g. 100 (or 0 if none)"
                        value={values.dailyStorageCost}
                        onChange={(e) => handleFieldChange("dailyStorageCost", e.target.value)}
                        disabled={isLoading}
                        className={`form-input ${formErrors.dailyStorageCost ? "input-error" : ""}`}
                        aria-describedby={formErrors.dailyStorageCost ? "sellwait-storage-error" : undefined}
                    />
                    <span className="field-helper">
                        Total daily cost for storing your entire crop (not per quintal). If storing your entire crop costs ₹100 per day, enter 100.
                    </span>
                    {formErrors.dailyStorageCost && (
                        <span id="sellwait-storage-error" className="field-error-msg" role="alert">
                            {formErrors.dailyStorageCost}
                        </span>
                    )}
                </div>

                {/* Max Waiting Duration */}
                <div className="form-group">
                    <label htmlFor="sellwait-days-select" className="form-label">
                        <CalendarDays size={15} className="label-icon" aria-hidden="true" />
                        Maximum Waiting Duration <span className="required-star">*</span>
                    </label>
                    <select
                        id="sellwait-days-select"
                        value={values.days || 7}
                        onChange={(e) => handleFieldChange("days", Number(e.target.value))}
                        disabled={isLoading}
                        className={`form-select ${formErrors.days ? "input-error" : ""}`}
                        aria-describedby={formErrors.days ? "sellwait-days-error" : undefined}
                    >
                        {DURATION_OPTIONS.map((d) => (
                            <option key={d} value={d}>
                                Up to {d} {d === 1 ? "Day" : "Days"}
                            </option>
                        ))}
                    </select>
                    <span className="field-helper">
                        Grade is excluded; evaluation uses aggregated daily mandi prices.
                    </span>
                    {formErrors.days && (
                        <span id="sellwait-days-error" className="field-error-msg" role="alert">
                            {formErrors.days}
                        </span>
                    )}
                </div>
            </div>

            <div className="submit-btn-row">
                <button
                    type="submit"
                    disabled={isLoading || availableMandis.length === 0}
                    className="btn btn-primary btn-submit-search"
                >
                    {isLoading ? (
                        <>
                            <Loader2 size={18} className="spin" aria-hidden="true" />
                            <span>Evaluating Selling Decision...</span>
                        </>
                    ) : (
                        <>
                            <Scale size={18} aria-hidden="true" />
                            <span>Get Selling Recommendation</span>
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}

export default SellWaitForm;
