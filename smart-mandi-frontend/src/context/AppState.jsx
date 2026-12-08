import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { getRecommendations, getMandiRoute, getNearbyMandis } from "../api/mandiApi";
import { getForecast } from "../api/forecastApi";
import { getSellWaitRecommendation } from "../api/sellWaitApi";
import { getTransportOptions } from "../api/transportApi";
import { getNearbyWarehouses } from "../api/warehouseApi";
import { navigate } from "../hooks/useHashRoute";

const AppStateContext = createContext(null);

// Shared mapping of HTTP failures to farmer-friendly messages
const describeApiError = (err, messages = {}) => {
    const status = err.response?.status;
    const backendMsg = err.response?.data?.message;
    if (err.code === "ECONNABORTED" || err.message?.includes("timeout")) {
        return messages.timeout || "The request timed out. Please try again.";
    }
    if (!err.response) {
        return "Cannot connect to the Smart Mandi backend server. Please ensure the backend is running.";
    }
    if (messages[status]) {
        return typeof messages[status] === "function" ? messages[status](backendMsg) : messages[status];
    }
    return backendMsg || messages.fallback || "Something went wrong. Please try again.";
};

const sameNumber = (a, b) => a !== null && a !== undefined && b !== null && b !== undefined && Number(a) === Number(b);

