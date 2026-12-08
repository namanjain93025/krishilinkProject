import { AlertCircle, Warehouse, CheckCircle2 } from "lucide-react";
import PageHeader from "../components/PageHeader";
import SelectionBar from "../components/SelectionBar";
import SellWaitForm from "../components/SellWaitForm";
import SellWaitResult from "../components/SellWaitResult";
import Skeleton from "../components/Skeleton";
import ErrorMessage from "../components/ErrorMessage";
import { useAppState } from "../context/AppState";
import farmersImage from "../assets/images/farmers.jpg";

function SellWaitPage() {
    const s = useAppState();
    const storageFromWarehouse = s.storageCostSource &&
        String(s.storageCostSource.dailyStorageCost) === String(s.sellWaitFormValues.dailyStorageCost);
    const quoteQuantityChanged = storageFromWarehouse &&
        Number(s.storageCostSource.quantity) !== Number(s.sellWaitFormValues.quantity);
    const storageApplied = storageFromWarehouse && !quoteQuantityChanged;

    return (
        <>
            <PageHeader
                route="sell-wait"
                title="Sell or Wait"
                description="Compare selling today with waiting up to 7 days, after storage costs, using the price forecast for your mandi."
                image={farmersImage}
            >
                <SelectionBar />
            </PageHeader>

            <div className="page-body">
                <div className="section-container">
                    <div className="panel">
                        {quoteQuantityChanged ? (
                            <div className="inline-alert warning mb-4" role="status">
                                <AlertCircle size={16} aria-hidden="true" />
                                <span>
                                    The daily storage cost of ₹{Number(s.storageCostSource.dailyStorageCost).toLocaleString("en-IN")} was quoted for {s.storageCostSource.quantity} qtl at <strong>{s.storageCostSource.warehouseName}</strong>, not {s.sellWaitFormValues.quantity || 0} qtl.
                                </span>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline"
                                    onClick={() => s.openWarehousesFrom({ commodity: s.sellWaitFormValues.commodity, quantity: s.sellWaitFormValues.quantity })}
                                >
                                    Get storage costs for the new quantity
                                </button>
                            </div>
                        ) : storageApplied ? (
                            <div className="inline-alert success mb-4" role="status">
                                <CheckCircle2 size={16} aria-hidden="true" />
                                <span>
                                    Daily storage cost of <strong>₹{Number(s.storageCostSource.dailyStorageCost).toLocaleString("en-IN")}</strong> comes from <strong>{s.storageCostSource.warehouseName}</strong> (₹{Number(s.storageCostSource.storageRate).toLocaleString("en-IN")} per quintal per day).
                                </span>
                            </div>
                        ) : (
                            <div className="inline-alert info mb-4" role="status">
                                <Warehouse size={16} aria-hidden="true" />
                                <span>Not sure what storage costs? </span>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline"
                                    onClick={() => s.openWarehousesFrom({ commodity: s.sellWaitFormValues.commodity, quantity: s.sellWaitFormValues.quantity })}
                                >
                                    Find warehouses and storage rates
                                </button>
                            </div>
                        )}
                        <SellWaitForm
                            availableMandis={s.availableMandis}
                            farmerLocation={s.farmerLocation}
                            onLoadNearbyMandis={s.handleLoadNearbyMandis}
                            nearbyLoading={s.nearbyLoading}
                            values={s.sellWaitFormValues}
                            onChangeValues={s.setSellWaitFormValues}
                            onSubmit={s.handleSellWaitSubmit}
                            isLoading={s.sellWaitLoading}
                        />
                    </div>

                    <div className="results-area">
                        {s.sellWaitLoading && <Skeleton count={2} variant="wide" label="Comparing revenue today and after waiting" />}

                        {s.sellWaitError && !s.sellWaitLoading && (
                            <ErrorMessage
                                title="Sell-or-Wait Evaluation Error"
                                message={s.sellWaitError}
                                onRetry={() => s.sellWaitSubmittedValues && s.handleSellWaitSubmit(s.sellWaitSubmittedValues)}
                                retryLabel="Retry Evaluation"
                            />
                        )}

                        {s.isSellWaitStale && !s.sellWaitLoading && (
                            <div className="inline-alert warning mb-4" role="status">
                                <AlertCircle size={16} aria-hidden="true" />
                                <span>Inputs changed. Select <strong>Get Selling Recommendation</strong> to update this evaluation.</span>
                            </div>
                        )}

                        {!s.sellWaitLoading && !s.sellWaitResult && !s.sellWaitError && (
                            <div className="hint-card">
                                <AlertCircle size={18} aria-hidden="true" />
                                <span>Fill in the mandi, crop, quantity and daily storage cost, then get a recommendation.</span>
                            </div>
                        )}

                        {!s.sellWaitLoading && s.sellWaitResult && (
                            <div className={`sellwait-results-container ${s.isSellWaitStale ? "is-stale" : ""}`}>
                                <SellWaitResult result={s.sellWaitResult} />
                            </div>
                        )}

                        <div className="section-disclaimer mt-4">
                            <AlertCircle size={15} aria-hidden="true" />
                            <span>Estimates use available mandi prices and the storage cost you enter. Other expenses and market conditions can change actual returns.</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default SellWaitPage;
