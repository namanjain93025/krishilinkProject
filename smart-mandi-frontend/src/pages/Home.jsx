import { useState, useRef, useMemo } from "react";
import { TrendingUp, Scale, AlertCircle } from "lucide-react";
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import LocationSelector from "../components/LocationSelector";
import CropForm from "../components/CropForm";
import RecommendationSummary from "../components/RecommendationSummary";
import RecommendationList from "../components/RecommendationList";
import MandiMap from "../components/MandiMap";
import ForecastForm from "../components/ForecastForm";
import ForecastSummary from "../components/ForecastSummary";
import ForecastChart from "../components/ForecastChart";
import DailyForecastTable from "../components/DailyForecastTable";
import SellWaitForm from "../components/SellWaitForm";
import SellWaitResult from "../components/SellWaitResult";
import HowItWorks from "../components/HowItWorks";
import Footer from "../components/Footer";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import { getRecommendations, getMandiRoute, getNearbyMandis } from "../api/mandiApi";
import { getForecast } from "../api/forecastApi";
import { getSellWaitRecommendation } from "../api/sellWaitApi";

function Home() {
    // Primary State
    const [farmerLocation, setFarmerLocation] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [nearbyMandis, setNearbyMandis] = useState([]);
    const [nearbyLoading, setNearbyLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [submittedSearch, setSubmittedSearch] = useState(null);

    // Selected mandi & route state
    const [selectedMandi, setSelectedMandi] = useState(null);
    const [route, setRoute] = useState(null);

    // Async states for recommendations & route
    const [loading, setLoading] = useState(false);
    const [routeLoading, setRouteLoading] = useState(false);
    const [error, setError] = useState("");
    const [routeError, setRouteError] = useState("");

    // Price Forecast State
    const [forecastFormValues, setForecastFormValues] = useState({
        mandiId: "",
        commodity: "",
        variety: "",
        days: 7
    });
    const [forecastSubmittedValues, setForecastSubmittedValues] = useState(null);
    const [forecastResult, setForecastResult] = useState(null);
    const [forecastLoading, setForecastLoading] = useState(false);
    const [forecastError, setForecastError] = useState("");
    const [forecastErrorDetail, setForecastErrorDetail] = useState("");

    // Sell-or-Wait State
    const [sellWaitFormValues, setSellWaitFormValues] = useState({
        mandiId: "",
        commodity: "",
        variety: "",
        quantity: "",
        dailyStorageCost: "0",
        days: 7
    });
    const [sellWaitSubmittedValues, setSellWaitSubmittedValues] = useState(null);
    const [sellWaitResult, setSellWaitResult] = useState(null);
    const [sellWaitLoading, setSellWaitLoading] = useState(false);
    const [sellWaitError, setSellWaitError] = useState("");

    // Active request cancellation tracking
    const searchRequestIdRef = useRef(0);
    const routeRequestIdRef = useRef(0);
    const forecastRequestIdRef = useRef(0);
    const sellWaitRequestIdRef = useRef(0);

    // Section refs for smooth scrolling
    const resultsRef = useRef(null);
    const forecastSectionRef = useRef(null);
    const sellWaitSectionRef = useRef(null);

    // Deduplicated list of discovered mandis from recommendations and nearby mandis
    const availableMandis = useMemo(() => {
        const map = new Map();
        [...recommendations, ...nearbyMandis].forEach((m) => {
            if (m && m.mandiId && !map.has(String(m.mandiId))) {
                map.set(String(m.mandiId), {
                    mandiId: m.mandiId,
                    marketName: m.marketName,
                    district: m.district,
                    state: m.state
                });
            }
        });
        return Array.from(map.values());
    }, [recommendations, nearbyMandis]);

    // Check if forecast or sell-wait results are stale relative to current form inputs
    const isForecastStale = Boolean(
        forecastResult &&
            forecastSubmittedValues &&
            (String(forecastSubmittedValues.mandiId) !== String(forecastFormValues.mandiId) ||
                forecastSubmittedValues.commodity !== forecastFormValues.commodity ||
                forecastSubmittedValues.variety !== forecastFormValues.variety ||
                Number(forecastSubmittedValues.days) !== Number(forecastFormValues.days))
    );

    const isSellWaitStale = Boolean(
        sellWaitResult &&
            sellWaitSubmittedValues &&
            (String(sellWaitSubmittedValues.mandiId) !== String(sellWaitFormValues.mandiId) ||
                sellWaitSubmittedValues.commodity !== sellWaitFormValues.commodity ||
                sellWaitSubmittedValues.variety !== sellWaitFormValues.variety ||
                String(sellWaitSubmittedValues.quantity) !== String(sellWaitFormValues.quantity) ||
                String(sellWaitSubmittedValues.dailyStorageCost) !== String(sellWaitFormValues.dailyStorageCost) ||
                Number(sellWaitSubmittedValues.days) !== Number(sellWaitFormValues.days))
    );

    // Handle Location Change (from GPS, manual coordinates, or map click)
    const handleLocationChange = (newLocation) => {
        setFarmerLocation(newLocation);
    };

    // Helper: Discover nearby mandis if recommendations haven't been run yet
    const handleLoadNearbyMandis = async () => {
        if (!farmerLocation || !farmerLocation.latitude || !farmerLocation.longitude) {
            return;
        }
        setNearbyLoading(true);
        try {
            const data = await getNearbyMandis(
                farmerLocation.latitude,
                farmerLocation.longitude,
                submittedSearch?.radius || 100
            );
            setNearbyMandis(Array.isArray(data) ? data : []);
        } catch {
            // Silently ignore; user can still search via Find Best Mandi
        } finally {
            setNearbyLoading(false);
        }
    };

    // Handle Recommendation Form Submission
    const handleRecommendationSearch = async (searchParams) => {
        const currentReqId = ++searchRequestIdRef.current;

        setLoading(true);
        setError("");
        setRouteError("");
        setRoute(null);
        setSelectedMandi(null);

        setSubmittedSearch({
            ...searchParams,
            farmerLocation: { ...farmerLocation }
        });

        try {
            const data = await getRecommendations(searchParams);

            if (currentReqId === searchRequestIdRef.current) {
                const results = Array.isArray(data) ? data : [];
                setRecommendations(results);
                setHasSearched(true);

                if (results.length > 0) {
                    const topRec = results.find((m) => m.recommended) || results[0];
                    setSelectedMandi(topRec);
                }

                setTimeout(() => {
                    if (resultsRef.current) {
                        resultsRef.current.scrollIntoView({ behavior: "smooth" });
                    }
                }, 100);
            }
        } catch (err) {
            if (currentReqId === searchRequestIdRef.current) {
                const backendMsg = err.response?.data?.message;
                const status = err.response?.status;

                let userMsg = "Unable to fetch mandi recommendations. Please try again.";
                if (status === 400) {
                    userMsg = backendMsg || "Invalid search parameters. Please review your inputs.";
                } else if (status === 404) {
                    userMsg = backendMsg || "No market data found for the selected commodity parameters.";
                } else if (status === 502 || status === 503) {
                    userMsg = "The distance routing service is temporarily unavailable. Please retry shortly.";
                } else if (err.code === "ECONNABORTED" || err.message?.includes("timeout")) {
                    userMsg = "The request timed out while calculating road distances. Please try again with a smaller search radius.";
                } else if (!err.response) {
                    userMsg = "Cannot connect to the Smart Mandi backend server. Please ensure the backend is running.";
                } else if (backendMsg) {
                    userMsg = backendMsg;
                }

                setError(userMsg);
                setRecommendations([]);
                setHasSearched(true);
            }
        } finally {
            if (currentReqId === searchRequestIdRef.current) {
                setLoading(false);
            }
        }
    };

    // Handle View Route Click
    const handleViewRoute = async (mandi) => {
        if (!mandi || !mandi.mandiId) return;

        setSelectedMandi(mandi);
        setRouteError("");

        const coords = submittedSearch
            ? { latitude: submittedSearch.latitude, longitude: submittedSearch.longitude }
            : farmerLocation;

        if (!coords || !coords.latitude || !coords.longitude) {
            setRouteError("Farmer location is required to calculate the driving route.");
            return;
        }

        const currentRouteReqId = ++routeRequestIdRef.current;
        setRouteLoading(true);

        try {
            const routeData = await getMandiRoute(
                mandi.mandiId,
                coords.latitude,
                coords.longitude
            );

            if (currentRouteReqId === routeRequestIdRef.current) {
                setRoute({
                    ...routeData,
                    marketName: mandi.marketName,
                    mandiId: mandi.mandiId
                });
            }
        } catch (err) {
            if (currentRouteReqId === routeRequestIdRef.current) {
                const msg = err.response?.data?.message ||
                    `Could not load road route to ${mandi.marketName} Mandi. The routing engine may be temporarily unreachable.`;
                setRouteError(msg);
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

    const handleSelectMandi = (mandi) => {
        setSelectedMandi(mandi);
    };

    // Navigate from MandiCard -> Price Forecast
    const handleOpenForecastFromMandi = (mandi) => {
        if (!mandi) return;
        setForecastFormValues({
            mandiId: String(mandi.mandiId || ""),
            commodity: mandi.commodity || "",
            variety: mandi.variety || "",
            days: forecastFormValues.days || 7
        });
        setForecastError("");
        setForecastErrorDetail("");
        setTimeout(() => {
            forecastSectionRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 60);
    };

    // Navigate from MandiCard -> Sell or Wait
    const handleOpenSellWaitFromMandi = (mandi) => {
        if (!mandi) return;
        setSellWaitFormValues((prev) => ({
            ...prev,
            mandiId: String(mandi.mandiId || ""),
            commodity: mandi.commodity || "",
            variety: mandi.variety || "",
            quantity: mandi.quantity !== undefined && mandi.quantity !== null
                ? String(mandi.quantity)
                : submittedSearch?.quantity
                ? String(submittedSearch.quantity)
                : prev.quantity
        }));
        setSellWaitError("");
        setTimeout(() => {
            sellWaitSectionRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 60);
    };

    // Navigate from ForecastSummary -> Sell or Wait
    const handleOpenSellWaitFromForecast = (ctx) => {
        if (!ctx) return;
        // Ensure mandi is in availableMandis if it came from anywhere
        if (ctx.mandiId && !availableMandis.some((m) => String(m.mandiId) === String(ctx.mandiId))) {
            setNearbyMandis((prev) => [
                ...prev,
                {
                    mandiId: ctx.mandiId,
                    marketName: ctx.marketName,
                    district: ctx.district || "",
                    state: ctx.state || ""
                }
            ]);
        }
        setSellWaitFormValues((prev) => ({
            ...prev,
            mandiId: String(ctx.mandiId || ""),
            commodity: ctx.commodity || "",
            variety: ctx.variety || "",
            quantity: prev.quantity || (submittedSearch?.quantity ? String(submittedSearch.quantity) : "")
        }));
        setSellWaitError("");
        setTimeout(() => {
            sellWaitSectionRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 60);
    };

    // Handle Price Forecast Submission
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
            }
        } catch (err) {
            if (currentReqId === forecastRequestIdRef.current) {
                const status = err.response?.status;
                const backendMsg = err.response?.data?.message;

                if (status === 422) {
                    setForecastError(
                        "Not enough recent historical price data is available for this crop at the selected mandi."
                    );
                    setForecastErrorDetail(backendMsg || "");
                } else if (status === 400) {
                    setForecastError(backendMsg || "Invalid forecast request parameters. Please check your inputs.");
                } else if (status === 404) {
                    setForecastError(backendMsg || "Selected mandi or commodity was not found.");
                } else if (status === 500 || status === 503) {
                    setForecastError("The forecasting service is currently unavailable. Please try again later.");
                } else if (err.code === "ECONNABORTED" || err.message?.includes("timeout")) {
                    setForecastError("The forecast request timed out. Please try again.");
                } else if (!err.response) {
                    setForecastError("Cannot connect to the Smart Mandi backend server. Please ensure the backend is running.");
                } else {
                    setForecastError(backendMsg || "Unable to generate price forecast. Please try again.");
                }
            }
        } finally {
            if (currentReqId === forecastRequestIdRef.current) {
                setForecastLoading(false);
            }
        }
    };

    // Handle Sell-or-Wait Submission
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
            }
        } catch (err) {
            if (currentReqId === sellWaitRequestIdRef.current) {
                const status = err.response?.status;
                const backendMsg = err.response?.data?.message;

                if (status === 400) {
                    setSellWaitError(backendMsg || "Invalid input values. Please check quantity, storage cost, and duration.");
                } else if (status === 404) {
                    setSellWaitError(backendMsg || "Selected mandi or commodity was not found.");
                } else if (status === 422) {
                    setSellWaitError(
                        backendMsg || "Not enough recent historical price data is available to evaluate Sell-or-Wait."
                    );
                } else if (status === 500 || status === 503) {
                    setSellWaitError("The Sell-or-Wait service is temporarily unavailable. Please try again later.");
                } else if (err.code === "ECONNABORTED" || err.message?.includes("timeout")) {
                    setSellWaitError("The Sell-or-Wait request timed out. Please try again.");
                } else if (!err.response) {
                    setSellWaitError("Cannot connect to the Smart Mandi backend server. Please ensure the backend is running.");
                } else {
                    setSellWaitError(backendMsg || "Unable to evaluate Sell-or-Wait decision. Please try again.");
                }
            }
        } finally {
            if (currentReqId === sellWaitRequestIdRef.current) {
                setSellWaitLoading(false);
            }
        }
    };

    return (
        <div className="app-layout">
            <Navbar />

            <main id="main-content" className="app-main-content">
                <HeroSection />

                {/* Module 1: Find Best Mandi */}
                <section className="form-card-section" id="find-mandis" aria-label="Recommendation Search Form">
                    <div className="dashboard-container">
                        <div className="card form-main-card">
                            <h2 className="card-section-heading">1. Find Best Mandi</h2>
                            <p className="card-section-subheading">
                                Input your location, crop details, and transport rate to discover markets that yield the highest net earnings.
                            </p>

                            <div className="form-sections-stack">
                                <LocationSelector
                                    location={farmerLocation}
                                    onLocationChange={handleLocationChange}
                                />

                                <div className="section-divider" />

                                <CropForm
                                    farmerLocation={farmerLocation}
                                    onSubmit={handleRecommendationSearch}
                                    isLoading={loading}
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Recommendations & Map Display Section */}
                <section className="results-section" ref={resultsRef} aria-label="Recommendation Results">
                    <div className="dashboard-container">
                        {loading && (
                            <div className="search-loading-wrapper">
                                <Loader
                                    message="Calculating road distances and estimated net returns from nearby mandis..."
                                    className="main-search-loader"
                                />
                            </div>
                        )}

                        {error && !loading && (
                            <ErrorMessage
                                title="Recommendation Error"
                                message={error}
                                onRetry={() => {
                                    if (submittedSearch) {
                                        handleRecommendationSearch(submittedSearch);
                                    }
                                }}
                                retryLabel="Retry Search"
                                className="mb-6"
                            />
                        )}

                        {routeError && (
                            <ErrorMessage
                                title="Route Calculation Note"
                                message={routeError}
                                onRetry={selectedMandi ? () => handleViewRoute(selectedMandi) : null}
                                retryLabel="Retry Route"
                                className="mb-4"
                            />
                        )}

                        {hasSearched && submittedSearch && farmerLocation &&
                            (submittedSearch.latitude !== farmerLocation.latitude ||
                             submittedSearch.longitude !== farmerLocation.longitude) && (
                            <div className="inline-alert info mb-4" role="status">
                                <span>
                                    You have updated your location since your last search. Submit the form again to re-calculate recommendations for your new coordinates.
                                </span>
                            </div>
                        )}

                        {hasSearched && !loading && !error && recommendations.length === 0 && (
                            <EmptyState />
                        )}

                        {!loading && recommendations.length > 0 && (
                            <>
                                <RecommendationSummary
                                    recommendations={recommendations}
                                    submittedSearch={submittedSearch}
                                />

                                <div className="results-two-column-layout">
                                    <div className="results-cards-column">
                                        <RecommendationList
                                            recommendations={recommendations}
                                            selectedMandi={selectedMandi}
                                            isRouteLoading={routeLoading}
                                            onViewRoute={handleViewRoute}
                                            onSelectMandi={handleSelectMandi}
                                            onViewForecast={handleOpenForecastFromMandi}
                                            onSellWait={handleOpenSellWaitFromMandi}
                                        />
                                    </div>

                                    <div className="results-map-column">
                                        <div className="sticky-map-wrapper">
                                            <MandiMap
                                                farmerLocation={submittedSearch ? {
                                                    latitude: submittedSearch.latitude,
                                                    longitude: submittedSearch.longitude
                                                } : farmerLocation}
                                                mandis={recommendations}
                                                selectedMandi={selectedMandi}
                                                route={route}
                                                routeLoading={routeLoading}
                                                onMapLocationSelect={handleLocationChange}
                                                onViewRoute={handleViewRoute}
                                                onClearRoute={handleClearRoute}
                                                searchRadius={submittedSearch ? submittedSearch.radius : 100}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </section>

                {/* Module 2: Price Forecast Section */}
                <section
                    className="module-section"
                    id="price-forecast"
                    ref={forecastSectionRef}
                    aria-labelledby="forecast-section-heading"
                >
                    <div className="dashboard-container">
                        <div className="card form-main-card">
                            <div className="module-heading-row">
                                <TrendingUp size={22} className="module-heading-icon" aria-hidden="true" />
                                <h2 id="forecast-section-heading" className="card-section-heading">
                                    2. Price Forecast (1–7 Days)
                                </h2>
                            </div>
                            <p className="card-section-subheading">
                                Generate statistical commodity price forecasts for a selected mandi, commodity, and variety using recent historical prices.
                            </p>

                            <ForecastForm
                                availableMandis={availableMandis}
                                farmerLocation={farmerLocation}
                                onLoadNearbyMandis={handleLoadNearbyMandis}
                                nearbyLoading={nearbyLoading}
                                values={forecastFormValues}
                                onChangeValues={setForecastFormValues}
                                onSubmit={handleForecastSubmit}
                                isLoading={forecastLoading}
                            />

                            {forecastLoading && (
                                <div className="search-loading-wrapper mt-4">
                                    <Loader message="Analyzing historical prices and generating 1–7 day forecast..." />
                                </div>
                            )}

                            {forecastError && !forecastLoading && (
                                <div className="mt-4">
                                    <ErrorMessage
                                        title="Price Forecast Unavailable"
                                        message={
                                            forecastErrorDetail
                                                ? `${forecastError} (${forecastErrorDetail})`
                                                : forecastError
                                        }
                                        onRetry={() => {
                                            if (forecastSubmittedValues) {
                                                handleForecastSubmit(forecastSubmittedValues);
                                            }
                                        }}
                                        retryLabel="Retry Forecast"
                                    />
                                    <p className="error-guidance-text">
                                        Try selecting a different mandi, commodity, or variety above.
                                    </p>
                                </div>
                            )}

                            {isForecastStale && !forecastLoading && (
                                <div className="inline-alert warning mt-4" role="status">
                                    <span>
                                        Forecast inputs have changed. Click <strong>Generate Forecast</strong> to update these results.
                                    </span>
                                </div>
                            )}

                            {!forecastLoading && forecastResult && (
                                <div className="forecast-results-container mt-4">
                                    <ForecastSummary
                                        forecast={forecastResult}
                                        onOpenSellWait={handleOpenSellWaitFromForecast}
                                    />
                                    <ForecastChart forecast={forecastResult} />
                                    <DailyForecastTable forecast={forecastResult} />
                                </div>
                            )}

                            <div className="section-disclaimer mt-4">
                                <AlertCircle size={15} aria-hidden="true" />
                                <span>
                                    Price forecasts are statistical estimates based on available historical mandi prices. Actual market prices may vary.
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Module 3: Sell-or-Wait Section */}
                <section
                    className="module-section"
                    id="sell-wait"
                    ref={sellWaitSectionRef}
                    aria-labelledby="sellwait-section-heading"
                >
                    <div className="dashboard-container">
                        <div className="card form-main-card">
                            <div className="module-heading-row">
                                <Scale size={22} className="module-heading-icon" aria-hidden="true" />
                                <h2 id="sellwait-section-heading" className="card-section-heading">
                                    3. Sell or Wait Decision
                                </h2>
                            </div>
                            <p className="card-section-subheading">
                                Evaluate whether selling today or waiting up to 7 days yields a better net return after accounting for your daily crop storage cost.
                            </p>

                            <SellWaitForm
                                availableMandis={availableMandis}
                                farmerLocation={farmerLocation}
                                onLoadNearbyMandis={handleLoadNearbyMandis}
                                nearbyLoading={nearbyLoading}
                                values={sellWaitFormValues}
                                onChangeValues={setSellWaitFormValues}
                                onSubmit={handleSellWaitSubmit}
                                isLoading={sellWaitLoading}
                            />

                            {sellWaitLoading && (
                                <div className="search-loading-wrapper mt-4">
                                    <Loader message="Evaluating current revenue against predicted future prices and storage costs..." />
                                </div>
                            )}

                            {sellWaitError && !sellWaitLoading && (
                                <div className="mt-4">
                                    <ErrorMessage
                                        title="Sell-or-Wait Evaluation Error"
                                        message={sellWaitError}
                                        onRetry={() => {
                                            if (sellWaitSubmittedValues) {
                                                handleSellWaitSubmit(sellWaitSubmittedValues);
                                            }
                                        }}
                                        retryLabel="Retry Evaluation"
                                    />
                                </div>
                            )}

                            {isSellWaitStale && !sellWaitLoading && (
                                <div className="inline-alert warning mt-4" role="status">
                                    <span>
                                        Inputs have changed. Click <strong>Get Selling Recommendation</strong> to update this evaluation.
                                    </span>
                                </div>
                            )}

                            {!sellWaitLoading && sellWaitResult && (
                                <div className="sellwait-results-container mt-4">
                                    <SellWaitResult result={sellWaitResult} />
                                </div>
                            )}

                            <div className="section-disclaimer mt-4">
                                <AlertCircle size={15} aria-hidden="true" />
                                <span>
                                    Estimated revenue considers the available mandi prices and specified storage costs. Other expenses and market conditions may affect actual returns.
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                <HowItWorks />
            </main>

            <Footer />
        </div>
    );
}

export default Home;
