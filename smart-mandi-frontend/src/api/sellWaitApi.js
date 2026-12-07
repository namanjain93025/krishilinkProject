import api from "./axiosConfig";

/**
 * Evaluate whether to sell now or wait based on predicted prices and storage costs.
 */
export async function getSellWaitRecommendation(data, config = {}) {
    const response = await api.post("/sell-wait", data, config);
    return response.data;
}
