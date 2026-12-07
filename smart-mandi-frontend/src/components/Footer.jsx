import { Sprout } from "lucide-react";

const CURRENT_YEAR = new Date().getFullYear();

function Footer() {
    return (
        <footer className="app-footer" id="about">
            <div className="footer-content">
                <div className="footer-brand-section">
                    <div className="footer-brand-header">
                        <Sprout className="footer-brand-icon" size={24} aria-hidden="true" />
                        <span className="footer-brand-title">Smart Mandi</span>
                    </div>
                    <p className="footer-brand-desc">
                        An intelligent agricultural market recommendation platform designed to assist Indian farmers in making financially optimal decisions for selling crops by balancing market prices and real road transit costs.
                    </p>
                </div>

                <div className="footer-attribution-section">
                    <h4 className="footer-subtitle">Data & Service Attributions</h4>
                    <ul className="footer-list">
                        <li>
                            <strong>Market Prices:</strong> Synchronized via AGMARKNET (Government of India Open Data Platform).
                        </li>
                        <li>
                            <strong>Map Cartography:</strong> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors.
                        </li>
                        <li>
                            <strong>Routing & Distances:</strong> Powered by the Open Source Routing Machine (<a href="https://project-osrm.org/" target="_blank" rel="noopener noreferrer">OSRM</a>).
                        </li>
                    </ul>
                </div>
            </div>

            <div className="footer-bottom-bar">
                <p className="footer-disclaimer">
                    <strong>Disclaimer:</strong> Estimated net revenues and transportation expenses are projections intended for decision guidance. Smart Mandi does not guarantee auction prices, vehicle availability, or market admittance.
                </p>
                <p className="footer-copyright">
                    Smart Mandi &copy; {CURRENT_YEAR} • Agricultural Decision Support System
                </p>
            </div>
        </footer>
    );
}

export default Footer;
