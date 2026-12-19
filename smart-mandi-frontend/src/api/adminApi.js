import api from "./axiosConfig";

export async function triggerAdminSync() {
    const { data } = await api.post("/admin/sync");
    return data;
}

export async function getSyncLogs() {
    const { data } = await api.get("/admin/sync-logs");
    return data;
}

export async function getAdminUsers() {
    const { data } = await api.get("/admin/users");
    return data;
}

export async function updateAdminUser(id, payload) {
    const { data } = await api.patch(`/admin/users/${id}`, payload);
    return data;
}

export async function getAdminWarehouses() {
    const { data } = await api.get("/admin/warehouses");
    return data;
}

export async function createAdminWarehouse(payload) {
    const { data } = await api.post("/admin/warehouses", payload);
    return data;
}

export async function deleteAdminWarehouse(id) {
    await api.delete(`/admin/warehouses/${id}`);
}

export async function getAdminTransport() {
    const { data } = await api.get("/admin/transport");
    return data;
}

export async function createAdminTransport(payload) {
    const { data } = await api.post("/admin/transport", payload);
    return data;
}

export async function deleteAdminTransport(id) {
    await api.delete(`/admin/transport/${id}`);
}
