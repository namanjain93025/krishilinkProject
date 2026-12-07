import { MapPin, Calculator, TrendingUp, Scale, HelpCircle, AlertTriangle } from "lucide-react";

function HowItWorks() {
    return (
        <section className="how-it-works-section" id="how-it-works" aria-labelledby="how-it-works-title">
            <div className="section-title-wrap">
                <HelpCircle className="section-icon" size={24} aria-hidden="true" />
                <h2 id="how-it-works-title" className="section-main-heading">How Smart Mandi Works</h2>
            </div>
            <p className="section-lead-text">
                An integrated agricultural decision-support workflow combining net revenue optimization, statistical price forecasting, and Sell-or-Wait evaluation.
            </p>

            {/* 4 Steps Grid */}
            <div className="steps-grid">
                <div className="step-card">
                    <div className="step-number" aria-hidden="true">1</div>
                    <div className="step-icon-wrap" aria-hidden="true">
                        <MapPin size={22} />
                    </div>
                    <h3 className="step-heading">Set Location & Crop</h3>
                    <p className="step-text">
                        Detect your GPS position or set coordinates. Choose your commodity, variety, and grade from official market data.
                    </p>
                </div>

                <div className="step-card">
                    <div className="step-number" aria-hidden="true">2</div>
                    <div className="step-icon-wrap" aria-hidden="true">
                        <Calculator size={22} />
                    </div>
                    <h3 className="step-heading">Compare Net Revenue</h3>
                    <p className="step-text">
                        Discover nearby mandis ranked by estimated net earnings after deducting round-trip OSRM road transportation costs.
                    </p>
                </div>

                <div className="step-card">
                    <div className="step-number" aria-hidden="true">3</div>
                    <div className="step-icon-wrap" aria-hidden="true">
                        <TrendingUp size={22} />
                    </div>
                    <h3 className="step-heading">Forecast Crop Prices</h3>
                    <p className="step-text">
                        Inspect 1–7 day price predictions generated from up to 30 days of historical mandi prices using Linear Regression or Moving Average.
                    </p>
                </div>

                <div className="step-card">
                    <div className="step-number" aria-hidden="true">4</div>
                    <div className="step-icon-wrap" aria-hidden="true">
                        <Scale size={22} />
                    </div>
                    <h3 className="step-heading">Decide: Sell or Wait</h3>
                    <p className="step-text">
                        Compare today&apos;s revenue against predicted future net revenue after deducting your daily crop storage costs.
                    </p>
                </div>
            </div>

            {/* Formula & Advisory Box */}
            <div className="formula-advisory-container">
                <div className="formula-box">
                    <h4 className="formula-heading">Decision-Support Methodology</h4>
                    <div className="formula-math">
                        <div className="formula-line">
                            <code>Gross Revenue = Modal Price × Crop Quantity</code>
                        </div>
                        <div className="formula-line">
                            <code>Transport Cost = 2 × Road Distance × Cost Per Km</code>
                        </div>
                        <div className="formula-line highlight">
                            <code>Net Mandi Revenue = Gross Revenue − Transport Cost</code>
                        </div>
                        <div className="formula-line">
                            <code>Future Net Revenue = Predicted Revenue − (Daily Storage Cost × Days)</code>
                        </div>
                    </div>
                    <p className="formula-caption">
                        *Forecasting requires at least 14 distinct historical reporting dates in the last 30 calendar days and compares models by validation Mean Absolute Error (MAE).
                    </p>
                </div>

                <div className="advisory-box">
                    <div className="advisory-title-row">
                        <AlertTriangle className="advisory-icon" size={18} aria-hidden="true" />
                        <h4 className="advisory-heading">Important Farmer Advisory</h4>
                    </div>
                    <ul className="advisory-list">
                        <li>Modal prices are indicative market rates synchronized from AGMARKNET / official market reports.</li>
                        <li>Price forecasts are statistical estimates based on available historical mandi prices; actual market prices may vary.</li>
                        <li>Sell-or-Wait comparisons account for specified storage costs, not spoilage, mandi cess, unloading, or labor expenses.</li>
                        <li>Farmers are advised to verify spot auction conditions before dispatching or holding produce.</li>
                    </ul>
                </div>
            </div>
        </section>
    );
}

export default HowItWorks;
