import { Sprout } from "lucide-react";
import { NAV_ITEMS } from "./navigation";

function Footer() {
    return (
        <footer className="site-footer">
            <div className="site-footer-inner">
                <div className="site-footer-brand">
                    <span className="site-brand-mark"><Sprout size={18} aria-hidden="true" /></span>
                    <div>
                        <strong>Smart Mandi</strong>
                        <p>Compare mandis, forecast prices and plan transport and storage before you sell.</p>
                    </div>
                </div>
                <nav className="site-footer-links" aria-label="Footer">
                    {NAV_ITEMS.map(({ route, label }) => (
                        <a key={route} href={`#/${route}`}>{label}</a>
                    ))}
                </nav>
                <div className="site-footer-notes">
                    <p>Prices: Agmarknet (data.gov.in). Maps: &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors. Road distances: <a href="https://project-osrm.org/" target="_blank" rel="noopener noreferrer">OSRM</a>. Photos: Unsplash.</p>
                    <p>All revenues, forecasts and costs are estimates. Confirm prices, fares and storage space directly before acting.</p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
