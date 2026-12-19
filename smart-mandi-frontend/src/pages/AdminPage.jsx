import { useCallback, useEffect, useState } from "react";
import { Shield, RefreshCw, Users, Loader2 } from "lucide-react";
import { useAppState } from "../context/AppState";
import {
    getAdminUsers,
    getSyncLogs,
    triggerAdminSync,
    updateAdminUser
} from "../api/adminApi";
import ProtectedRoute from "../components/ProtectedRoute";

function AdminContent() {
    const { notify } = useAppState();
    const [users, setUsers] = useState([]);
    const [syncLogs, setSyncLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);

    const loadAdminData = useCallback(async () => {
        setLoading(true);
        try {
            const [usersData, logsData] = await Promise.all([getAdminUsers(), getSyncLogs()]);
            setUsers(Array.isArray(usersData) ? usersData : []);
            setSyncLogs(Array.isArray(logsData) ? logsData : []);
        } catch (err) {
            notify(err.response?.data?.message || "Failed to load admin console data.", "error");
        } finally {
            setLoading(false);
        }
    }, [notify]);

    useEffect(() => {
        loadAdminData();
    }, [loadAdminData]);

    const handleTriggerSync = async () => {
        setSyncing(true);
        try {
            const res = await triggerAdminSync();
            notify(res?.message || "Mandi price sync finished.");
            await loadAdminData();
        } catch (err) {
            notify(err.response?.data?.message || "Sync failed.", "error");
        } finally {
            setSyncing(false);
        }
    };

    const handleToggleStatus = async (targetUser) => {
        const nextStatus = targetUser.status === "ACTIVE" ? "DISABLED" : "ACTIVE";
        try {
            await updateAdminUser(targetUser.id, { status: nextStatus });
            notify(`Updated ${targetUser.email} status to ${nextStatus}.`);
            await loadAdminData();
        } catch (err) {
            notify(err.response?.data?.message || "Could not update user status.", "error");
        }
    };

    return (
        <section className="section-container dashboard-page">
            <div className="dashboard-header-row">
                <div>
                    <span className="eyebrow"><Shield size={14} aria-hidden="true" /> Administrator Console</span>
                    <h1>Operations &amp; User Management</h1>
                    <p>Trigger manual mandi price syncs, inspect sync logs, and manage user accounts.</p>
                </div>
                <button type="button" className="btn btn-primary" onClick={handleTriggerSync} disabled={syncing}>
                    {syncing ? <Loader2 size={16} className="spin" aria-hidden="true" /> : <RefreshCw size={16} aria-hidden="true" />}
                    <span>{syncing ? "Syncing..." : "Run Mandi Sync"}</span>
                </button>
            </div>

            {loading ? (
                <div className="auth-card auth-guard-card">
                    <Loader2 size={24} className="spin" aria-hidden="true" />
                    <p>Loading admin data...</p>
                </div>
            ) : (
                <div className="dashboard-grid">
                    <div className="dashboard-card dashboard-card-wide">
                        <h2><Users size={18} aria-hidden="true" /> Registered Users ({users.length})</h2>
                        <div className="dashboard-list">
                            {users.map((u) => (
                                <div key={u.id} className="dashboard-list-item">
                                    <div>
                                        <strong>{u.fullName} ({u.role})</strong>
                                        <p>{u.email} • Status: {u.status}</p>
                                    </div>
                                    <button
                                        type="button"
                                        className="btn btn-outline btn-sm"
                                        onClick={() => handleToggleStatus(u)}
                                    >
                                        {u.status === "ACTIVE" ? "Disable" : "Activate"}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="dashboard-card dashboard-card-wide">
                        <h2><RefreshCw size={18} aria-hidden="true" /> Recent Sync Logs ({syncLogs.length})</h2>
                        {!syncLogs.length ? (
                            <p className="dashboard-empty">No sync logs recorded yet.</p>
                        ) : (
                            <div className="dashboard-list">
                                {syncLogs.slice(0, 10).map((log) => (
                                    <div key={log.id} className="dashboard-list-item">
                                        <div>
                                            <strong>{log.source} — {log.status}</strong>
                                            <p>Fetched: {log.recordsFetched} • Saved: {log.recordsSaved} • Started: {log.startedAt}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}

export default function AdminPage() {
    return (
        <ProtectedRoute allowedRoles={["ADMIN"]}>
            <AdminContent />
        </ProtectedRoute>
    );
}
