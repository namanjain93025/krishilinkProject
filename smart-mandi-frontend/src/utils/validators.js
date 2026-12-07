/**
 * Validation utilities for farmer inputs
 */

/**
 * Validates latitude and longitude coordinates
 * Latitude: -90 to 90
 * Longitude: -180 to 180 (backend accepted range)
 */
export const validateCoordinates = (lat, lng) => {
    const errors = {};

    if (lat === null || lat === undefined || lat === "") {
        errors.latitude = "Latitude is required.";
    } else {
        const numLat = Number(lat);
        if (isNaN(numLat) || !isFinite(numLat)) {
            errors.latitude = "Latitude must be a valid number.";
        } else if (numLat < -90 || numLat > 90) {
            errors.latitude = "Latitude must be between -90 and 90.";
        }
    }

    if (lng === null || lng === undefined || lng === "") {
        errors.longitude = "Longitude is required.";
    } else {
        const numLng = Number(lng);
        if (isNaN(numLng) || !isFinite(numLng)) {
            errors.longitude = "Longitude must be a valid number.";
        } else if (numLng <= -180 || numLng > 180) {
            errors.longitude = "Longitude must be between -180 and 180.";
        }
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Validates the full recommendation search form
 */
export const validateCropForm = ({
    farmerLocation,
    commodity,
    variety,
    grade,
    quantity,
    radius,
    costPerKm
}) => {
    const errors = {};

    // 1. Farmer Location
    if (!farmerLocation || farmerLocation.latitude === null || farmerLocation.longitude === null) {
        errors.location = "Please set your location using GPS, manual coordinates, or map click.";
    } else {
        const coordCheck = validateCoordinates(farmerLocation.latitude, farmerLocation.longitude);
        if (!coordCheck.isValid) {
            errors.location = Object.values(coordCheck.errors).join(" ");
        }
    }

    // 2. Commodity
    if (!commodity || String(commodity).trim() === "") {
        errors.commodity = "Please select a commodity.";
    }

    // 3. Variety
    if (!variety || String(variety).trim() === "") {
        errors.variety = "Please select a variety.";
    }

    // 4. Grade
    if (!grade || String(grade).trim() === "") {
        errors.grade = "Please select a grade.";
    }

    // 5. Quantity (must be > 0)
    if (quantity === null || quantity === undefined || quantity === "") {
        errors.quantity = "Please enter crop quantity in quintals.";
    } else {
        const numQty = Number(quantity);
        if (isNaN(numQty) || !isFinite(numQty)) {
            errors.quantity = "Quantity must be a valid number.";
        } else if (numQty <= 0) {
            errors.quantity = "Quantity must be greater than zero.";
        }
    }

    // 6. Transportation cost (cannot be negative)
    if (costPerKm === null || costPerKm === undefined || costPerKm === "") {
        errors.costPerKm = "Please enter transport cost (₹/km).";
    } else {
        const numCost = Number(costPerKm);
        if (isNaN(numCost) || !isFinite(numCost)) {
            errors.costPerKm = "Transport cost must be a valid number.";
        } else if (numCost < 0) {
            errors.costPerKm = "Transport cost cannot be negative.";
        }
    }

    // 7. Search radius (1 to 500 km)
    if (radius === null || radius === undefined || radius === "") {
        errors.radius = "Please specify search radius.";
    } else {
        const numRad = Number(radius);
        if (isNaN(numRad) || !isFinite(numRad)) {
            errors.radius = "Radius must be a valid number.";
        } else if (numRad < 1 || numRad > 500) {
            errors.radius = "Search radius must be between 1 and 500 km.";
        }
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Validates the Price Forecast form
 */
export const validateForecastForm = ({
    mandiId,
    commodity,
    variety,
    days
}) => {
    const errors = {};

    if (!mandiId || Number(mandiId) <= 0 || isNaN(Number(mandiId))) {
        errors.mandiId = "Please select a mandi from discovered nearby markets.";
    }

    if (!commodity || String(commodity).trim() === "") {
        errors.commodity = "Please select a commodity.";
    }

    if (!variety || String(variety).trim() === "") {
        errors.variety = "Please select a variety.";
    }

    const numDays = Number(days);
    if (days === null || days === undefined || days === "" || isNaN(numDays) || !isFinite(numDays)) {
        errors.days = "Please select a forecast duration.";
    } else if (!Number.isInteger(numDays) || numDays < 1 || numDays > 7) {
        errors.days = "Forecast duration must be between 1 and 7 days.";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Validates the Sell-or-Wait form
 */
export const validateSellWaitForm = ({
    mandiId,
    commodity,
    variety,
    quantity,
    dailyStorageCost,
    days
}) => {
    const errors = {};

    if (!mandiId || Number(mandiId) <= 0 || isNaN(Number(mandiId))) {
        errors.mandiId = "Please select a mandi from discovered nearby markets.";
    }

    if (!commodity || String(commodity).trim() === "") {
        errors.commodity = "Please select a commodity.";
    }

    if (!variety || String(variety).trim() === "") {
        errors.variety = "Please select a variety.";
    }

    if (quantity === null || quantity === undefined || quantity === "") {
        errors.quantity = "Please enter crop quantity in quintals.";
    } else {
        const numQty = Number(quantity);
        if (isNaN(numQty) || !isFinite(numQty)) {
            errors.quantity = "Quantity must be a valid number.";
        } else if (numQty <= 0) {
            errors.quantity = "Quantity must be greater than zero.";
        }
    }

    if (dailyStorageCost === null || dailyStorageCost === undefined || dailyStorageCost === "") {
        errors.dailyStorageCost = "Please enter daily storage cost (enter 0 if none).";
    } else {
        const numCost = Number(dailyStorageCost);
        if (isNaN(numCost) || !isFinite(numCost)) {
            errors.dailyStorageCost = "Daily storage cost must be a valid number.";
        } else if (numCost < 0) {
            errors.dailyStorageCost = "Daily storage cost cannot be negative.";
        }
    }

    const numDays = Number(days);
    if (days === null || days === undefined || days === "" || isNaN(numDays) || !isFinite(numDays)) {
        errors.days = "Please select a maximum waiting duration.";
    } else if (!Number.isInteger(numDays) || numDays < 1 || numDays > 7) {
        errors.days = "Waiting duration must be between 1 and 7 days.";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};
