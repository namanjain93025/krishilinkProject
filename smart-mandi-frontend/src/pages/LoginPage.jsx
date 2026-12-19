import { useState } from "react";
import { LogIn, Mail, Lock, Loader2, Sprout } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAppState } from "../context/AppState";
import { navigate } from "../hooks/useHashRoute";

function LoginPage() {
    const { login, isAuthenticated } = useAuth();
    const { notify } = useAppState();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    if (isAuthenticated) {
        return (
            <section className="section-container auth-page">
                <div className="auth-card auth-guard-card">
                    <Sprout size={28} className="auth-guard-icon" aria-hidden="true" />
                    <h2>You are already signed in</h2>
                    <p>Go to your dashboard to manage saved mandis, crops, and profile settings.</p>
                    <div className="auth-guard-actions">
                        <a href="#/dashboard" className="btn btn-primary">Open Dashboard</a>
                        <a href="#/home" className="btn btn-outline">Home</a>
                    </div>
                </div>
            </section>
        );
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            const user = await login({ email: email.trim(), password });
            notify(`Welcome back, ${user.fullName}!`);
            navigate(user.role === "ADMIN" ? "admin" : "dashboard");
        } catch (err) {
            const status = err.response?.status;
            if (status === 429) {
                setError(err.response?.data?.message || "Too many login attempts. Please wait and try again.");
            } else {
                setError(err.response?.data?.message || "Invalid email or password.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="section-container auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <span className="auth-badge"><Sprout size={16} aria-hidden="true" /> KrishiLink Account</span>
                    <h1>Sign in to Smart Mandi</h1>
                    <p>Access your saved mandis, crop inventory, and personalized market recommendations.</p>
                </div>

                {error && <div className="auth-alert auth-alert-error" role="alert">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-field">
                        <label className="field-label" htmlFor="login-email">
                            <Mail size={15} aria-hidden="true" /> Email address
                        </label>
                        <input
                            id="login-email"
                            type="email"
                            className="input-control"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="farmer@example.com"
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label className="field-label" htmlFor="login-password">
                            <Lock size={15} aria-hidden="true" /> Password
                        </label>
                        <input
                            id="login-password"
                            type="password"
                            className="input-control"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={submitting}>
                        {submitting ? <Loader2 size={18} className="spin" aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}
                        <span>{submitting ? "Signing in..." : "Sign In"}</span>
                    </button>
                </form>

                <p className="auth-footer-link">
                    New to KrishiLink? <a href="#/register">Create a farmer account</a>
                </p>
            </div>
        </section>
    );
}

export default LoginPage;
