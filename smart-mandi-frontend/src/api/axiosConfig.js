import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 60000,
    withCredentials: true,
    headers: {
        Accept: "application/json"
    }
});

let inMemoryAccessToken = null;
let inMemoryCsrfToken = null;
let refreshPromise = null;
let authFailureHandler = null;

export function setAccessToken(token) {
    inMemoryAccessToken = token || null;
}

export function getAccessToken() {
    return inMemoryAccessToken;
}

export function setAuthFailureHandler(handler) {
    authFailureHandler = typeof handler === "function" ? handler : null;
}

function readCookie(name) {
    if (typeof document === "undefined") return null;
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : null;
}

export async function ensureCsrfToken() {
    const cookieToken = readCookie("XSRF-TOKEN");
    if (cookieToken) {
        inMemoryCsrfToken = cookieToken;
        return cookieToken;
    }
    if (inMemoryCsrfToken) {
        return inMemoryCsrfToken;
    }
    const res = await axios.get(`${BASE_URL}/auth/csrf`, {
        withCredentials: true,
        headers: { Accept: "application/json" }
    });
    inMemoryCsrfToken = res.data?.token || null;
    return inMemoryCsrfToken;
}

export async function refreshAccessToken() {
    if (!refreshPromise) {
        refreshPromise = (async () => {
            try {
                const csrfToken = await ensureCsrfToken();
                const res = await axios.post(
                    `${BASE_URL}/auth/refresh`,
                    null,
                    {
                        withCredentials: true,
                        headers: {
                            Accept: "application/json",
                            ...(csrfToken ? { "X-XSRF-TOKEN": csrfToken } : {})
                        }
                    }
                );
                const nextToken = res.data?.accessToken || null;
                setAccessToken(nextToken);
                return res.data;
            } catch (err) {
                setAccessToken(null);
                if (authFailureHandler) {
                    authFailureHandler();
                }
                throw err;
            } finally {
                refreshPromise = null;
            }
        })();
    }
    return refreshPromise;
}

const PUBLIC_AUTH_PATHS = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout", "/auth/csrf"];

api.interceptors.request.use(async (config) => {
    const url = config.url || "";
    const isAuthExchange = PUBLIC_AUTH_PATHS.some((path) => url.startsWith(path));

    if (inMemoryAccessToken && !isAuthExchange) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
    }

    if (url.startsWith("/auth/refresh") || url.startsWith("/auth/logout")) {
        const csrfToken = await ensureCsrfToken();
        if (csrfToken) {
            config.headers = config.headers || {};
            config.headers["X-XSRF-TOKEN"] = csrfToken;
        }
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const status = error.response?.status;
        const url = originalRequest?.url || "";
        const isAuthEndpoint = PUBLIC_AUTH_PATHS.some((path) => url.startsWith(path));

        if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
            originalRequest._retry = true;
            try {
                const data = await refreshAccessToken();
                if (data?.accessToken) {
                    originalRequest.headers = originalRequest.headers || {};
                    originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
                    return api(originalRequest);
                }
            } catch (refreshError) {
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
