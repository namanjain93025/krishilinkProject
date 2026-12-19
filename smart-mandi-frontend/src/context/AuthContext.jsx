import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
    loginUser,
    logoutUser,
    registerUser,
    restoreSession,
    updateCurrentUser
} from "../api/authApi";
import { setAccessToken, setAuthFailureHandler } from "../api/axiosConfig";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [initializing, setInitializing] = useState(true);

    useEffect(() => {
        setAuthFailureHandler(() => {
            setAccessToken(null);
            setUser(null);
        });

        let cancelled = false;
        (async () => {
            try {
                const data = await restoreSession();
                if (!cancelled && data?.accessToken && data?.user) {
                    setAccessToken(data.accessToken);
                    setUser(data.user);
                }
            } catch {
                if (!cancelled) {
                    setAccessToken(null);
                    setUser(null);
                }
            } finally {
                if (!cancelled) {
                    setInitializing(false);
                }
            }
        })();

        return () => {
            cancelled = true;
            setAuthFailureHandler(null);
        };
    }, []);

    const login = useCallback(async (credentials) => {
        const data = await loginUser(credentials);
        setAccessToken(data.accessToken);
        setUser(data.user);
        return data.user;
    }, []);

    const register = useCallback(async (payload) => {
        const data = await registerUser(payload);
        setAccessToken(data.accessToken);
        setUser(data.user);
        return data.user;
    }, []);

    const logout = useCallback(async () => {
        try {
            await logoutUser();
        } finally {
            setAccessToken(null);
            setUser(null);
        }
    }, []);

    const updateProfile = useCallback(async (payload) => {
        const updated = await updateCurrentUser(payload);
        setUser(updated);
        return updated;
    }, []);

    const value = {
        user,
        initializing,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "ADMIN",
        isFarmer: user?.role === "FARMER",
        login,
        register,
        logout,
        updateProfile
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used inside AuthProvider");
    }
    return ctx;
}
