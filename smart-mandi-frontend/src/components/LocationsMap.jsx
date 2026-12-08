import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import MapController from "./MapController";

const INDORE_COORDINATES = [22.7196, 75.8577];

const COLORS = { farmer: "#2563EB", mandi: "#7C2D12", item: "#B45309", best: "#1F5F3A", active: "#163F28" };

const pinIcon = (kind, label = "") =>
    L.divIcon({
        className: "custom-map-marker",
        html: `<div class="marker-pin-wrap"><div class="marker-pin" style="background-color:${COLORS[kind]};border:2px solid #fff;"><span style="font-size:11px;font-weight:700;color:#fff;">${label}</span></div><div class="marker-arrow" style="border-top-color:${COLORS[kind]};"></div></div>`,
        iconSize: [32, 42],
        iconAnchor: [16, 40],
        popupAnchor: [0, -38]
    });

/**
 * Generic map for transport providers and warehouses: farmer pin, optional destination pin,
 * numbered result markers with popups and a search-radius circle.
 */
function LocationsMap({ farmerLocation, destination, items = [], activeId, onSelect, radiusKm, renderPopup, title }) {
    const hasFarmer = farmerLocation?.latitude && farmerLocation?.longitude;
    const center = hasFarmer ? [farmerLocation.latitude, farmerLocation.longitude] : INDORE_COORDINATES;
    const points = [...items, ...(destination ? [destination] : [])].filter((p) => p.latitude && p.longitude);

    return (
        <div className="map-wrapper">
            <div className="map-header-banner">
                <div className="map-title-row"><span className="map-title-text">{title}</span></div>
            </div>
            <div className="map-container-frame">
                <MapContainer center={center} zoom={10} scrollWheelZoom={false} className="leaflet-container-element">
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <MapController farmerLocation={hasFarmer ? farmerLocation : null} mandis={points} routeCoordinates={null} />
                    {hasFarmer && (
                        <>
                            <Marker position={center} icon={pinIcon("farmer", "You")}>
                                <Popup>Your location</Popup>
                            </Marker>
                            {radiusKm ? (
                                <Circle center={center} radius={radiusKm * 1000} pathOptions={{ color: "#2E7D4F", weight: 1, fillOpacity: 0.04 }} />
                            ) : null}
                        </>
                    )}
                    {destination?.latitude && destination?.longitude && (
                        <Marker position={[destination.latitude, destination.longitude]} icon={pinIcon("mandi", "M")}>
                            <Popup><strong>{destination.label}</strong></Popup>
                        </Marker>
                    )}
                    {items.map((item, i) =>
                        item.latitude && item.longitude ? (
                            <Marker
                                key={item.id}
                                position={[item.latitude, item.longitude]}
                                icon={pinIcon(item.id === activeId ? "active" : item.best ? "best" : "item", String(i + 1))}
                                eventHandlers={{ click: () => onSelect?.(item.id) }}
                            >
                                <Popup>{renderPopup ? renderPopup(item) : item.id}</Popup>
                            </Marker>
                        ) : null
                    )}
                </MapContainer>
            </div>
            <div className="map-legend-bar">
                <span className="legend-item"><span className="legend-dot" style={{ background: COLORS.farmer }} /> You</span>
                {destination && <span className="legend-item"><span className="legend-dot" style={{ background: COLORS.mandi }} /> Mandi</span>}
                <span className="legend-item"><span className="legend-dot" style={{ background: COLORS.best }} /> Lowest cost</span>
                <span className="legend-item"><span className="legend-dot" style={{ background: COLORS.item }} /> Other options</span>
            </div>
        </div>
    );
}

export default LocationsMap;
