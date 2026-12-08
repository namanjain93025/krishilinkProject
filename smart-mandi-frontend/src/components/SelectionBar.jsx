import { MapPin, Sprout, Package, Store, Truck, Warehouse } from "lucide-react";
import { useAppState } from "../context/AppState";

// Shows the selections carried between modules so farmers always see their context
function SelectionBar() {
    const { farmerLocation, submittedSearch, selectedMandi, transportSelection, storageCostSource } = useAppState();

    const items = [
        farmerLocation && {
            Icon: MapPin,
            label: "Location",
            value: `${Number(farmerLocation.latitude).toFixed(3)}, ${Number(farmerLocation.longitude).toFixed(3)}`
        },
        submittedSearch?.commodity && {
            Icon: Sprout,
            label: "Crop",
            value: [submittedSearch.commodity, submittedSearch.variety].filter(Boolean).join(" · ")
        },
        submittedSearch?.quantity && { Icon: Package, label: "Quantity", value: `${submittedSearch.quantity} qtl` },
        selectedMandi && { Icon: Store, label: "Mandi", value: selectedMandi.marketName },
        transportSelection && { Icon: Truck, label: "Transport", value: transportSelection.providerName },
        storageCostSource && { Icon: Warehouse, label: "Storage", value: storageCostSource.warehouseName }
    ].filter(Boolean);

    if (items.length === 0) return null;

    return (
        <div className="selection-bar" aria-label="Current selections">
            {items.map(({ Icon, label, value }) => (
                <span key={label} className="selection-chip">
                    <Icon size={14} aria-hidden="true" />
                    <span className="selection-chip-label">{label}</span>
                    <strong>{value}</strong>
                </span>
            ))}
        </div>
    );
}

export default SelectionBar;
