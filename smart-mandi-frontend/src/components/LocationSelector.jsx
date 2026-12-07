import { useState } from "react";
import { Locate, MapPin, CheckCircle2, AlertCircle, Compass } from "lucide-react";
import { validateCoordinates } from "../utils/validators";

function LocationSelector({ location, onLocationChange, validationError }) {
    const [gpsLoading, setGpsLoading] = useState(false);
    const [gpsError, setGpsError] = useState("");
    const [manualLat, setManualLat] = useState(location ? String(location.latitude) : "");
    const [manualLng, setManualLng] = useState(location ? String(location.longitude) : "");
    const [manualError, setManualError] = useState("");

    // Handle Browser Geolocation
    const handleGetCurrentLocation = () => {
        setGpsError("");
        setManualError("");

        if (!navigator.geolocation) {
            setGpsError("Geolocation is not supported by your browser. Please enter coordinates manually.");
            return;
        }

        setGpsLoading(true);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = Number(position.coords.latitude.toFixed(6));
                const lng = Number(position.coords.longitude.toFixed(6));
                setGpsLoading(false);
                setManualLat(String(lat));
                setManualLng(String(lng));
                onLocationChange({
                    latitude: lat,
                    longitude: lng,
                    source: "gps"
                });
            },
            (err) => {
                setGpsLoading(false);
                let message = "Unable to retrieve your location.";
                switch (err.code) {
                    case err.PERMISSION_DENIED:
                        message = "Location permission was denied. You can manually enter coordinates or click on the map.";
                        break;
                    case err.POSITION_UNAVAILABLE:
                        message = "Location information is unavailable. Please check your GPS or device settings.";
                        break;
                    case err.TIMEOUT:
                        message = "Location request timed out. Please try again or enter coordinates manually.";
                        break;
                    default:
                        message = "An unknown error occurred while retrieving location.";
                }
                setGpsError(message);
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    };

    // Handle Manual Coordinate Form Application
    const handleManualApply = (e) => {
        e.preventDefault();
        setManualError("");
        setGpsError("");

        const check = validateCoordinates(manualLat, manualLng);
        if (!check.isValid) {
            setManualError(Object.values(check.errors).join(" "));
            return;
        }

        const lat = parseFloat(manualLat);
        const lng = parseFloat(manualLng);

        onLocationChange({
            latitude: lat,
            longitude: lng,
            source: "manual"
        });
    };

    // Quick preset helper for Indore region (the backend's primary reference center)
    const handleSetIndorePreset = () => {
        setManualLat("22.7196");
        setManualLng("75.8577");
        setManualError("");
        setGpsError("");
        onLocationChange({
            latitude: 22.7196,
            longitude: 75.8577,
            source: "preset"
        });
    };

    return (
        <div className="location-selector-section">
            <div className="section-header-compact">
                <div className="section-title-with-icon">
                    <Compass className="section-icon" size={20} aria-hidden="true" />
                    <h3 className="section-title">Farmer Location</h3>
                </div>
                <span className="section-subtitle-text">
                    Required for distance and transportation cost calculation
                </span>
            </div>

            {/* GPS Detection Button */}
            <div className="location-actions-row">
                <button
                    type="button"
                    onClick={handleGetCurrentLocation}
                    disabled={gpsLoading}
                    className="btn btn-outline gps-btn"
                    aria-label="Use My Current Location"
                >
                    <Locate className={`btn-icon ${gpsLoading ? "spin" : ""}`} size={18} aria-hidden="true" />
                    <span>{gpsLoading ? "Detecting GPS Location..." : "Use My Current Location"}</span>
                </button>

                <button
                    type="button"
                    onClick={handleSetIndorePreset}
                    className="btn btn-ghost preset-btn"
                    title="Set Indore reference location"
                >
                    <MapPin size={16} aria-hidden="true" />
                    <span>Preset: Indore (M.P.)</span>
                </button>
            </div>

            {/* GPS Error Alert */}
            {gpsError && (
                <div className="inline-alert warning" role="alert">
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>{gpsError}</span>
                </div>
            )}

            {/* Manual Coordinate Inputs */}
            <form onSubmit={handleManualApply} className="manual-coords-form">
                <div className="coords-inputs-grid">
                    <div className="form-field">
                        <label htmlFor="farmer-lat" className="field-label">
                            Latitude (°N) <span className="required-star">*</span>
                        </label>
                        <input
                            id="farmer-lat"
                            type="number"
                            step="any"
                            placeholder="e.g. 22.7196"
                            value={manualLat}
                            onChange={(e) => {
                                setManualLat(e.target.value);
                                setManualError("");
                            }}
                            className="input-control"
                            aria-describedby="lat-help"
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="farmer-lng" className="field-label">
                            Longitude (°E) <span className="required-star">*</span>
                        </label>
                        <input
                            id="farmer-lng"
                            type="number"
                            step="any"
                            placeholder="e.g. 75.8577"
                            value={manualLng}
                            onChange={(e) => {
                                setManualLng(e.target.value);
                                setManualError("");
                            }}
                            className="input-control"
                            aria-describedby="lng-help"
                        />
                    </div>

                    <div className="coords-apply-wrapper">
                        <button
                            type="submit"
                            className="btn btn-secondary apply-coords-btn"
                        >
                            Set Location
                        </button>
                    </div>
                </div>

                <div className="location-help-text" id="lat-help">
                    <span>Range: Lat -90 to 90 | Lng -180 to 180. You can also click anywhere on the map to set location.</span>
                </div>
            </form>

            {manualError && (
                <div className="inline-alert error" role="alert">
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>{manualError}</span>
                </div>
            )}

            {/* Current Active Location Display */}
            {location && location.latitude !== null && location.longitude !== null && (
                <div className="location-confirmed-badge" role="status">
                    <CheckCircle2 className="success-icon" size={18} aria-hidden="true" />
                    <div className="confirmed-text">
                        <strong>Location Selected:</strong> {Number(location.latitude).toFixed(4)}° N, {Number(location.longitude).toFixed(4)}° E
                        {location.source === "gps" && " (via GPS)"}
                        {location.source === "map" && " (via Map Click)"}
                        {location.source === "manual" && " (Manual)"}
                        {location.source === "preset" && " (Indore M.P.)"}
                    </div>
                </div>
            )}

            {validationError && (
                <div className="field-error-text" role="alert">
                    {validationError}
                </div>
            )}
        </div>
    );
}

export default LocationSelector;
