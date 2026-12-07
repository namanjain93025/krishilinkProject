import { useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { formatCurrency, formatDistance, formatDuration } from "../utils/formatters";
import MapController from "./MapController";
import { Navigation, Route, MapPin, ExternalLink, X } from "lucide-react";

const INDORE_COORDINATES = [22.7196, 75.8577];

// Custom DivIcons to avoid Vite asset path issues with standard Leaflet markers
const createCustomMarkerIcon = (type, label = "", isSelected = false) => {
    let bgColor = "#166534"; // green for recommended
    let borderColor = "#ffffff";
    let iconContent = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`;

    if (type === "farmer") {
        bgColor = "#2563EB"; // blue for farmer
        iconContent = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
    } else if (type === "mandi-other") {
        bgColor = "#D97706"; // amber for other mandis
        iconContent = `<span style="font-size:11px;font-weight:700;color:white;">#${label}</span>`;
    } else if (type === "mandi-recommended") {
        bgColor = "#15803D"; // vibrant green for top mandi
        iconContent = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.45 1-1 1H7.5"/><path d="M14 14.66V17c0 .55.45 1 1 1h1.5"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`;
    }

    const scaleClass = isSelected ? "leaflet-marker-pulse" : "";
    const ringHtml = isSelected ? `<div class="marker-selected-ring"></div>` : "";

    return L.divIcon({
        className: `custom-map-marker ${scaleClass}`,
        html: `
            <div class="marker-pin-wrap">
                ${ringHtml}
                <div class="marker-pin" style="background-color: ${bgColor}; border: 2px solid ${borderColor};">
                    ${iconContent}
                </div>
                <div class="marker-arrow" style="border-top-color: ${bgColor};"></div>
            </div>
        `,
        iconSize: [32, 42],
        iconAnchor: [16, 40],
        popupAnchor: [0, -38]
    });
};

// Component to handle clicks on the map to set farmer location
function MapClickHandler({ onMapClick }) {
    useMapEvents({
        click: (e) => {
            if (onMapClick) {
                onMapClick({
                    latitude: Number(e.latlng.lat.toFixed(6)),
                    longitude: Number(e.latlng.lng.toFixed(6)),
                    source: "map"
                });
            }
        }
    });
    return null;
}

