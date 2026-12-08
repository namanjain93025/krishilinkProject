function Skeleton({ count = 3, variant = "card", label = "Loading results" }) {
    return (
        <div className={`skeleton-group skeleton-${variant}`} role="status" aria-label={label}>
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="skeleton-card">
                    <div className="skeleton-line w-40" />
                    <div className="skeleton-line w-70" />
                    <div className="skeleton-line w-55" />
                    <div className="skeleton-row">
                        <div className="skeleton-pill" />
                        <div className="skeleton-pill" />
                    </div>
                </div>
            ))}
            <span className="sr-only">{label}</span>
        </div>
    );
}

export default Skeleton;
