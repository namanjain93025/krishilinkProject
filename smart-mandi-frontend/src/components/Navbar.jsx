import { Sprout } from "lucide-react";

function Navbar() {
    const scrollToSection = (e, sectionId) => {
        e.preventDefault();
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <header className="navbar-header">
            <nav className="navbar-container" aria-label="Main Navigation">
                <a href="#home" className="navbar-brand" onClick={(e) => scrollToSection(e, "home")}>
                    <div className="brand-icon-wrapper" aria-hidden="true">
                        <Sprout className="brand-icon" size={28} />
                    </div>
                    <div className="brand-text">
                        <span className="brand-title">Smart Mandi</span>
                        <span className="brand-tagline">Better Markets. Better Returns.</span>
                    </div>
                </a>

                <ul className="navbar-links">
                    <li>
                        <a href="#home" onClick={(e) => scrollToSection(e, "home")}>
                            Home
                        </a>
                    </li>
                    <li>
                        <a href="#find-mandis" onClick={(e) => scrollToSection(e, "find-mandis")}>
                            Find Best Mandi
                        </a>
                    </li>
                    <li>
                        <a href="#price-forecast" onClick={(e) => scrollToSection(e, "price-forecast")}>
                            Price Forecast
                        </a>
                    </li>
                    <li>
                        <a href="#sell-wait" onClick={(e) => scrollToSection(e, "sell-wait")}>
                            Sell or Wait
                        </a>
                    </li>
                    <li>
                        <a href="#how-it-works" onClick={(e) => scrollToSection(e, "how-it-works")}>
                            How It Works
                        </a>
                    </li>
                </ul>
            </nav>
        </header>
    );
}

export default Navbar;
