import { SearchX, HelpCircle } from "lucide-react";

function EmptyState({
    title = "No suitable mandis found for your selected crop and location.",
    description = "Try increasing the search radius, checking the selected variety and grade, or trying again when newer market prices become available.",
    actionButton = null,
    className = ""
}) {
    return (
        <div className={`empty-state-card ${className}`} role="status">
            <div className="empty-state-icon-wrapper">
                <SearchX className="empty-state-icon" aria-hidden="true" />
            </div>
            <h3 className="empty-state-title">{title}</h3>
            <p className="empty-state-desc">{description}</p>
            <div className="empty-state-tips">
                <div className="empty-state-tip-item">
                    <HelpCircle size={16} aria-hidden="true" />
                    <span>Expand the search radius up to 200–300 km for wider market coverage.</span>
                </div>
                <div className="empty-state-tip-item">
                    <HelpCircle size={16} aria-hidden="true" />
                    <span>Verify that the chosen variety and grade have recent market arrivals.</span>
                </div>
            </div>
            {actionButton && (
                <div className="empty-state-action">
                    {actionButton}
                </div>
            )}
        </div>
    );
}

export default EmptyState;
