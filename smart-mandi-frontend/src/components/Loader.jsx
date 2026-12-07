import { Loader2 } from "lucide-react";

function Loader({ message = "Loading...", size = "default", className = "" }) {
    return (
        <div 
            className={`loader-container ${size === "small" ? "loader-sm" : ""} ${className}`}
            role="status"
            aria-live="polite"
        >
            <Loader2 className="loader-spinner" aria-hidden="true" />
            <span className="loader-text">{message}</span>
        </div>
    );
}

export default Loader;
