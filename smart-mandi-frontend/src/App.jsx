import { AppStateProvider } from "./context/AppState";
import { useHashRoute } from "./hooks/useHashRoute";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ToastViewport from "./components/ToastViewport";
import Home from "./pages/Home";
import FindMandiPage from "./pages/FindMandiPage";
import ForecastPage from "./pages/ForecastPage";
import SellWaitPage from "./pages/SellWaitPage";
import TransportPage from "./pages/TransportPage";
import WarehousingPage from "./pages/WarehousingPage";

const PAGES = {
    home: Home,
    "find-mandi": FindMandiPage,
    forecast: ForecastPage,
    "sell-wait": SellWaitPage,
    transport: TransportPage,
    warehousing: WarehousingPage
};

function App() {
    const route = useHashRoute();
    const Page = PAGES[route] || Home;

    return (
        <AppStateProvider>
            <div className="app-layout">
                <Navbar key={`nav-${route}`} activeRoute={route} />
                <main id="main-content" className="app-main-content" key={route}>
                    <div className="page-transition">
                        <Page />
                    </div>
                </main>
                <Footer />
                <ToastViewport />
            </div>
        </AppStateProvider>
    );
}

export default App;
