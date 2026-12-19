import { ShieldAlert, Loader2, LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles, children }) {
    const { isAuthenticated, user, initializing } = useAuth();

    if (initializing) {
        return (
            <section className="section-container auth-guard-shell">
                <div className="auth-card auth-guard-card">
                    <Loader2 size={28} className="spin" aria-hidden="true" />
                    <p>Restoring your session...</p>
                </div>
            </section>
        );
    }

    if (!isAuthenticated) {
        return (
            <section className="section-container auth-guard-shell">
                <div className="auth-card auth-guard-card">
                    <LogIn size={30} className="auth-guard-icon" aria-hidden="true" />
                    <h2>Sign in required</h2>
                    <p>Please sign in to access your KrishiLink account, saved mandis, and crop recommendations.</p>
                    <div className="auth-guard-actions">
                        <a href="#/login" className="btn btn-primary">Sign In</a>
                        <a href="#/register" className="btn btn-outline">Create Farmer Account</a>
                    </div>
                </div>
            </section>
        );
    }

    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
        return (
            <section className="section-container auth-guard-shell">
                <div className="auth-card auth-guard-card">
                    <ShieldAlert size={30} className="auth-guard-icon is-danger" aria-hidden="true" />
                    <h2>Access restricted</h2>
                    <p>Your account role ({user?.role}) does not have permission to view this page.</p>
                    <div className="auth-guard-actions">
                        <a href="#/home" className="btn btn-primary">Return Home</a>
                    </div>
                </div>
            </section>
        );
    }

    return children;
}

export default ProtectedRoute;