export function AppStateProvider({ children }) {
    // Farmer location shared by every module
    const [farmerLocation, setFarmerLocation] = useState(null);

    // Find Mandi
    const [recommendations, setRecommendations] = useState([]);
    const [nearbyMandis, setNearbyMandis] = useState([]);
    const [nearbyLoading, setNearbyLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [submittedSearch, setSubmittedSearch] = useState(null);
    const [selectedMandi, setSelectedMandi] = useState(null);
    const [route, setRoute] = useState(null);
    const [loading, setLoading] = useState(false);
    const [routeLoading, setRouteLoading] = useState(false);
    const [error, setError] = useState("");
    const [routeError, setRouteError] = useState("");

    // Price Forecast
    const [forecastFormValues, setForecastFormValues] = useState({ mandiId: "", commodity: "", variety: "", days: 7 });
    const [forecastSubmittedValues, setForecastSubmittedValues] = useState(null);
    const [forecastResult, setForecastResult] = useState(null);
    const [forecastLoading, setForecastLoading] = useState(false);
    const [forecastError, setForecastError] = useState("");
    const [forecastErrorDetail, setForecastErrorDetail] = useState("");

    // Sell or Wait
    const [sellWaitFormValues, setSellWaitFormValues] = useState({
        mandiId: "", commodity: "", variety: "", quantity: "", dailyStorageCost: "0", days: 7
    });
    const [sellWaitSubmittedValues, setSellWaitSubmittedValues] = useState(null);
    const [sellWaitResult, setSellWaitResult] = useState(null);
    const [sellWaitLoading, setSellWaitLoading] = useState(false);
    const [sellWaitError, setSellWaitError] = useState("");
    const [storageCostSource, setStorageCostSource] = useState(null);

    // Transportation
    const [transportFormValues, setTransportFormValues] = useState({ mandiId: "", quantity: "", radius: 50, vehicleType: "" });
    const [transportSubmitted, setTransportSubmitted] = useState(null);
    const [transportResult, setTransportResult] = useState(null);
    const [transportLoading, setTransportLoading] = useState(false);
    const [transportError, setTransportError] = useState("");
    const [transportSelection, setTransportSelection] = useState(null);

    // Warehousing
    const [warehouseFormValues, setWarehouseFormValues] = useState({ commodity: "", quantity: "", days: 7, radius: 50, warehouseType: "" });
    const [warehouseSubmitted, setWarehouseSubmitted] = useState(null);
    const [warehouseResult, setWarehouseResult] = useState(null);
    const [warehouseLoading, setWarehouseLoading] = useState(false);
    const [warehouseError, setWarehouseError] = useState("");

    // Toasts
    const [toasts, setToasts] = useState([]);
    const toastIdRef = useRef(0);

    const searchRequestIdRef = useRef(0);
    const routeRequestIdRef = useRef(0);
    const forecastRequestIdRef = useRef(0);
    const sellWaitRequestIdRef = useRef(0);
    const transportRequestIdRef = useRef(0);
    const warehouseRequestIdRef = useRef(0);

    const dismissToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const notify = useCallback((message, type = "success") => {
        const id = ++toastIdRef.current;
        setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
        setTimeout(() => dismissToast(id), 4000);
    }, [dismissToast]);

    // Deduplicated list of discovered mandis (recommendations first, then nearby discovery)
    const availableMandis = useMemo(() => {
        const map = new Map();
        [...recommendations, ...nearbyMandis].forEach((m) => {
            if (m && m.mandiId && !map.has(String(m.mandiId))) {
                map.set(String(m.mandiId), {
                    mandiId: m.mandiId,
                    marketName: m.marketName,
                    district: m.district,
                    state: m.state,
                    latitude: m.latitude,
                    longitude: m.longitude
                });
            }
        });
        return Array.from(map.values());
    }, [recommendations, nearbyMandis]);

    const ensureMandiAvailable = (ctx) => {
        if (ctx?.mandiId && !availableMandis.some((m) => String(m.mandiId) === String(ctx.mandiId))) {
            setNearbyMandis((prev) => [...prev, {
                mandiId: ctx.mandiId,
                marketName: ctx.marketName,
                district: ctx.district || "",
                state: ctx.state || "",
                latitude: ctx.latitude,
                longitude: ctx.longitude
            }]);
        }
    };

    const isForecastStale = Boolean(
        forecastResult && forecastSubmittedValues &&
        (String(forecastSubmittedValues.mandiId) !== String(forecastFormValues.mandiId) ||
            forecastSubmittedValues.commodity !== forecastFormValues.commodity ||
            forecastSubmittedValues.variety !== forecastFormValues.variety ||
            Number(forecastSubmittedValues.days) !== Number(forecastFormValues.days))
    );

    const isSellWaitStale = Boolean(
        sellWaitResult && sellWaitSubmittedValues &&
        (String(sellWaitSubmittedValues.mandiId) !== String(sellWaitFormValues.mandiId) ||
            sellWaitSubmittedValues.commodity !== sellWaitFormValues.commodity ||
            sellWaitSubmittedValues.variety !== sellWaitFormValues.variety ||
            String(sellWaitSubmittedValues.quantity) !== String(sellWaitFormValues.quantity) ||
            String(sellWaitSubmittedValues.dailyStorageCost) !== String(sellWaitFormValues.dailyStorageCost) ||
            Number(sellWaitSubmittedValues.days) !== Number(sellWaitFormValues.days))
    );

    const locationChangedSince = (submitted) => Boolean(
        submitted && farmerLocation &&
        (!sameNumber(submitted.latitude, farmerLocation.latitude) ||
            !sameNumber(submitted.longitude, farmerLocation.longitude))
    );

    const isTransportStale = Boolean(
        transportResult && transportSubmitted &&
        (String(transportSubmitted.mandiId) !== String(transportFormValues.mandiId) ||
            !sameNumber(transportSubmitted.quantity, transportFormValues.quantity) ||
            !sameNumber(transportSubmitted.radius, transportFormValues.radius) ||
            locationChangedSince(transportSubmitted))
    );

    const isWarehouseStale = Boolean(
        warehouseResult && warehouseSubmitted &&
        (warehouseSubmitted.commodity !== warehouseFormValues.commodity ||
            !sameNumber(warehouseSubmitted.quantity, warehouseFormValues.quantity) ||
            !sameNumber(warehouseSubmitted.radius, warehouseFormValues.radius) ||
            !sameNumber(warehouseSubmitted.days, warehouseFormValues.days) ||
            locationChangedSince(warehouseSubmitted))
    );

    const handleLocationChange = (newLocation) => {
        setFarmerLocation(newLocation);
    };

    const handleLoadNearbyMandis = async () => {
        if (!farmerLocation?.latitude || !farmerLocation?.longitude) {
            notify("Set your farm location first to discover nearby mandis.", "error");
            return;
        }
        setNearbyLoading(true);
        try {
            const data = await getNearbyMandis(farmerLocation.latitude, farmerLocation.longitude, submittedSearch?.radius || 100);
            const list = Array.isArray(data) ? data : [];
            setNearbyMandis(list);
            notify(list.length ? `Found ${list.length} nearby mandis.` : "No mandis found within 100 km.", list.length ? "success" : "info");
        } catch (err) {
            notify(describeApiError(err, { fallback: "Could not load nearby mandis." }), "error");
        } finally {
            setNearbyLoading(false);
        }
    };

    const handleRecommendationSearch = async (searchParams) => {
        const currentReqId = ++searchRequestIdRef.current;
        setLoading(true);
        setError("");
        setRouteError("");
        setRoute(null);
        setSelectedMandi(null);
        setSubmittedSearch({ ...searchParams, farmerLocation: { ...farmerLocation } });
        try {
            const data = await getRecommendations(searchParams);
            if (currentReqId === searchRequestIdRef.current) {
                const results = Array.isArray(data) ? data : [];
                setRecommendations(results);
                setHasSearched(true);
                if (results.length > 0) {
                    setSelectedMandi(results.find((m) => m.recommended) || results[0]);
                    notify(`Compared ${results.length} mandis by estimated net revenue.`);
                }
            }
        } catch (err) {
            if (currentReqId === searchRequestIdRef.current) {
                setError(describeApiError(err, {
                    400: (m) => m || "Invalid search parameters. Please review your inputs.",
                    404: (m) => m || "No market data found for the selected commodity parameters.",
                    502: "The distance routing service is temporarily unavailable. Please retry shortly.",
                    503: "The distance routing service is temporarily unavailable. Please retry shortly.",
                    timeout: "The request timed out while calculating road distances. Please try again with a smaller search radius.",
                    fallback: "Unable to fetch mandi recommendations. Please try again."
                }));
                setRecommendations([]);
                setHasSearched(true);
            }
        } finally {
            if (currentReqId === searchRequestIdRef.current) {
                setLoading(false);
            }
        }
    };

    const handleViewRoute = async (mandi) => {
        if (!mandi?.mandiId) return;
        setSelectedMandi(mandi);
        setRouteError("");
        const coords = submittedSearch
            ? { latitude: submittedSearch.latitude, longitude: submittedSearch.longitude }
            : farmerLocation;
        if (!coords?.latitude || !coords?.longitude) {
            setRouteError("Farmer location is required to calculate the driving route.");
            return;
        }
        const currentRouteReqId = ++routeRequestIdRef.current;
        setRouteLoading(true);
        try {
            const routeData = await getMandiRoute(mandi.mandiId, coords.latitude, coords.longitude);
            if (currentRouteReqId === routeRequestIdRef.current) {
                setRoute({ ...routeData, marketName: mandi.marketName, mandiId: mandi.mandiId });
            }
        } catch (err) {
            if (currentRouteReqId === routeRequestIdRef.current) {
                setRouteError(err.response?.data?.message ||
                    `Could not load road route to ${mandi.marketName} Mandi. The routing engine may be temporarily unreachable.`);
            }
        } finally {
            if (currentRouteReqId === routeRequestIdRef.current) {
                setRouteLoading(false);
            }
        }
    };

    const handleClearRoute = () => {
        setRoute(null);
        setRouteError("");
    };

    const focusMandi = (mandi) => {
        if (String(selectedMandi?.mandiId) === String(mandi.mandiId)) return;
        setSelectedMandi(mandi);
        handleClearRoute();
    };

    const quantityFor = (mandi) =>
        mandi?.quantity !== undefined && mandi?.quantity !== null
            ? String(mandi.quantity)
            : submittedSearch?.quantity ? String(submittedSearch.quantity) : "";

    const openForecastFromMandi = (mandi) => {
        if (!mandi) return;
        ensureMandiAvailable(mandi);
        focusMandi(mandi);
        setForecastFormValues((prev) => ({
            mandiId: String(mandi.mandiId || ""),
            commodity: mandi.commodity || prev.commodity,
            variety: mandi.variety || "",
            days: prev.days || 7
        }));
        setForecastError("");
        setForecastErrorDetail("");
        navigate("forecast");
    };

    const openSellWaitFromMandi = (mandi) => {
        if (!mandi) return;
        ensureMandiAvailable(mandi);
        focusMandi(mandi);
        setSellWaitFormValues((prev) => ({
            ...prev,
            mandiId: String(mandi.mandiId || ""),
            commodity: mandi.commodity || prev.commodity,
            variety: mandi.variety || "",
            quantity: quantityFor(mandi) || prev.quantity
        }));
        setSellWaitError("");
        navigate("sell-wait");
    };

    const openTransportFromMandi = (mandi) => {
        if (!mandi) return;
        ensureMandiAvailable(mandi);
        focusMandi(mandi);
        setTransportFormValues((prev) => ({
            ...prev,
            mandiId: String(mandi.mandiId || ""),
            quantity: quantityFor(mandi) || prev.quantity
        }));
        navigate("transport");
    };

    const openWarehousesFrom = (ctx) => {
        setWarehouseFormValues((prev) => ({
            ...prev,
            commodity: ctx?.commodity || prev.commodity,
            quantity: (ctx?.quantity ? String(ctx.quantity) : "") || quantityFor(null) || prev.quantity,
            days: ctx?.days ? Number(ctx.days) : prev.days
        }));
        navigate("warehousing");
    };

    const handleForecastSubmit = async (params) => {
        const currentReqId = ++forecastRequestIdRef.current;
        setForecastLoading(true);
        setForecastError("");
        setForecastErrorDetail("");
        setForecastResult(null);
        setForecastSubmittedValues({ ...params });
        try {
            const data = await getForecast(params);
            if (currentReqId === forecastRequestIdRef.current) {
                setForecastResult(data);
                notify(`${data.forecastDays}-day forecast ready for ${data.marketName}.`);
            }
        } catch (err) {
            if (currentReqId === forecastRequestIdRef.current) {
                if (err.response?.status === 422) {
                    setForecastError("Not enough recent historical price data is available for this crop at the selected mandi.");
                    setForecastErrorDetail(err.response?.data?.message || "");
                } else {
                    setForecastError(describeApiError(err, {
                        400: (m) => m || "Invalid forecast request parameters. Please check your inputs.",
                        404: (m) => m || "Selected mandi or commodity was not found.",
                        500: "The forecasting service is currently unavailable. Please try again later.",
                        503: "The forecasting service is currently unavailable. Please try again later.",
                        fallback: "Unable to generate price forecast. Please try again."
                    }));
                }
            }
        } finally {
            if (currentReqId === forecastRequestIdRef.current) {
                setForecastLoading(false);
            }
        }
    };

    const openSellWaitFromForecast = (ctx) => {
        if (!ctx) return;
        ensureMandiAvailable(ctx);
        setSellWaitFormValues((prev) => ({
            ...prev,
            mandiId: String(ctx.mandiId || ""),
            commodity: ctx.commodity || "",
            variety: ctx.variety || "",
            quantity: prev.quantity || (submittedSearch?.quantity ? String(submittedSearch.quantity) : "")
        }));
        setSellWaitError("");
        navigate("sell-wait");
    };

    const handleSellWaitSubmit = async (payload) => {
        const currentReqId = ++sellWaitRequestIdRef.current;
        setSellWaitLoading(true);
        setSellWaitError("");
        setSellWaitResult(null);
        setSellWaitSubmittedValues({ ...payload });
        try {
            const data = await getSellWaitRecommendation(payload);
            if (currentReqId === sellWaitRequestIdRef.current) {
                setSellWaitResult(data);
                notify("Sell-or-Wait evaluation complete.");
            }
        } catch (err) {
            if (currentReqId === sellWaitRequestIdRef.current) {
                setSellWaitError(describeApiError(err, {
                    400: (m) => m || "Invalid input values. Please check quantity, storage cost, and duration.",
                    404: (m) => m || "Selected mandi or commodity was not found.",
                    422: (m) => m || "Not enough recent historical price data is available to evaluate Sell-or-Wait.",
                    500: "The Sell-or-Wait service is temporarily unavailable. Please try again later.",
                    503: "The Sell-or-Wait service is temporarily unavailable. Please try again later.",
                    fallback: "Unable to evaluate Sell-or-Wait decision. Please try again."
                }));
            }
        } finally {
            if (currentReqId === sellWaitRequestIdRef.current) {
                setSellWaitLoading(false);
            }
        }
    };

    const handleTransportSearch = async (params) => {
        const currentReqId = ++transportRequestIdRef.current;
        setTransportLoading(true);
        setTransportError("");
        setTransportResult(null);
        setTransportSubmitted({ ...params });
        try {
            const data = await getTransportOptions(params);
            if (currentReqId === transportRequestIdRef.current) {
                setTransportResult(data);
                const count = data.options?.length || 0;
                notify(count ? `Found ${count} transport options.` : "No transport providers found in this radius.", count ? "success" : "info");
            }
        } catch (err) {
            if (currentReqId === transportRequestIdRef.current) {
                setTransportError(describeApiError(err, {
                    404: (m) => m || "Selected mandi was not found.",
                    502: "The road distance service is temporarily unavailable. Please retry shortly.",
                    503: "The road distance service is temporarily unavailable. Please retry shortly.",
                    fallback: "Unable to load transport options. Please try again."
                }));
            }
        } finally {
            if (currentReqId === transportRequestIdRef.current) {
                setTransportLoading(false);
            }
        }
    };

    const applyTransportEstimate = (option) => {
        if (!option || !transportResult || !transportSubmitted) return;
        setTransportSelection({
            mandiId: transportResult.mandiId,
            marketName: transportResult.marketName,
            providerId: option.providerId,
            providerName: option.providerName,
            vehicleType: option.vehicleType,
            requiredTrips: option.requiredTrips,
            estimatedCost: Number(option.estimatedCost),
            quantity: Number(transportSubmitted.quantity),
            latitude: Number(transportSubmitted.latitude),
            longitude: Number(transportSubmitted.longitude)
        });
        notify(`Using ${option.providerName}'s estimate for ${transportResult.marketName} Mandi.`);
    };

    const clearTransportSelection = () => {
        setTransportSelection(null);
        notify("Transport estimate removed. Default round-trip estimate restored.", "info");
    };

    // A selected estimate only applies to the same mandi, quantity and farmer location
    const transportSelectionFor = (mandi) => {
        if (!transportSelection || !mandi || !submittedSearch) return null;
        const matches =
            String(transportSelection.mandiId) === String(mandi.mandiId) &&
            sameNumber(transportSelection.quantity, mandi.quantity) &&
            sameNumber(transportSelection.latitude, submittedSearch.latitude) &&
            sameNumber(transportSelection.longitude, submittedSearch.longitude);
        return matches ? transportSelection : null;
    };

    const handleWarehouseSearch = async (params, { silent = false } = {}) => {
        const currentReqId = ++warehouseRequestIdRef.current;
        setWarehouseLoading(true);
        setWarehouseError("");
        setWarehouseSubmitted({ ...params });
        try {
            const data = await getNearbyWarehouses(params);
            if (currentReqId === warehouseRequestIdRef.current) {
                setWarehouseResult(data);
                const count = data.warehouses?.length || 0;
                if (!silent) {
                    notify(count ? `Found ${count} compatible warehouses.` : "No compatible warehouses found in this radius.", count ? "success" : "info");
                }
            }
        } catch (err) {
            if (currentReqId === warehouseRequestIdRef.current) {
                setWarehouseResult(null);
                setWarehouseError(describeApiError(err, {
                    404: (m) => m || "Selected commodity was not found.",
                    fallback: "Unable to load warehouses. Please try again."
                }));
            }
        } finally {
            if (currentReqId === warehouseRequestIdRef.current) {
                setWarehouseLoading(false);
            }
        }
    };

    const applyStorageCostToSellWait = (warehouse) => {
        if (!warehouse || !warehouseResult) return;
        const commodity = warehouseResult.commodity;
        setSellWaitFormValues((prev) => ({
            ...prev,
            mandiId: prev.mandiId || (selectedMandi?.commodity === commodity ? String(selectedMandi.mandiId) : ""),
            commodity,
            variety: prev.commodity === commodity && prev.variety
                ? prev.variety
                : submittedSearch?.commodity === commodity ? submittedSearch.variety || "" : "",
            quantity: String(warehouseResult.quantity),
            dailyStorageCost: String(Number(warehouse.dailyStorageCost)),
            days: Math.min(7, Math.max(1, Number(prev.days) || 7))
        }));
        setStorageCostSource({
            warehouseName: warehouse.warehouseName,
            dailyStorageCost: String(Number(warehouse.dailyStorageCost)),
            storageRate: warehouse.storageRate,
            quantity: Number(warehouseResult.quantity)
        });
        notify(`Daily storage cost of ₹${Number(warehouse.dailyStorageCost).toLocaleString("en-IN")} applied to Sell-or-Wait.`);
        navigate("sell-wait");
    };

    const value = {
        farmerLocation, handleLocationChange,
        recommendations, nearbyMandis, nearbyLoading, hasSearched, submittedSearch,
        selectedMandi, setSelectedMandi, route, loading, routeLoading, error, routeError,
        availableMandis, handleLoadNearbyMandis, handleRecommendationSearch,
        handleViewRoute, handleClearRoute,
        openForecastFromMandi, openSellWaitFromMandi, openTransportFromMandi, openWarehousesFrom,
        forecastFormValues, setForecastFormValues, forecastSubmittedValues, forecastResult,
        forecastLoading, forecastError, forecastErrorDetail, isForecastStale, handleForecastSubmit,
        openSellWaitFromForecast,
        sellWaitFormValues, setSellWaitFormValues, sellWaitSubmittedValues, sellWaitResult,
        sellWaitLoading, sellWaitError, isSellWaitStale, handleSellWaitSubmit, storageCostSource,
        transportFormValues, setTransportFormValues, transportSubmitted, transportResult,
        transportLoading, transportError, isTransportStale, handleTransportSearch,
        transportSelection, applyTransportEstimate, clearTransportSelection, transportSelectionFor,
        warehouseFormValues, setWarehouseFormValues, warehouseSubmitted, warehouseResult,
        warehouseLoading, warehouseError, isWarehouseStale, handleWarehouseSearch,
        applyStorageCostToSellWait,
        toasts, notify, dismissToast
    };

    return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export function useAppState() {
    const ctx = useContext(AppStateContext);
    if (!ctx) {
        throw new Error("useAppState must be used inside AppStateProvider");
    }
    return ctx;
}
