import api from "./axiosConfig";

/**
 * Lightweight transport discovery: nearby providers with round-trip cost estimates.
 */
export async function getTransportOptions(params, config = {}) {
    const response = await api.get("/transport/options", {
        ...config,
        params
    });
    return response.data;
}
