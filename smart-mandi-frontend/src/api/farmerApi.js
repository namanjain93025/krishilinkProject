import api from "./axiosConfig";

export async function getFarmerDashboard() {
    const { data } = await api.get("/farmer/dashboard");
    return data;
}

export async function getSavedMandis() {
    const { data } = await api.get("/farmer/saved-mandis");
    return data;
}

export async function saveMandi(payload) {
    const { data } = await api.post("/farmer/saved-mandis", payload);
    return data;
}

export async function deleteSavedMandi(id) {
    await api.delete(`/farmer/saved-mandis/${id}`);
}

export async function getFarmerCrops() {
    const { data } = await api.get("/farmer/crops");
    return data;
}

export async function createFarmerCrop(payload) {
    const { data } = await api.post("/farmer/crops", payload);
    return data;
}

export async function updateFarmerCrop(id, payload) {
    const { data } = await api.put(`/farmer/crops/${id}`, payload);
    return data;
}

export async function deleteFarmerCrop(id) {
    await api.delete(`/farmer/crops/${id}`);
}

export async function getPersonalizedRecommendations(params = {}) {
    const { data } = await api.get("/farmer/recommendations", { params });
    return data;
}
