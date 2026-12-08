import api from "./axiosConfig";

/**
 * Nearby compatible warehouses with daily and total storage cost estimates.
 */
export async function getNearbyWarehouses(params, config = {}) {
    const response = await api.get("/warehouses/nearby", {
        ...config,
        params
    });
    return response.data;
}
