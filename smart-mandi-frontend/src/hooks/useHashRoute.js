import { useEffect, useState } from "react";

export const ROUTES = [
    "home",
    "find-mandi",
    "forecast",
    "sell-wait",
    "transport",
    "warehousing",
    "login",
    "register",
    "dashboard",
    "admin"
];

const parseHash = () => {
    const key = window.location.hash.replace(/^#\/?/, "").split("?")[0];
    return ROUTES.includes(key) ? key : "home";
};

export const navigate = (route) => {
    window.location.hash = `/${route}`;
};

export function useHashRoute() {
    const [route, setRoute] = useState(parseHash);

    useEffect(() => {
        const handleChange = () => {
            setRoute(parseHash());
            window.scrollTo({ top: 0, behavior: "smooth" });
        };
        window.addEventListener("hashchange", handleChange);
        return () => window.removeEventListener("hashchange", handleChange);
    }, []);

    return route;
}
