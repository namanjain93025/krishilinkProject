import { useState, useEffect, useRef } from "react";
import { Search, Loader2, Sprout, Layers, Award, Scale, Navigation, Fuel } from "lucide-react";
import { getCommodities, getVarieties, getGrades } from "../api/commodityApi";
import { validateCropForm } from "../utils/validators";

const RADIUS_PRESETS = [25, 50, 100, 150, 200];

function CropForm({
    farmerLocation,
    onSubmit,
    isLoading,
    initialValues = null
}) {
    // Form fields state
    const [commodities, setCommodities] = useState([]);
    const [varieties, setVarieties] = useState([]);
    const [grades, setGrades] = useState([]);

    const [selectedCommodity, setSelectedCommodity] = useState(initialValues?.commodity || "");
    const [selectedVariety, setSelectedVariety] = useState(initialValues?.variety || "");
    const [selectedGrade, setSelectedGrade] = useState(initialValues?.grade || "");
    const [quantity, setQuantity] = useState(initialValues?.quantity ? String(initialValues.quantity) : "");
    const [radius, setRadius] = useState(initialValues?.radius || 100);
    const [costPerKm, setCostPerKm] = useState(
        initialValues?.costPerKm !== undefined && initialValues?.costPerKm !== null ? String(initialValues.costPerKm) : ""
    );

    // Loading states for dropdowns
    const [commoditiesLoading, setCommoditiesLoading] = useState(false);
    const [varietiesLoading, setVarietiesLoading] = useState(Boolean(initialValues?.commodity));
    const [gradesLoading, setGradesLoading] = useState(Boolean(initialValues?.commodity && initialValues?.variety));

    // Error states
    const [commodityFetchError, setCommodityFetchError] = useState("");
    const [varietyFetchError, setVarietyFetchError] = useState("");
    const [gradeFetchError, setGradeFetchError] = useState("");
    const [formErrors, setFormErrors] = useState({});

    // References to keep track of active request IDs to ignore stale responses
    const varietyRequestIdRef = useRef(0);
    const gradeRequestIdRef = useRef(0);

    // Initial load: fetch all commodities
    useEffect(() => {
        let isMounted = true;
        const fetchInitialCommodities = async () => {
            setCommoditiesLoading(true);
            setCommodityFetchError("");
            try {
                const data = await getCommodities();
                if (isMounted) {
                    const items = Array.isArray(data) ? data : [];
                    setCommodities(items);
                }
            } catch (err) {
                if (isMounted) {
                    setCommodityFetchError(
                        err.response?.data?.message ||
                        "Unable to load commodities from backend server."
                    );
                }
            } finally {
                if (isMounted) {
                    setCommoditiesLoading(false);
                }
            }
        };

        fetchInitialCommodities();

        return () => {
            isMounted = false;
        };
    }, []);

    // Restore variety and grade options when returning with a previous search
    useEffect(() => {
        const commodity = initialValues?.commodity;
        const variety = initialValues?.variety;
        if (!commodity) return;
        let isMounted = true;
        getVarieties(commodity)
            .then((data) => isMounted && setVarieties(Array.isArray(data) ? data : []))
            .catch(() => isMounted && setVarietyFetchError(`Could not fetch varieties for ${commodity}.`))
            .finally(() => isMounted && setVarietiesLoading(false));
        if (variety) {
            getGrades(commodity, variety)
                .then((data) => isMounted && setGrades(Array.isArray(data) ? data : []))
                .catch(() => isMounted && setGradeFetchError(`Could not fetch grades for ${variety}.`))
                .finally(() => isMounted && setGradesLoading(false));
        }
        return () => {
            isMounted = false;
        };
        // Only runs on mount to restore the previous selection
        // oxlint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Handle Commodity selection change: fetch varieties immediately
    const handleCommodityChange = (e) => {
        const newCommodity = e.target.value;
        setSelectedCommodity(newCommodity);
        setSelectedVariety("");
        setSelectedGrade("");
        setVarieties([]);
        setGrades([]);
        setVarietyFetchError("");
        setGradeFetchError("");
        setFormErrors((prev) => ({ ...prev, commodity: null, variety: null, grade: null }));

        if (!newCommodity) {
            setVarietiesLoading(false);
            return;
        }

        const currentRequestId = ++varietyRequestIdRef.current;
        setVarietiesLoading(true);

        getVarieties(newCommodity)
            .then((data) => {
                if (currentRequestId === varietyRequestIdRef.current) {
                    const items = Array.isArray(data) ? data : [];
                    setVarieties(items);
                }
            })
            .catch((err) => {
                if (currentRequestId === varietyRequestIdRef.current) {
                    setVarietyFetchError(
                        err.response?.data?.message ||
                        `Could not fetch varieties for ${newCommodity}.`
                    );
                }
            })
            .finally(() => {
                if (currentRequestId === varietyRequestIdRef.current) {
                    setVarietiesLoading(false);
                }
            });
    };

    // Handle Variety selection change: fetch grades immediately
    const handleVarietyChange = (e) => {
        const newVariety = e.target.value;
        setSelectedVariety(newVariety);
        setSelectedGrade("");
        setGrades([]);
        setGradeFetchError("");
        setFormErrors((prev) => ({ ...prev, variety: null, grade: null }));

        if (!selectedCommodity || !newVariety) {
            setGradesLoading(false);
            return;
        }

        const currentRequestId = ++gradeRequestIdRef.current;
        setGradesLoading(true);

        getGrades(selectedCommodity, newVariety)
            .then((data) => {
                if (currentRequestId === gradeRequestIdRef.current) {
                    const items = Array.isArray(data) ? data : [];
                    setGrades(items);
                }
            })
            .catch((err) => {
                if (currentRequestId === gradeRequestIdRef.current) {
                    setGradeFetchError(
                        err.response?.data?.message ||
                        `Could not fetch grades for ${newVariety}.`
                    );
                }
            })
            .finally(() => {
                if (currentRequestId === gradeRequestIdRef.current) {
                    setGradesLoading(false);
                }
            });
    };

    // Form submission handler
    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = {
            farmerLocation,
            commodity: selectedCommodity,
            variety: selectedVariety,
            grade: selectedGrade,
            quantity,
            radius,
            costPerKm
        };

        const validation = validateCropForm(formData);
        if (!validation.isValid) {
            setFormErrors(validation.errors);
            return;
        }

        setFormErrors({});

        // Send payload to parent
        onSubmit({
            latitude: Number(farmerLocation.latitude),
            longitude: Number(farmerLocation.longitude),
            radius: Number(radius),
            commodity: selectedCommodity,
            variety: selectedVariety,
            grade: selectedGrade,
            quantity: Number(quantity),
            costPerKm: Number(costPerKm)
        });
    };

    return (
        <form onSubmit={handleSubmit} className="crop-form" noValidate>
            <div className="form-grid">
                {/* 1. Commodity Dropdown */}
                <div className="form-field">
                    <label htmlFor="commodity-select" className="field-label">
                        <Sprout size={16} aria-hidden="true" />
                        <span>Commodity</span>
                        <span className="required-star">*</span>
                    </label>
                    <div className="select-wrapper">
                        <select
                            id="commodity-select"
                            value={selectedCommodity}
                            onChange={handleCommodityChange}
                            disabled={commoditiesLoading || commodities.length === 0}
                            className={`select-control ${formErrors.commodity ? "input-has-error" : ""}`}
                            aria-invalid={!!formErrors.commodity}
                            aria-describedby={formErrors.commodity ? "commodity-error" : undefined}
                        >
                            <option value="">
                                {commoditiesLoading
                                    ? "Loading commodities..."
                                    : "-- Select Commodity --"}
                            </option>
                            {commodities.map((item) => {
                                const val = typeof item === "object" && item !== null ? item.name || item.id : item;
                                return (
                                    <option key={val} value={val}>
                                        {val}
                                    </option>
                                );
                            })}
                        </select>
                        {commoditiesLoading && (
                            <Loader2 size={16} className="dropdown-spinner spin" aria-hidden="true" />
                        )}
                    </div>
                    {commodityFetchError && (
                        <span className="field-fetch-error">{commodityFetchError}</span>
                    )}
                    {formErrors.commodity && (
                        <span id="commodity-error" className="field-error-text" role="alert">
                            {formErrors.commodity}
                        </span>
                    )}
                </div>

                {/* 2. Variety Dropdown */}
                <div className="form-field">
                    <label htmlFor="variety-select" className="field-label">
                        <Layers size={16} aria-hidden="true" />
                        <span>Variety</span>
                        <span className="required-star">*</span>
                    </label>
                    <div className="select-wrapper">
                        <select
                            id="variety-select"
                            value={selectedVariety}
                            onChange={handleVarietyChange}
                            disabled={!selectedCommodity || varietiesLoading || varieties.length === 0}
                            className={`select-control ${formErrors.variety ? "input-has-error" : ""}`}
                            aria-invalid={!!formErrors.variety}
                            aria-describedby={formErrors.variety ? "variety-error" : undefined}
                        >
                            <option value="">
                                {!selectedCommodity
                                    ? "Select commodity first"
                                    : varietiesLoading
                                    ? "Loading varieties..."
                                    : varieties.length === 0
                                    ? "No varieties found"
                                    : "-- Select Variety --"}
                            </option>
                            {varieties.map((item) => {
                                const val = typeof item === "object" && item !== null ? item.name || item.id : item;
                                return (
                                    <option key={val} value={val}>
                                        {val}
                                    </option>
                                );
                            })}
                        </select>
                        {varietiesLoading && (
                            <Loader2 size={16} className="dropdown-spinner spin" aria-hidden="true" />
                        )}
                    </div>
                    {varietyFetchError && (
                        <span className="field-fetch-error">{varietyFetchError}</span>
                    )}
                    {formErrors.variety && (
                        <span id="variety-error" className="field-error-text" role="alert">
                            {formErrors.variety}
                        </span>
                    )}
                </div>

                {/* 3. Grade Dropdown */}
                <div className="form-field">
                    <label htmlFor="grade-select" className="field-label">
                        <Award size={16} aria-hidden="true" />
                        <span>Grade</span>
                        <span className="required-star">*</span>
                    </label>
                    <div className="select-wrapper">
                        <select
                            id="grade-select"
                            value={selectedGrade}
                            onChange={(e) => {
                                setSelectedGrade(e.target.value);
                                setFormErrors((prev) => ({ ...prev, grade: null }));
                            }}
                            disabled={!selectedVariety || gradesLoading || grades.length === 0}
                            className={`select-control ${formErrors.grade ? "input-has-error" : ""}`}
                            aria-invalid={!!formErrors.grade}
                            aria-describedby={formErrors.grade ? "grade-error" : undefined}
                        >
                            <option value="">
                                {!selectedVariety
                                    ? "Select variety first"
                                    : gradesLoading
                                    ? "Loading grades..."
                                    : grades.length === 0
                                    ? "No grades found"
                                    : "-- Select Grade --"}
                            </option>
                            {grades.map((item) => {
                                const val = typeof item === "object" && item !== null ? item.name || item.id : item;
                                return (
                                    <option key={val} value={val}>
                                        {val}
                                    </option>
                                );
                            })}
                        </select>
                        {gradesLoading && (
                            <Loader2 size={16} className="dropdown-spinner spin" aria-hidden="true" />
                        )}
                    </div>
                    {gradeFetchError && (
                        <span className="field-fetch-error">{gradeFetchError}</span>
                    )}
                    {formErrors.grade && (
                        <span id="grade-error" className="field-error-text" role="alert">
                            {formErrors.grade}
                        </span>
                    )}
                </div>

                {/* 4. Quantity in Quintals */}
                <div className="form-field">
                    <label htmlFor="quantity-input" className="field-label">
                        <Scale size={16} aria-hidden="true" />
                        <span>Quantity (Quintals)</span>
                        <span className="required-star">*</span>
                    </label>
                    <input
                        id="quantity-input"
                        type="number"
                        min="0.1"
                        step="any"
                        placeholder="e.g. 20"
                        value={quantity}
                        onChange={(e) => {
                            setQuantity(e.target.value);
                            setFormErrors((prev) => ({ ...prev, quantity: null }));
                        }}
                        className={`input-control ${formErrors.quantity ? "input-has-error" : ""}`}
                        aria-invalid={!!formErrors.quantity}
                        aria-describedby="quantity-help"
                    />
                    <span id="quantity-help" className="field-helper-text">
                        1 quintal = 100 kg
                    </span>
                    {formErrors.quantity && (
                        <span className="field-error-text" role="alert">
                            {formErrors.quantity}
                        </span>
                    )}
                </div>

                {/* 5. Transportation Cost (₹/km) */}
                <div className="form-field">
                    <label htmlFor="cost-input" className="field-label">
                        <Fuel size={16} aria-hidden="true" />
                        <span>Transport Cost (₹ / km)</span>
                        <span className="required-star">*</span>
                    </label>
                    <input
                        id="cost-input"
                        type="number"
                        min="0"
                        step="any"
                        placeholder="e.g. 15"
                        value={costPerKm}
                        onChange={(e) => {
                            setCostPerKm(e.target.value);
                            setFormErrors((prev) => ({ ...prev, costPerKm: null }));
                        }}
                        className={`input-control ${formErrors.costPerKm ? "input-has-error" : ""}`}
                        aria-invalid={!!formErrors.costPerKm}
                        aria-describedby="cost-help"
                    />
                    <span id="cost-help" className="field-helper-text">
                        Calculated for the estimated round trip
                    </span>
                    {formErrors.costPerKm && (
                        <span className="field-error-text" role="alert">
                            {formErrors.costPerKm}
                        </span>
                    )}
                </div>

                {/* 6. Search Radius (km) */}
                <div className="form-field full-width-field">
                    <div className="radius-label-row">
                        <label htmlFor="radius-input" className="field-label">
                            <Navigation size={16} aria-hidden="true" />
                            <span>Max Search Radius: <strong>{radius} km</strong></span>
                        </label>
                        <div className="radius-quick-chips" aria-label="Quick radius selection">
                            {RADIUS_PRESETS.map((preset) => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setRadius(preset)}
                                    className={`chip-btn ${radius === preset ? "chip-active" : ""}`}
                                >
                                    {preset} km
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="slider-container">
                        <input
                            id="radius-input"
                            type="range"
                            min="10"
                            max="500"
                            step="10"
                            value={radius}
                            onChange={(e) => setRadius(Number(e.target.value))}
                            className="range-slider"
                            aria-valuemin="10"
                            aria-valuemax="500"
                            aria-valuenow={radius}
                        />
                        <div className="slider-markers">
                            <span>10 km</span>
                            <span>100 km</span>
                            <span>250 km</span>
                            <span>500 km</span>
                        </div>
                    </div>
                    {formErrors.radius && (
                        <span className="field-error-text" role="alert">
                            {formErrors.radius}
                        </span>
                    )}
                </div>
            </div>

            {/* Location Error Warning if missing */}
            {formErrors.location && (
                <div className="inline-alert error mb-4" role="alert">
                    <span>{formErrors.location}</span>
                </div>
            )}

            {/* Submit Action Button */}
            <div className="form-actions">
                <button
                    type="submit"
                    disabled={isLoading}
                    className="btn btn-primary submit-btn"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="btn-icon spin" size={20} aria-hidden="true" />
                            <span>Calculating Best Recommendations...</span>
                        </>
                    ) : (
                        <>
                            <Search className="btn-icon" size={20} aria-hidden="true" />
                            <span>Find Best Mandis</span>
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}

export default CropForm;
