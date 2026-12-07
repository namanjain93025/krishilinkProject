/**
 * Utility formatters for Smart Mandi frontend
 */

/**
 * Format numeric value as Indian Rupee (INR) currency string
 * e.g., 51320 -> "₹51,320.00"
 */
export const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || isNaN(Number(amount))) {
        return "₹0.00";
    }
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(Number(amount));
};

/**
 * Format road distance in kilometres with 1 decimal place
 * e.g., 38.5005 -> "38.5 km"
 */
export const formatDistance = (km) => {
    if (km === null || km === undefined || isNaN(Number(km))) {
        return "N/A";
    }
    return `${Number(km).toFixed(1)} km`;
};

/**
 * Format travel duration in minutes into a human-readable string
 * e.g., 46.0 -> "46 mins", 125 -> "2h 5m"
 */
export const formatDuration = (minutes) => {
    if (minutes === null || minutes === undefined || isNaN(Number(minutes))) {
        return "N/A";
    }
    const totalMins = Math.round(Number(minutes));
    if (totalMins < 60) {
        return `${totalMins} min${totalMins === 1 ? "" : "s"}`;
    }
    const hours = Math.floor(totalMins / 60);
    const remainingMins = totalMins % 60;
    return remainingMins > 0 ? `${hours}h ${remainingMins}m` : `${hours}h`;
};

/**
 * Format arrival date from backend (YYYY-MM-DD) into readable date
 * e.g., "2026-11-27" -> "27 Nov 2026"
 */
export const formatDate = (dateStr) => {
    if (!dateStr) return "Unknown Date";
    try {
        const parts = String(dateStr).split("-");
        if (parts.length === 3) {
            const date = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
            if (!isNaN(date.getTime())) {
                return date.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC"
                });
            }
        }
        return String(dateStr);
    } catch {
        return String(dateStr);
    }
};

/**
 * Format general numbers with commas and decimals
 */
export const formatNumber = (val, maxDecimals = 2) => {
    if (val === null || val === undefined || isNaN(Number(val))) {
        return "0";
    }
    return new Intl.NumberFormat("en-IN", {
        maximumFractionDigits: maxDecimals
    }).format(Number(val));
};

/**
 * Format nullable currency without converting null/undefined to zero
 */
export const formatNullableCurrency = (amount, fallback = "Not available") => {
    if (amount === null || amount === undefined || amount === "" || isNaN(Number(amount))) {
        return fallback;
    }
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(Number(amount));
};

/**
 * Format signed percentage change (e.g. +3.45% or -1.20%)
 */
export const formatSignedPercent = (val, fallback = "Not available") => {
    if (val === null || val === undefined || val === "" || isNaN(Number(val))) {
        return fallback;
    }
    const num = Number(val);
    if (!isFinite(num)) return fallback;
    const sign = num > 0 ? "+" : "";
    return `${sign}${num.toFixed(2)}%`;
};

/**
 * Format YYYY-MM-DD into short readable date for chart axes (e.g., "27 Nov")
 */
export const formatShortDate = (dateStr) => {
    if (!dateStr) return "";
    try {
        const parts = String(dateStr).split("-");
        if (parts.length === 3) {
            const date = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
            if (!isNaN(date.getTime())) {
                return date.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    timeZone: "UTC"
                });
            }
        }
        return String(dateStr);
    } catch {
        return String(dateStr);
    }
};

/**
 * Map backend forecasting model identifiers to human-readable labels
 */
export const formatModelName = (model) => {
    if (!model) return "Not available";
    const map = {
        LINEAR_REGRESSION: "Linear Regression",
        MOVING_AVERAGE: "Moving Average"
    };
    return map[model] || String(model).replace(/_/g, " ");
};
