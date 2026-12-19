import { useState } from "react";
import { UserPlus, User, Mail, Phone, Lock, Loader2, Sprout } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAppState } from "../context/AppState";
import { navigate } from "../hooks/useHashRoute";

function RegisterPage() {
    const { register, isAuthenticated } = useAuth();
    const { notify } = useAppState();

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        phoneNumber: "",
        password: "",
        confirmPassword: ""
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    if (isAuthenticated) {
        return (
            <section className="section-container auth-page">
                <div className="auth-card auth-guard-card">
                    <Sprout size={28} className="auth-guard-icon" aria-hidden="true" />
                    <h2>You are already signed in</h2>
                    <div className="auth-guard-actions">
                        <a href="#/dashboard" className="btn btn-primary">Open Dashboard</a>
                    </div>
                </div>
            </section>
        );
    }

    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (form.password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }
        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);
        try {
            const user = await register({
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                phoneNumber: form.phoneNumber.trim() || null,
                password: form.password
            });
            notify(`Welcome to KrishiLink, ${user.fullName}!`);
            navigate("dashboard");
        } catch (err) {
            setError(err.response?.data?.message || "Could not create account. Please check your details.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="section-container auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <span className="auth-badge"><Sprout size={16} aria-hidden="true" /> Farmer Registration</span>
                    <h1>Create your KrishiLink account</h1>
                    <p>Save your crops, bookmark nearby mandis, and get personalized selling recommendations.</p>
                </div>

                {error && <div className="auth-alert auth-alert-error" role="alert">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-field">
                        <label className="field-label" htmlFor="reg-name">
                            <User size={15} aria-hidden="true" /> Full name
                        </label>
                        <input
                            id="reg-name"
                            type="text"
                            className="input-control"
                            value={form.fullName}
                            onChange={handleChange("fullName")}
                            placeholder="Ramesh Patel"
                            autoComplete="name"
                            required
                            minLength={2}
                            maxLength={120}
                        />
                    </div>

                    <div className="form-field">
                        <label className="field-label" htmlFor="reg-email">
                            <Mail size={15} aria-hidden="true" /> Email address
                        </label>
                        <input
                            id="reg-email"
                            type="email"
                            className="input-control"
                            value={form.email}
                            onChange={handleChange("email")}
                            placeholder="farmer@example.com"
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label className="field-label" htmlFor="reg-phone">
                            <Phone size={15} aria-hidden="true" /> Phone number (optional)
                        </label>
                        <input
                            id="reg-phone"
                            type="tel"
                            className="input-control"
                            value={form.phoneNumber}
                            onChange={handleChange("phoneNumber")}
                            placeholder="+91 98765 43210"
                            autoComplete="tel"
                        />
                    </div>

                    <div className="form-field">
                        <label className="field-label" htmlFor="reg-password">
                            <Lock size={15} aria-hidden="true" /> Password (min 8 characters)
                        </label>
                        <input
                            id="reg-password"
                            type="password"
                            className="input-control"
                            value={form.password}
                            onChange={handleChange("password")}
                            placeholder="At least 8 characters"
                            autoComplete="new-password"
                            required
                            minLength={8}
                            maxLength={72}
                        />
                    </div>

                    <div className="form-field">
                        <label className="field-label" htmlFor="reg-confirm">
                            <Lock size={15} aria-hidden="true" /> Confirm password
                        </label>
                        <input
                            id="reg-confirm"
                            type="password"
                            className="input-control"
                            value={form.confirmPassword}
                            onChange={handleChange("confirmPassword")}
                            placeholder="Re-enter password"
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={submitting}>
                        {submitting ? <Loader2 size={18} className="spin" aria-hidden="true" /> : <UserPlus size={18} aria-hidden="true" />}
                        <span>{submitting ? "Creating account..." : "Create Farmer Account"}</span>
                    </button>
                </form>

                <p className="auth-footer-link">
                    Already registered? <a href="#/login">Sign in here</a>
                </p>
            </div>
        </section>
    );
}

export default RegisterPage;
