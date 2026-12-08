import { ArrowRight, MapPinned, TrendingUp, Scale, Truck, Warehouse, Sprout, ShieldCheck, Route } from "lucide-react";
import heroImage from "../assets/images/hero-field.jpg";
import marketImage from "../assets/images/market.jpg";
import farmersImage from "../assets/images/farmers.jpg";

const FEATURES = [
    {
        route: "find-mandi",
        Icon: MapPinned,
        title: "Mandi Recommendation",
        text: "Compare nearby mandis by price, road distance, travel time and round-trip transport cost to see your estimated net revenue."
    },
    {
        route: "forecast",
        Icon: TrendingUp,
        title: "Price Forecast",
        text: "See up to 7 days of predicted prices from Linear Regression or Moving Average models trained on real mandi history."
    },
    {
        route: "sell-wait",
        Icon: Scale,
        title: "Sell-or-Wait Decision",
        text: "Weigh today's revenue against forecast prices minus storage costs before deciding when to sell."
    },
    {
        route: "transport",
        Icon: Truck,
        title: "Transportation",
        text: "Find nearby pickups, mini trucks, tractor trolleys and trucks with trip counts and estimated round-trip costs."
    },
    {
        route: "warehousing",
        Icon: Warehouse,
        title: "Warehousing",
        text: "Find nearby general warehouses and cold storage that accept your crop, with daily and total storage costs."
    }
];

const JOURNEY = [
    { Icon: Sprout, title: "Select crop & location", text: "Choose your commodity, variety, quantity and farm location by GPS, map or coordinates." },
    { Icon: MapPinned, title: "Find the best mandi", text: "Mandis are ranked by estimated net revenue after round-trip transport." },
    { Icon: TrendingUp, title: "Forecast prices", text: "Check whether prices at that mandi are expected to rise, fall or stay stable." },
    { Icon: Scale, title: "Evaluate sell or wait", text: "Compare selling today with waiting, after storage costs." },
    { Icon: Truck, title: "Arrange transport or storage", text: "Compare transporters or warehouses and carry the cost back into your decision." }
];

function Home() {
    return (
        <>
            <section className="home-hero" style={{ "--hero-image": `url(${heroImage})` }}>
                <div className="home-hero-inner">
                    <span className="eyebrow"><Sprout size={14} aria-hidden="true" /> For farmers and farmer groups</span>
                    <h1>Find the Right Market. <span>Sell at the Right Time.</span></h1>
                    <p>
                        Smart Mandi compares nearby mandis using Agmarknet prices and real road distances, forecasts
                        prices for the coming week, and helps you decide whether to sell now or store and wait.
                    </p>
                    <div className="home-hero-actions">
                        <a href="#/find-mandi" className="btn btn-primary btn-lg">
                            Find the Best Mandi <ArrowRight size={18} aria-hidden="true" />
                        </a>
                        <a href="#/forecast" className="btn btn-light btn-lg">
                            <TrendingUp size={18} aria-hidden="true" /> Check Price Forecast
                        </a>
                    </div>
                    <ul className="home-hero-points">
                        <li><Route size={16} aria-hidden="true" /> Road distances from OSRM</li>
                        <li><ShieldCheck size={16} aria-hidden="true" /> Costs calculated on the server</li>
                        <li><TrendingUp size={16} aria-hidden="true" /> Forecasts from real price history</li>
                    </ul>
                </div>
            </section>

            <section className="home-section">
                <div className="section-container">
                    <div className="section-intro">
                        <span className="eyebrow">What you can do</span>
                        <h2>Five tools, one selling decision</h2>
                        <p>Each tool passes your crop, quantity, mandi and location to the next, so you only enter them once.</p>
                    </div>
                    <div className="feature-grid">
                        {FEATURES.map(({ route, Icon, title, text }, i) => (
                            <a key={route} href={`#/${route}`} className="feature-card" style={{ "--i": i }}>
                                <span className="feature-icon"><Icon size={22} aria-hidden="true" /></span>
                                <h3>{title}</h3>
                                <p>{text}</p>
                                <span className="feature-link">Open <ArrowRight size={15} aria-hidden="true" /></span>
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            <section className="home-section home-section-alt" id="how-it-works">
                <div className="section-container">
                    <div className="section-intro">
                        <span className="eyebrow">How it works</span>
                        <h2>From harvest to the right market</h2>
                    </div>
                    <ol className="journey">
                        {JOURNEY.map(({ Icon, title, text }, i) => (
                            <li key={title} className="journey-step">
                                <span className="journey-num">{i + 1}</span>
                                <span className="journey-icon"><Icon size={20} aria-hidden="true" /></span>
                                <h3>{title}</h3>
                                <p>{text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="home-section">
                <div className="section-container split-panel">
                    <div className="split-images">
                        <img src={marketImage} alt="Fresh vegetables arranged at a market stall" loading="lazy" />
                        <img src={farmersImage} alt="Farm workers harvesting crops in a field" loading="lazy" />
                    </div>
                    <div className="split-copy">
                        <span className="eyebrow">Transparent estimates</span>
                        <h2>Know what you take home, not just the mandi price</h2>
                        <ul className="check-list">
                            <li><strong>Net revenue</strong> = mandi modal price × quantity − round-trip transport cost.</li>
                            <li><strong>Transport</strong> = road distance × 2 × rate per km × required trips.</li>
                            <li><strong>Storage</strong> = quantity × rate per quintal per day × days.</li>
                            <li>Forecast charts show only observed prices and model predictions. Nothing is invented.</li>
                        </ul>
                        <a href="#/find-mandi" className="btn btn-primary">
                            Start with your crop <ArrowRight size={16} aria-hidden="true" />
                        </a>
                    </div>
                </div>
            </section>
        </>
    );
}

export default Home;
