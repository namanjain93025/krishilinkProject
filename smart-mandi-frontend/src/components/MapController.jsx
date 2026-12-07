import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

function MapController({ farmerLocation, mandis, routeCoordinates }) {
    const map = useMap();
    const prevBoundsRef = useRef(null);

    useEffect(() => {
        if (!map) return;

        // 1. If active route coordinates exist, prioritize fitting the route
        if (routeCoordinates && routeCoordinates.length > 1) {
            const routeBounds = L.latLngBounds(routeCoordinates);
            const boundsKey = `route-${routeCoordinates.length}-${routeCoordinates[0][0]}-${routeCoordinates[routeCoordinates.length - 1][0]}`;
            
            if (prevBoundsRef.current !== boundsKey) {
                prevBoundsRef.current = boundsKey;
                map.fitBounds(routeBounds, {
                    padding: [40, 40],
                    maxZoom: 15,
                    animate: true
                });
            }
            return;
        }

        // 2. Otherwise collect all points: farmer and mandis
        const points = [];
        if (farmerLocation && farmerLocation.latitude && farmerLocation.longitude) {
            points.push([farmerLocation.latitude, farmerLocation.longitude]);
        }

        if (Array.isArray(mandis) && mandis.length > 0) {
            mandis.forEach((m) => {
                if (m.latitude && m.longitude) {
                    points.push([m.latitude, m.longitude]);
                }
            });
        }

        if (points.length === 0) {
            return;
        }

        const boundsKey = `points-${points.length}-${points[0][0]}-${points[0][1]}`;
        if (prevBoundsRef.current === boundsKey) {
            return;
        }
        prevBoundsRef.current = boundsKey;

        if (points.length === 1) {
            map.setView(points[0], 12, { animate: true });
        } else {
            const bounds = L.latLngBounds(points);
            map.fitBounds(bounds, {
                padding: [50, 50],
                maxZoom: 14,
                animate: true
            });
        }
    }, [map, farmerLocation, mandis, routeCoordinates]);

    return null;
}

export default MapController;
