import { useState } from "react";
import { Sprout, Menu, X, LayoutDashboard, Shield, LogIn, LogOut } from "lucide-react";
import { NAV_ITEMS } from "./navigation";
import { useAuth } from "../context/AuthContext";
import { navigate } from "../hooks/useHashRoute";

function Navbar({ activeRoute }) {
    const [open, setOpen] = useState(false);
    const { isAuthenticated, isAdmin, user, logout } = useAuth();

    const handleLogout = async () => {
        setOpen(false);
        await logout();
        navigate("home");
    };

    return (
        <header className="site-nav">
            <div className="site-nav-inner">
                <a href="#/home" className="site-brand" onClick={() => setOpen(false)}>
                    <span className="site-brand-mark"><Sprout size={20} aria-hidden="true" /></span>
                    <span className="site-brand-text">
                        <strong>Smart Mandi</strong>
                        <small>Market &amp; selling decisions</small>
                    </span>
                </a>

                <button
                    type="button"
                    className="site-nav-toggle"
                    aria-label={open ? "Close menu" : "Open menu"}
                    aria-expanded={open}
                    onClick={() => setOpen((v) => !v)}
                >
                    {open ? <X size={22} /> : <Menu size={22} />}
                </button>

                <nav className={`site-nav-links ${open ? "is-open" : ""}`} aria-label="Primary">
                    {NAV_ITEMS.map(({ route, label, Icon }) => (
                        <a
                            key={route}
                            href={`#/${route}`}
                            className={`site-nav-link ${activeRoute === route ? "is-active" : ""}`}
                            aria-current={activeRoute === route ? "page" : undefined}
                            onClick={() => setOpen(false)}
                        >
                            <Icon size={16} aria-hidden="true" />
                            <span>{label}</span>
                        </a>
                    ))}

                    {isAuthenticated ? (
                        <>
                            <a
                                href="#/dashboard"
                                className={`site-nav-link ${activeRoute === "dashboard" ? "is-active" : ""}`}
                                onClick={() => setOpen(false)}
                            >
                                <LayoutDashboard size={16} aria-hidden="true" />
                                <span>{user?.fullName?.split(" ")[0] || "Dashboard"}</span>
                            </a>
                            {isAdmin && (
                                <a
                                    href="#/admin"
                                    className={`site-nav-link ${activeRoute === "admin" ? "is-active" : ""}`}
                                    onClick={() => setOpen(false)}
                                >
                                    <Shield size={16} aria-hidden="true" />
                                    <span>Admin</span>
                                </a>
                            )}
                            <button type="button" className="site-nav-link site-nav-logout" onClick={handleLogout}>
                                <LogOut size={16} aria-hidden="true" />
                                <span>Sign Out</span>
                            </button>
                        </>
                    ) : (
                        <a
                            href="#/login"
                            className={`site-nav-link ${activeRoute === "login" || activeRoute === "register" ? "is-active" : ""}`}
                            onClick={() => setOpen(false)}
                        >
                            <LogIn size={16} aria-hidden="true" />
                            <span>Sign In</span>
                        </a>
                    )}
                </nav>
            </div>
        </header>
    );
}

export default Navbar;
