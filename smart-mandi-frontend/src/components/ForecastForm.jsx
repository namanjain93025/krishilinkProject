import { useState, useEffect, useRef } from "react";
import { TrendingUp, Sprout, Layers, CalendarDays, Store, MapPin, Loader2 } from "lucide-react";
import { getCommodities, getVarieties } from "../api/commodityApi";
import { validateForecastForm } from "../utils/validators";

const DURATION_OPTIONS = [1, 2, 3, 4, 5, 6, 7];

function ForecastForm({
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

    // Fetch commodities on mount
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

    // Fetch varieties whenever commodity changes externally or via dropdown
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

    const handleMandiChange = (e) => {
        const mandiId = e.target.value;
        setFormErrors((prev) => ({ ...prev, mandiId: null }));
        onChangeValues({ ...values, mandiId });
    };

    const handleCommodityChange = (e) => {
        const commodity = e.target.value;
        setFormErrors((prev) => ({ ...prev, commodity: null, variety: null }));
        onChangeValues({
            ...values,
            commodity,
            variety: ""
        });
    };

    const handleVarietyChange = (e) => {
        const variety = e.target.value;
        setFormErrors((prev) => ({ ...prev, variety: null }));
        onChangeValues({ ...values, variety });
    };

    const handleDaysChange = (e) => {
        const days = Number(e.target.value);
        setFormErrors((prev) => ({ ...prev, days: null }));
        onChangeValues({ ...values, days });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const validation = validateForecastForm(values);
        if (!validation.isValid) {
            setFormErrors(validation.errors);
            return;
        }
        setFormErrors({});
        onSubmit({
            mandiId: Number(values.mandiId),
            commodity: values.commodity,
            variety: values.variety,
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
                    <label htmlFor="forecast-mandi-select" className="form-label">
                        <Store size={15} className="label-icon" aria-hidden="true" />
                        Select Mandi <span className="required-star">*</span>
                    </label>
                    <select
                        id="forecast-mandi-select"
                        value={values.mandiId || ""}
                        onChange={handleMandiChange}
                        disabled={isLoading || availableMandis.length === 0}
                        className={`form-select ${formErrors.mandiId ? "input-error" : ""}`}
                        aria-describedby={formErrors.mandiId ? "forecast-mandi-error" : undefined}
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
                        <span id="forecast-mandi-error" className="field-error-msg" role="alert">
                            {formErrors.mandiId}
                        </span>
                    )}
                </div>

                {/* Commodity Dropdown */}
                <div className="form-group">
                    <label htmlFor="forecast-commodity-select" className="form-label">
                        <Sprout size={15} className="label-icon" aria-hidden="true" />
                        Commodity <span className="required-star">*</span>
                    </label>
                    <div className="select-wrapper">
                        <select
                            id="forecast-commodity-select"
                            value={values.commodity || ""}
                            onChange={handleCommodityChange}
                            disabled={commoditiesLoading || isLoading}
                            className={`form-select ${formErrors.commodity ? "input-error" : ""}`}
                            aria-describedby={formErrors.commodity ? "forecast-commodity-error" : undefined}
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
                        <span id="forecast-commodity-error" className="field-error-msg" role="alert">
                            {formErrors.commodity}
                        </span>
                    )}
                </div>

                {/* Variety Dropdown */}
                <div className="form-group">
                    <label htmlFor="forecast-variety-select" className="form-label">
                        <Layers size={15} className="label-icon" aria-hidden="true" />
                        Variety <span className="required-star">*</span>
                    </label>
                    <div className="select-wrapper">
                        <select
                            id="forecast-variety-select"
                            value={values.variety || ""}
                            onChange={handleVarietyChange}
                            disabled={!values.commodity || isVarietiesLoading || isLoading}
                            className={`form-select ${formErrors.variety ? "input-error" : ""}`}
                            aria-describedby={formErrors.variety ? "forecast-variety-error" : undefined}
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
                        <span id="forecast-variety-error" className="field-error-msg" role="alert">
                            {formErrors.variety}
                        </span>
                    )}
                </div>

                {/* Forecast Duration */}
                <div className="form-group">
                    <label htmlFor="forecast-days-select" className="form-label">
                        <CalendarDays size={15} className="label-icon" aria-hidden="true" />
                        Forecast Duration (Days) <span className="required-star">*</span>
                    </label>
                    <select
                        id="forecast-days-select"
                        value={values.days || 7}
                        onChange={handleDaysChange}
                        disabled={isLoading}
                        className={`form-select ${formErrors.days ? "input-error" : ""}`}
                        aria-describedby={formErrors.days ? "forecast-days-error" : undefined}
                    >
                        {DURATION_OPTIONS.map((d) => (
                            <option key={d} value={d}>
                                {d} {d === 1 ? "Day" : "Days"}
                            </option>
                        ))}
                    </select>
                    <span className="field-helper">
                        Grade is intentionally excluded; daily prices are aggregated across grades.
                    </span>
                    {formErrors.days && (
                        <span id="forecast-days-error" className="field-error-msg" role="alert">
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
                            <span>Generating Price Forecast...</span>
                        </>
                    ) : (
                        <>
                            <TrendingUp size={18} aria-hidden="true" />
                            <span>Generate Forecast</span>
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}

export default ForecastForm;
