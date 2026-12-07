import { Award, TrendingUp, Navigation, AlertCircle } from "lucide-react";
import { formatCurrency, formatDistance } from "../utils/formatters";

function RecommendationSummary({ recommendations, submittedSearch }) {
    if (!recommendations || recommendations.length === 0) {
        return null;
    }

    const recommendedMandi = recommendations.find((m) => m.recommended);
    const firstMandi = recommendations[0];
    const secondMandi = recommendations.length > 1 ? recommendations[1] : null;

    let revenueDifference = null;
    if (firstMandi && secondMandi) {
        const diff = Number(firstMandi.netRevenue) - Number(secondMandi.netRevenue);
        if (diff > 0) {
            revenueDifference = diff;
        }
    }

    return (
        <section className="summary-banner" aria-label="Recommendation Summary">
            <div className="summary-header">
                <div className="summary-badge-group">
                    <span className="summary-count-badge">
                        {recommendations.length} {recommendations.length === 1 ? "Mandi Found" : "Mandis Found"}
                    </span>
                    {submittedSearch && (
                        <span className="summary-search-context">
                            For {submittedSearch.quantity} Qtl {submittedSearch.commodity} ({submittedSearch.variety})
                        </span>
                    )}
                </div>
            </div>

            <div className="summary-cards-grid">
                {recommendedMandi ? (
                    <div className="summary-stat-card primary">
                        <div className="stat-icon-wrapper" aria-hidden="true">
                            <Award size={24} className="stat-icon" />
                        </div>
                        <div className="stat-content">
                            <span className="stat-label">Top Recommended Mandi</span>
                            <h4 className="stat-value">{recommendedMandi.marketName}</h4>
                            <span className="stat-subtext">
                                {recommendedMandi.district}, {recommendedMandi.state} • {formatDistance(recommendedMandi.roadDistanceKm)}
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="summary-stat-card neutral">
                        <div className="stat-icon-wrapper" aria-hidden="true">
                            <AlertCircle size={24} className="stat-icon" />
                        </div>
                        <div className="stat-content">
                            <span className="stat-label">Markets Found</span>
                            <h4 className="stat-value">{firstMandi.marketName}</h4>
                            <span className="stat-subtext">No single mandi designated as top recommendation</span>
                        </div>
                    </div>
                )}

                {firstMandi && (
                    <div className="summary-stat-card highlight">
                        <div className="stat-icon-wrapper" aria-hidden="true">
                            <TrendingUp size={24} className="stat-icon" />
                        </div>
                        <div className="stat-content">
                            <span className="stat-label">Highest Estimated Net Revenue</span>
                            <h4 className="stat-value price-green">{formatCurrency(firstMandi.netRevenue)}</h4>
                            <span className="stat-subtext">
                                Modal Price: {formatCurrency(firstMandi.modalPrice)}/Qtl
                            </span>
                        </div>
                    </div>
                )}

                {revenueDifference && (
                    <div className="summary-stat-card difference">
                        <div className="stat-icon-wrapper" aria-hidden="true">
                            <Navigation size={24} className="stat-icon" />
                        </div>
                        <div className="stat-content">
                            <span className="stat-label">Estimated Advantage over #2</span>
                            <h4 className="stat-value text-accent">+{formatCurrency(revenueDifference)}</h4>
                            <span className="stat-subtext">
                                vs {secondMandi.marketName} ({formatDistance(secondMandi.roadDistanceKm)})
                            </span>
                        </div>
                    </div>
                )}
            </div>

            <p className="summary-note">
                <strong>Note:</strong> Estimated Net Revenue = Gross Revenue − Estimated Round-Trip Transportation Cost. Production, handling, and mandi cess fees are not included.
            </p>
        </section>
    );
}

export default RecommendationSummary;
