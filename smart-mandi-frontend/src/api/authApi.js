import api, { ensureCsrfToken, refreshAccessToken } from "./axiosConfig";

export async function loginUser(credentials) {
    const { data } = await api.post("/auth/login", credentials);
    return data;
}

export async function registerUser(payload) {
    const { data } = await api.post("/auth/register", payload);
    return data;
}

export async function restoreSession() {
    return refreshAccessToken();
}

export async function logoutUser() {
    await ensureCsrfToken();
    const { data } = await api.post("/auth/logout");
    return data;
}

export async function getCurrentUser() {
    const { data } = await api.get("/auth/me");
    return data;
}

export async function updateCurrentUser(payload) {
    const { data } = await api.put("/auth/me", payload);
    return data;
}
