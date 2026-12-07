import { BadgeIndianRupee, TrendingUp, Scale, MapPin, ArrowRight } from "lucide-react";

function HeroSection() {
    const scrollToSection = (sectionId) => {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <section className="hero-section" id="home" aria-labelledby="hero-heading">
            <div className="hero-content">
                <h1 id="hero-heading" className="hero-title">
                    Find the Right Mandi. Sell at the Right Time.
                </h1>
                <p className="hero-subtitle">
                    Compare mandi prices, estimate transportation costs, forecast crop prices and make informed selling decisions.
                </p>

                <div className="hero-cta-group">
                    <button
                        type="button"
                        className="btn btn-primary hero-cta-btn"
                        onClick={() => scrollToSection("find-mandis")}
                    >
                        <MapPin size={18} aria-hidden="true" />
                        <span>Find Best Mandi</span>
                        <ArrowRight size={16} aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className="btn btn-outline hero-cta-btn"
                        onClick={() => scrollToSection("price-forecast")}
                    >
                        <TrendingUp size={18} aria-hidden="true" />
                        <span>Forecast Crop Prices</span>
                    </button>
                </div>

                <div className="hero-feature-cards" aria-label="Platform Capabilities">
                    <div className="hero-feature-card">
                        <div className="hero-card-icon" aria-hidden="true">
                            <BadgeIndianRupee size={20} />
                        </div>
                        <div>
                            <h2 className="hero-card-title">Best Mandi Recommendation</h2>
                            <p className="hero-card-desc">
                                Rank nearby mandis by estimated net revenue after round-trip road transport costs.
                            </p>
                        </div>
                    </div>

                    <div className="hero-feature-card">
                        <div className="hero-card-icon" aria-hidden="true">
                            <TrendingUp size={20} />
                        </div>
                        <div>
                            <h2 className="hero-card-title">Price Forecasting</h2>
                            <p className="hero-card-desc">
                                View 1–7 day statistical price predictions and trends from recent historical mandi data.
                            </p>
                        </div>
                    </div>

                    <div className="hero-feature-card">
                        <div className="hero-card-icon" aria-hidden="true">
                            <Scale size={20} />
                        </div>
                        <div>
                            <h2 className="hero-card-title">Sell-or-Wait Decision</h2>
                            <p className="hero-card-desc">
                                Compare selling today against waiting, factoring in your daily crop storage costs.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default HeroSection;
