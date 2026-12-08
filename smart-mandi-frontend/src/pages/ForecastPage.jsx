import { AlertCircle } from "lucide-react";
import PageHeader from "../components/PageHeader";
import SelectionBar from "../components/SelectionBar";
import ForecastForm from "../components/ForecastForm";
import ForecastSummary from "../components/ForecastSummary";
import ForecastChart from "../components/ForecastChart";
import DailyForecastTable from "../components/DailyForecastTable";
import Skeleton from "../components/Skeleton";
import ErrorMessage from "../components/ErrorMessage";
import { useAppState } from "../context/AppState";
import marketImage from "../assets/images/market.jpg";

function ForecastPage() {
    const s = useAppState();

    return (
        <>
            <PageHeader
                route="forecast"
                title="Price Forecast"
                description="Predict mandi prices for up to 7 days using Linear Regression or Moving Average, whichever fits recent history better."
                image={marketImage}
            >
                <SelectionBar />
            </PageHeader>

            <div className="page-body">
                <div className="section-container">
                    <div className="panel">
                        <ForecastForm
                            availableMandis={s.availableMandis}
                            farmerLocation={s.farmerLocation}
                            onLoadNearbyMandis={s.handleLoadNearbyMandis}
                            nearbyLoading={s.nearbyLoading}
                            values={s.forecastFormValues}
                            onChangeValues={s.setForecastFormValues}
                            onSubmit={s.handleForecastSubmit}
                            isLoading={s.forecastLoading}
                        />
                    </div>

                    <div className="results-area">
                        {s.forecastLoading && <Skeleton count={2} variant="wide" label="Analysing historical prices" />}

                        {s.forecastError && !s.forecastLoading && (
                            <>
                                <ErrorMessage
                                    title="Forecast Unavailable"
                                    message={s.forecastError}
                                    onRetry={() => s.forecastSubmittedValues && s.handleForecastSubmit(s.forecastSubmittedValues)}
                                    retryLabel="Retry Forecast"
                                />
                                {s.forecastErrorDetail && <p className="error-guidance-text">{s.forecastErrorDetail}</p>}
                                <p className="error-guidance-text">Try a different mandi, commodity or variety.</p>
                            </>
                        )}

                        {s.isForecastStale && !s.forecastLoading && (
                            <div className="inline-alert warning mb-4" role="status">
                                <AlertCircle size={16} aria-hidden="true" />
                                <span>Inputs changed. Select <strong>Generate Forecast</strong> to update these results.</span>
                            </div>
                        )}

                        {!s.forecastLoading && !s.forecastResult && !s.forecastError && (
                            <div className="hint-card">
                                <AlertCircle size={18} aria-hidden="true" />
                                <span>Choose a mandi, commodity and variety. Use <strong>Forecast</strong> on a mandi card to fill these in automatically.</span>
                            </div>
                        )}

                        {!s.forecastLoading && s.forecastResult && (
                            <div className={`forecast-results-container ${s.isForecastStale ? "is-stale" : ""}`}>
                                <ForecastSummary forecast={s.forecastResult} onOpenSellWait={s.openSellWaitFromForecast} />
                                <ForecastChart forecast={s.forecastResult} />
                                <DailyForecastTable forecast={s.forecastResult} />
                            </div>
                        )}

                        <div className="section-disclaimer mt-4">
                            <AlertCircle size={15} aria-hidden="true" />
                            <span>Forecasts are statistical estimates from recent mandi prices. Actual prices may differ.</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default ForecastPage;
