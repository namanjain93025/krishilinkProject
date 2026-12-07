import { Home, MapPinned, TrendingUp, Scale, Truck, Warehouse } from "lucide-react";

export const NAV_ITEMS = [
    { route: "home", label: "Home", Icon: Home },
    { route: "find-mandi", label: "Find Mandi", Icon: MapPinned },
    { route: "forecast", label: "Price Forecast", Icon: TrendingUp },
    { route: "sell-wait", label: "Sell or Wait", Icon: Scale },
    { route: "transport", label: "Transportation", Icon: Truck },
    { route: "warehousing", label: "Warehousing", Icon: Warehouse }
];

export const WORKFLOW_STEPS = NAV_ITEMS.slice(1);