function MandiMap({
    farmerLocation,
    mandis = [],
    selectedMandi = null,
    route = null,
    routeLoading = false,
    onMapLocationSelect,
    onViewRoute,
    onClearRoute,
    searchRadius = null
}) {
    // Convert OSRM [longitude, latitude] coordinates to Leaflet [latitude, longitude]
    const routePolyline = useMemo(() => {
        if (!route || !Array.isArray(route.coordinates) || route.coordinates.length < 2) {
            return null;
        }
        return route.coordinates.map(([lng, lat]) => [lat, lng]);
    }, [route]);

    const handleGoogleMapsNavigation = (mandi) => {
        if (!mandi || !mandi.latitude || !mandi.longitude) return;
        const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${mandi.latitude},${mandi.longitude}&travelmode=driving&dir_action=navigate`;
        window.open(navUrl, "_blank", "noopener,noreferrer");
    };

    return (
        <div className="map-wrapper" aria-label="Interactive Mandi & Route Map">
            <div className="map-header-banner">
                <div className="map-title-row">
                    <MapPin size={18} className="map-title-icon" aria-hidden="true" />
                    <span className="map-title-text">Market Locations & Road Routes</span>
                </div>
                <span className="map-hint-text">
                    Tip: Click anywhere on map to set your farmer location
                </span>
            </div>

            {/* Active Route Details Overlay */}
            {route && (
                <div className="route-info-overlay" role="region" aria-label="Active Route Details">
                    <div className="route-overlay-header">
                        <div className="route-title-group">
                            <Route size={16} className="route-icon" aria-hidden="true" />
                            <strong>Driving Route to {route.marketName} Mandi</strong>
                        </div>
                        <button
                            type="button"
                            onClick={onClearRoute}
                            className="route-close-btn"
                            title="Close Route Polyline"
                            aria-label="Close driving route"
                        >
                            <X size={14} />
                        </button>
                    </div>
                    <div className="route-overlay-metrics">
                        <span>Road Distance: <strong>{formatDistance(route.roadDistanceKm)}</strong></span>
                        <span>•</span>
                        <span>Duration: <strong>{formatDuration(route.travelDurationMinutes)}</strong></span>
                    </div>
                </div>
            )}

            <div className="map-container-frame">
                <MapContainer
                    center={INDORE_COORDINATES}
                    zoom={9}
                    scrollWheelZoom={true}
                    className="leaflet-container-element"
                >
                    <TileLayer
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
                        maxZoom={18}
                    />

                    {/* Fit map bounds based on locations and route */}
                    <MapController
                        farmerLocation={farmerLocation}
                        mandis={mandis}
                        routeCoordinates={routePolyline}
                    />

                    {/* Enable Map Click to Set Farmer Location */}
                    <MapClickHandler onMapClick={onMapLocationSelect} />

                    {/* Farmer Location Marker */}
                    {farmerLocation && farmerLocation.latitude && farmerLocation.longitude && (
                        <Marker
                            position={[farmerLocation.latitude, farmerLocation.longitude]}
                            icon={createCustomMarkerIcon("farmer")}
                        >
                            <Popup>
                                <div className="map-popup-card">
                                    <h4 className="popup-title">Farmer Location</h4>
                                    <p className="popup-coords">
                                        {Number(farmerLocation.latitude).toFixed(4)}° N, {Number(farmerLocation.longitude).toFixed(4)}° E
                                    </p>
                                    <p className="popup-note">All road distances are calculated from here.</p>
                                </div>
                            </Popup>
                        </Marker>
                    )}

                    {/* Radius Circle Reference (Geographical distance visual aid) */}
                    {farmerLocation && farmerLocation.latitude && searchRadius && (
                        <Circle
                            center={[farmerLocation.latitude, farmerLocation.longitude]}
                            radius={searchRadius * 1000}
                            pathOptions={{
                                color: "#166534",
                                fillColor: "#166534",
                                fillOpacity: 0.04,
                                weight: 1,
                                dashArray: "4, 6"
                            }}
                        />
                    )}

                    {/* Mandi Markers */}
                    {mandis.map((mandi) => {
                        if (!mandi.latitude || !mandi.longitude) return null;
                        const isRecommended = Boolean(mandi.recommended);
                        const isSelected = selectedMandi && selectedMandi.mandiId === mandi.mandiId;
                        const type = isRecommended ? "mandi-recommended" : "mandi-other";

                        return (
                            <Marker
                                key={`marker-${mandi.mandiId || mandi.rank}`}
                                position={[mandi.latitude, mandi.longitude]}
                                icon={createCustomMarkerIcon(type, mandi.rank, isSelected)}
                            >
                                <Popup>
                                    <div className="map-popup-card">
                                        <div className="popup-top">
                                            <span className="popup-rank">Rank #{mandi.rank}</span>
                                            {isRecommended && (
                                                <span className="popup-rec-badge">Best Recommendation</span>
                                            )}
                                        </div>
                                        <h4 className="popup-market-name">{mandi.marketName} Mandi</h4>
                                        <p className="popup-district">{mandi.district}, {mandi.state}</p>

                                        <div className="popup-stats-grid">
                                            <div>
                                                <span className="popup-stat-label">Modal Price:</span>
                                                <strong className="popup-stat-val">{formatCurrency(mandi.modalPrice)}/Qtl</strong>
                                            </div>
                                            <div>
                                                <span className="popup-stat-label">Road Distance:</span>
                                                <strong className="popup-stat-val">{formatDistance(mandi.roadDistanceKm)}</strong>
                                            </div>
                                            <div className="full-col">
                                                <span className="popup-stat-label">Est. Net Revenue:</span>
                                                <strong className="popup-stat-val price-green">{formatCurrency(mandi.netRevenue)}</strong>
                                            </div>
                                        </div>

                                        <div className="popup-actions-row">
                                            <button
                                                type="button"
                                                onClick={() => onViewRoute(mandi)}
                                                disabled={routeLoading}
                                                className="btn btn-outline popup-btn"
                                            >
                                                <Route size={13} aria-hidden="true" />
                                                <span>View Route</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleGoogleMapsNavigation(mandi)}
                                                className="btn btn-secondary popup-btn"
                                            >
                                                <Navigation size={13} aria-hidden="true" />
                                                <span>Navigate</span>
                                                <ExternalLink size={10} aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>
                        );
                    })}

                    {/* Active Road Route Polyline */}
                    {routePolyline && (
                        <Polyline
                            positions={routePolyline}
                            pathOptions={{
                                color: "#2563EB",
                                weight: 5,
                                opacity: 0.85,
                                lineJoin: "round"
                            }}
                        />
                    )}
                </MapContainer>
            </div>

            {/* Map Legend */}
            <div className="map-legend-bar" aria-label="Map Legend">
                <div className="legend-item">
                    <span className="legend-dot dot-blue" aria-hidden="true" />
                    <span>Farmer Location</span>
                </div>
                <div className="legend-item">
                    <span className="legend-dot dot-green" aria-hidden="true" />
                    <span>Top Recommended Mandi</span>
                </div>
                <div className="legend-item">
                    <span className="legend-dot dot-amber" aria-hidden="true" />
                    <span>Other Mandis</span>
                </div>
                <div className="legend-item">
                    <span className="legend-line line-blue" aria-hidden="true" />
                    <span>Road Route</span>
                </div>
            </div>
        </div>
    );
}

export default MandiMap;
