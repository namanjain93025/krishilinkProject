import { AlertCircle, RefreshCw } from "lucide-react";

function ErrorMessage({ 
    title = "Something went wrong", 
    message, 
    onRetry, 
    retryLabel = "Try Again",
    className = "" 
}) {
    if (!message) return null;

    return (
        <div 
            className={`error-box ${className}`} 
            role="alert" 
            aria-live="assertive"
        >
            <div className="error-icon-wrapper">
                <AlertCircle className="error-icon" aria-hidden="true" />
            </div>
            <div className="error-content">
                {title && <h4 className="error-title">{title}</h4>}
                <p className="error-message">{message}</p>
                {onRetry && (
                    <button 
                        type="button" 
                        onClick={onRetry} 
                        className="error-retry-btn"
                        aria-label={retryLabel}
                    >
                        <RefreshCw size={14} aria-hidden="true" />
                        <span>{retryLabel}</span>
                    </button>
                )}
            </div>
        </div>
    );
}

export default ErrorMessage;
