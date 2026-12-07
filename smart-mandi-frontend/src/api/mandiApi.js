import api from "./axiosConfig";

/**
 * Retrieve ranked mandi recommendations based on location, crop, and transport costs
 */
export const getRecommendations = async (params, config = {}) => {
    const response = await api.get("/recommendations", {
        ...config,
        params
    });
    return response.data;
};

/**
 * Retrieve route geometry and driving details for a specific mandi
 */
export const getMandiRoute = async (mandiId, latitude, longitude, config = {}) => {
    const response = await api.get(`/mandis/${mandiId}/route`, {
        ...config,
        params: {
            latitude,
            longitude
        }
    });
    return response.data;
};

/**
 * Retrieve nearby mandis with straight-line distance
 */
export const getNearbyMandis = async (latitude, longitude, radius = 100, config = {}) => {
    const response = await api.get("/mandis/nearby", {
        ...config,
        params: {
            latitude,
            longitude,
            radius
        }
    });
    return response.data;
};

/**
 * Retrieve nearby mandi prices for a commodity
 */
export const getNearbyMandiPrices = async (latitude, longitude, radius = 100, commodity, config = {}) => {
    const response = await api.get("/mandis/nearby/prices", {
        ...config,
        params: {
            latitude,
            longitude,
            radius,
            commodity
        }
    });
    return response.data;
};
