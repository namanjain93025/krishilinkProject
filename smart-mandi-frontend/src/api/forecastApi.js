import api from "./axiosConfig";

/**
 * Fetch 1-7 day statistical price forecast for a mandi, commodity, and variety.
 * Grade is intentionally excluded by the backend forecasting service.
 */
export async function getForecast(params, config = {}) {
    const response = await api.get("/forecast", {
        ...config,
        params
    });
    return response.data;
}
