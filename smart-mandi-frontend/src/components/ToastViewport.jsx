import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useAppState } from "../context/AppState";

const ICONS = { success: CheckCircle2, error: AlertCircle, info: Info };

function ToastViewport() {
    const { toasts, dismissToast } = useAppState();

    return (
        <div className="toast-viewport" aria-live="polite" aria-atomic="false">
            {toasts.map((toast) => {
                const Icon = ICONS[toast.type] || Info;
                return (
                    <div key={toast.id} className={`toast toast-${toast.type}`} role="status">
                        <Icon size={18} aria-hidden="true" />
                        <span>{toast.message}</span>
                        <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss notification">
                            <X size={14} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}

export default ToastViewport;
