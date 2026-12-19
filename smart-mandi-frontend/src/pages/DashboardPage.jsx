import { useCallback, useEffect, useState } from "react";
import { LayoutDashboard, Sprout, MapPinned, Trash2, Plus, UserCheck, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAppState } from "../context/AppState";
import {
    createFarmerCrop,
    deleteFarmerCrop,
    deleteSavedMandi,
    getFarmerDashboard,
    getPersonalizedRecommendations
} from "../api/farmerApi";
import ProtectedRoute from "../components/ProtectedRoute";

function DashboardContent() {
    const { user, updateProfile } = useAuth();
    const { farmerLocation, notify } = useAppState();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [recommendations, setRecommendations] = useState([]);
    const [recLoading, setRecLoading] = useState(false);

    const [profileForm, setProfileForm] = useState({
        fullName: user?.fullName || "",
        phoneNumber: user?.phoneNumber || ""
    });
    const [savingProfile, setSavingProfile] = useState(false);

    const [cropForm, setCropForm] = useState({
        commodity: "",
        variety: "",
        grade: "FAQ",
        quantityQuintals: "25",
        farmLatitude: farmerLocation?.latitude ? String(farmerLocation.latitude) : "",
        farmLongitude: farmerLocation?.longitude ? String(farmerLocation.longitude) : "",
        locationLabel: ""
    });
    const [savingCrop, setSavingCrop] = useState(false);

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getFarmerDashboard();
            setDashboard(data);
            setProfileForm({
                fullName: data.profile?.fullName || "",
                phoneNumber: data.profile?.phoneNumber || ""
            });
        } catch (err) {
            notify(err.response?.data?.message || "Could not load farmer dashboard.", "error");
        } finally {
            setLoading(false);
        }
    }, [notify]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const handleProfileSave = async (e) => {
        e.preventDefault();
        setSavingProfile(true);
        try {
            await updateProfile({
                fullName: profileForm.fullName.trim(),
                phoneNumber: profileForm.phoneNumber.trim() || null
            });
            notify("Profile updated.");
            await loadDashboard();
        } catch (err) {
            notify(err.response?.data?.message || "Could not update profile.", "error");
        } finally {
            setSavingProfile(false);
        }
    };

    const handleAddCrop = async (e) => {
        e.preventDefault();
        setSavingCrop(true);
        try {
            await createFarmerCrop({
                commodity: cropForm.commodity.trim(),
                variety: cropForm.variety.trim(),
                grade: cropForm.grade.trim(),
                quantityQuintals: Number(cropForm.quantityQuintals),
                farmLatitude: cropForm.farmLatitude ? Number(cropForm.farmLatitude) : null,
                farmLongitude: cropForm.farmLongitude ? Number(cropForm.farmLongitude) : null,
                locationLabel: cropForm.locationLabel.trim() || null
            });
            notify("Crop profile saved.");
            setCropForm((prev) => ({ ...prev, commodity: "", variety: "", locationLabel: "" }));
            await loadDashboard();
        } catch (err) {
            notify(err.response?.data?.message || "Could not save crop.", "error");
        } finally {
            setSavingCrop(false);
        }
    };

    const handleDeleteCrop = async (id) => {
        try {
            await deleteFarmerCrop(id);
            notify("Crop removed.", "info");
            await loadDashboard();
        } catch (err) {
            notify(err.response?.data?.message || "Could not remove crop.", "error");
        }
    };

    const handleDeleteMandi = async (id) => {
        try {
            await deleteSavedMandi(id);
            notify("Saved mandi removed.", "info");
            await loadDashboard();
        } catch (err) {
            notify(err.response?.data?.message || "Could not remove saved mandi.", "error");
        }
    };

    const handleLoadPersonalized = async (cropId) => {
        setRecLoading(true);
        try {
            const data = await getPersonalizedRecommendations({ cropId, radius: 100, costPerKm: 18 });
            setRecommendations(Array.isArray(data) ? data : []);
            notify("Loaded personalized mandi recommendations.");
        } catch (err) {
            notify(err.response?.data?.message || "Could not load personalized recommendations.", "error");
        } finally {
            setRecLoading(false);
        }
    };

    return (
        <section className="section-container dashboard-page">
            <div className="dashboard-header-row">
                <div>
                    <span className="eyebrow"><LayoutDashboard size={14} aria-hidden="true" /> Farmer Dashboard</span>
                    <h1>Welcome, {user?.fullName}</h1>
                    <p>Manage your profile, personal crops, saved mandis, and personalized market recommendations.</p>
                </div>
            </div>

            {loading ? (
                <div className="auth-card auth-guard-card">
                    <Loader2 size={24} className="spin" aria-hidden="true" />
                    <p>Loading your dashboard...</p>
                </div>
            ) : (
                <div className="dashboard-grid">
                    <div className="dashboard-card">
                        <h2><UserCheck size={18} aria-hidden="true" /> Account Profile</h2>
                        <form className="auth-form" onSubmit={handleProfileSave}>
                            <div className="form-field">
                                <label className="field-label" htmlFor="prof-email">Email</label>
                                <input id="prof-email" className="input-control" value={user?.email || ""} disabled />
                            </div>
                            <div className="form-field">
                                <label className="field-label" htmlFor="prof-name">Full name</label>
                                <input
                                    id="prof-name"
                                    className="input-control"
                                    value={profileForm.fullName}
                                    onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                                    required
                                />
                            </div>
                            <div className="form-field">
                                <label className="field-label" htmlFor="prof-phone">Phone number</label>
                                <input
                                    id="prof-phone"
                                    className="input-control"
                                    value={profileForm.phoneNumber}
                                    onChange={(e) => setProfileForm((p) => ({ ...p, phoneNumber: e.target.value }))}
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                                {savingProfile ? "Saving..." : "Save Profile"}
                            </button>
                        </form>
                    </div>

                    <div className="dashboard-card">
                        <h2><Sprout size={18} aria-hidden="true" /> Add Personal Crop</h2>
                        <form className="auth-form" onSubmit={handleAddCrop}>
                            <div className="dashboard-form-row">
                                <div className="form-field">
                                    <label className="field-label" htmlFor="crop-commodity">Commodity</label>
                                    <input
                                        id="crop-commodity"
                                        className="input-control"
                                        placeholder="Wheat"
                                        value={cropForm.commodity}
                                        onChange={(e) => setCropForm((p) => ({ ...p, commodity: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="form-field">
                                    <label className="field-label" htmlFor="crop-variety">Variety</label>
                                    <input
                                        id="crop-variety"
                                        className="input-control"
                                        placeholder="Lokwan"
                                        value={cropForm.variety}
                                        onChange={(e) => setCropForm((p) => ({ ...p, variety: e.target.value }))}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="dashboard-form-row">
                                <div className="form-field">
                                    <label className="field-label" htmlFor="crop-grade">Grade</label>
                                    <input
                                        id="crop-grade"
                                        className="input-control"
                                        value={cropForm.grade}
                                        onChange={(e) => setCropForm((p) => ({ ...p, grade: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="form-field">
                                    <label className="field-label" htmlFor="crop-qty">Quantity (Quintals)</label>
                                    <input
                                        id="crop-qty"
                                        type="number"
                                        step="0.1"
                                        min="0.1"
                                        className="input-control"
                                        value={cropForm.quantityQuintals}
                                        onChange={(e) => setCropForm((p) => ({ ...p, quantityQuintals: e.target.value }))}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="dashboard-form-row">
                                <div className="form-field">
                                    <label className="field-label" htmlFor="crop-lat">Farm Latitude</label>
                                    <input
                                        id="crop-lat"
                                        type="number"
                                        step="any"
                                        className="input-control"
                                        placeholder="22.7196"
                                        value={cropForm.farmLatitude}
                                        onChange={(e) => setCropForm((p) => ({ ...p, farmLatitude: e.target.value }))}
                                    />
                                </div>
                                <div className="form-field">
                                    <label className="field-label" htmlFor="crop-lng">Farm Longitude</label>
                                    <input
                                        id="crop-lng"
                                        type="number"
                                        step="any"
                                        className="input-control"
                                        placeholder="75.8577"
                                        value={cropForm.farmLongitude}
                                        onChange={(e) => setCropForm((p) => ({ ...p, farmLongitude: e.target.value }))}
                                    />
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={savingCrop}>
                                <Plus size={16} aria-hidden="true" />
                                <span>{savingCrop ? "Adding..." : "Save Crop"}</span>
                            </button>
                        </form>
                    </div>

                    <div className="dashboard-card dashboard-card-wide">
                        <h2><Sprout size={18} aria-hidden="true" /> My Crops ({dashboard?.cropsCount || 0})</h2>
                        {!dashboard?.crops?.length ? (
                            <p className="dashboard-empty">No crops saved yet. Add a crop above to unlock personalized recommendations.</p>
                        ) : (
                            <div className="dashboard-list">
                                {dashboard.crops.map((crop) => (
                                    <div key={crop.id} className="dashboard-list-item">
                                        <div>
                                            <strong>{crop.commodity} — {crop.variety} ({crop.grade})</strong>
                                            <p>{crop.quantityQuintals} quintals {crop.locationLabel ? `• ${crop.locationLabel}` : ""}</p>
                                        </div>
                                        <div className="dashboard-item-actions">
                                            {crop.farmLatitude != null && crop.farmLongitude != null && (
                                                <button
                                                    type="button"
                                                    className="btn btn-outline btn-sm"
                                                    onClick={() => handleLoadPersonalized(crop.id)}
                                                    disabled={recLoading}
                                                >
                                                    Get Recommendations
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                className="btn btn-ghost btn-sm"
                                                onClick={() => handleDeleteCrop(crop.id)}
                                                aria-label={`Delete ${crop.commodity}`}
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="dashboard-card dashboard-card-wide">
                        <h2><MapPinned size={18} aria-hidden="true" /> Saved Mandis ({dashboard?.savedMandisCount || 0})</h2>
                        {!dashboard?.savedMandis?.length ? (
                            <p className="dashboard-empty">No saved mandis yet.</p>
                        ) : (
                            <div className="dashboard-list">
                                {dashboard.savedMandis.map((m) => (
                                    <div key={m.id} className="dashboard-list-item">
                                        <div>
                                            <strong>{m.nickname || m.marketName}</strong>
                                            <p>{m.marketName}, {m.district}, {m.state}</p>
                                        </div>
                                        <button
                                            type="button"
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => handleDeleteMandi(m.id)}
                                            aria-label={`Remove ${m.marketName}`}
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {recommendations.length > 0 && (
                        <div className="dashboard-card dashboard-card-wide">
                            <h2>Personalized Mandi Recommendations</h2>
                            <div className="dashboard-list">
                                {recommendations.slice(0, 5).map((rec) => (
                                    <div key={rec.mandiId} className="dashboard-list-item">
                                        <div>
                                            <strong>{rec.marketName} ({rec.district})</strong>
                                            <p>Modal price: ₹{rec.modalPrice} • Net revenue: ₹{rec.estimatedNetRevenue}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default function DashboardPage() {
    return (
        <ProtectedRoute allowedRoles={["FARMER", "ADMIN"]}>
            <DashboardContent />
        </ProtectedRoute>
    );
}
