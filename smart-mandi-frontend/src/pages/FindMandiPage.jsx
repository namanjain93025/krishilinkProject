import { AlertCircle } from "lucide-react";
import PageHeader from "../components/PageHeader";
import SelectionBar from "../components/SelectionBar";
import LocationSelector from "../components/LocationSelector";
import CropForm from "../components/CropForm";
import RecommendationSummary from "../components/RecommendationSummary";
import RecommendationList from "../components/RecommendationList";
import MandiMap from "../components/MandiMap";
import Skeleton from "../components/Skeleton";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import { useAppState } from "../context/AppState";
import fieldImage from "../assets/images/crop-field.jpg";

function FindMandiPage() {
    const s = useAppState();
    const mapFarmerLocation = s.submittedSearch
        ? { latitude: s.submittedSearch.latitude, longitude: s.submittedSearch.longitude }
        : s.farmerLocation;
    const locationChanged = s.hasSearched && s.submittedSearch && s.farmerLocation &&
        (s.submittedSearch.latitude !== s.farmerLocation.latitude ||
            s.submittedSearch.longitude !== s.farmerLocation.longitude);

    return (
        <>
            <PageHeader
                route="find-mandi"
                title="Find the Best Mandi"
                description="Enter your location and crop. Mandis are ranked by estimated net revenue after round-trip transport."
                image={fieldImage}
            >
                <SelectionBar />
            </PageHeader>

            <div className="page-body">
                <div className="section-container">
                    <div className="panel">
                        <div className="form-sections-stack">
                            <LocationSelector location={s.farmerLocation} onLocationChange={s.handleLocationChange} />
                            <div className="section-divider" />
                            <CropForm
                                farmerLocation={s.farmerLocation}
                                onSubmit={s.handleRecommendationSearch}
                                isLoading={s.loading}
                                initialValues={s.submittedSearch}
                            />
                        </div>
                    </div>

                    <div className="results-area">
                        {s.loading && (
                            <div className="results-two-column-layout">
                                <Skeleton count={3} label="Calculating road distances and net revenue" />
                                <div className="skeleton-map" />
                            </div>
                        )}

                        {s.error && !s.loading && (
                            <ErrorMessage
                                title="Recommendation Error"
                                message={s.error}
                                onRetry={() => s.submittedSearch && s.handleRecommendationSearch(s.submittedSearch)}
                                retryLabel="Retry Search"
                                className="mb-6"
                            />
                        )}

                        {s.routeError && (
                            <ErrorMessage
                                title="Route Calculation Note"
                                message={s.routeError}
                                onRetry={s.selectedMandi ? () => s.handleViewRoute(s.selectedMandi) : null}
                                retryLabel="Retry Route"
                                className="mb-4"
                            />
                        )}

                        {locationChanged && (
                            <div className="inline-alert warning mb-4" role="status">
                                <AlertCircle size={16} aria-hidden="true" />
                                <span>Your location changed since the last search. Search again to update these results.</span>
                            </div>
                        )}

                        {s.hasSearched && !s.loading && !s.error && s.recommendations.length === 0 && <EmptyState />}

                        {!s.hasSearched && !s.loading && (
                            <div className="hint-card">
                                <AlertCircle size={18} aria-hidden="true" />
                                <span>Set your location and crop details above, then select <strong>Find Best Mandis</strong> to compare markets.</span>
                            </div>
                        )}

                        {!s.loading && s.recommendations.length > 0 && (
                            <>
                                <RecommendationSummary recommendations={s.recommendations} submittedSearch={s.submittedSearch} />
                                <div className="results-two-column-layout">
                                    <div className="results-cards-column">
                                        <RecommendationList
                                            recommendations={s.recommendations}
                                            selectedMandi={s.selectedMandi}
                                            isRouteLoading={s.routeLoading}
                                            onViewRoute={s.handleViewRoute}
                                            onSelectMandi={s.setSelectedMandi}
                                            onViewForecast={s.openForecastFromMandi}
                                            onSellWait={s.openSellWaitFromMandi}
                                            onTransport={s.openTransportFromMandi}
                                            onWarehouses={s.openWarehousesFrom}
                                            transportSelectionFor={s.transportSelectionFor}
                                            onClearTransport={s.clearTransportSelection}
                                        />
                                    </div>
                                    <div className="results-map-column">
                                        <div className="sticky-map-wrapper">
                                            <MandiMap
                                                farmerLocation={mapFarmerLocation}
                                                mandis={s.recommendations}
                                                selectedMandi={s.selectedMandi}
                                                route={s.route}
                                                routeLoading={s.routeLoading}
                                                onMapLocationSelect={s.handleLocationChange}
                                                onViewRoute={s.handleViewRoute}
                                                onClearRoute={s.handleClearRoute}
                                                searchRadius={s.submittedSearch ? s.submittedSearch.radius : 100}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

export default FindMandiPage;
