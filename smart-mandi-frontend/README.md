# Smart Mandi — React Frontend

> Full setup, new Transportation/Warehousing APIs, database changes and test results: see [`../smart-mandi/README.md`](../smart-mandi/README.md).

An intelligent agricultural market recommendation and road transit optimization frontend for Indian farmers.

The Smart Mandi platform helps farmers identify the most financially beneficial mandi (agricultural market yard) to sell their crops by weighing latest commodity modal prices against real-world road distances and round-trip transportation expenses.

---

## Technology Stack

- **Framework:** React.js 19 (Vite)
- **Language:** JavaScript (JSX)
- **Styling:** Plain CSS with CSS Custom Properties (Light Agricultural Design System)
- **HTTP Client:** Axios (centralized configuration, timeout handling, error extraction)
- **Mapping & GIS:** Leaflet.js & React Leaflet with OpenStreetMap tiles
- **Charts & Visualizations:** Recharts
- **Icons:** Lucide React
- **Location Services:** Browser Geolocation API + Manual Coordinates + Interactive Map Selection

---

## Architecture & Folder Structure

```text
smart-mandi-frontend/
├── public/
├── src/
│   ├── api/
│   │   ├── axiosConfig.js       # Centralized Axios instance with base URL & 60s timeout
│   │   ├── commodityApi.js      # APIs for commodities, varieties, and grades
│   │   ├── mandiApi.js          # APIs for recommendations, routes, and nearby mandis
│   │   ├── forecastApi.js       # API for 1-7 day statistical price forecasting
│   │   └── sellWaitApi.js       # API for Sell-or-Wait financial evaluation
│   │
│   ├── components/
│   │   ├── Navbar.jsx               # Header with brand icon, tagline, navigation
│   │   ├── HeroSection.jsx          # Hero banner with CTAs and 3 feature cards
│   │   ├── LocationSelector.jsx     # GPS detection, manual coordinates, preset, map hint
│   │   ├── CropForm.jsx             # Dependent dropdowns, quantities, radius, cost/km
│   │   ├── RecommendationSummary.jsx# Top recommended mandi, net revenue advantage
│   │   ├── RecommendationList.jsx   # Stack of ranked mandi cards
│   │   ├── MandiCard.jsx            # Financial breakdown, travel details, actions
│   │   ├── MandiMap.jsx             # Interactive Leaflet map, custom pins, popups, route
│   │   ├── MapController.jsx        # Smart viewport bounding without jitter
│   │   ├── ForecastForm.jsx         # Mandi, commodity, variety, and 1-7 day selector
│   │   ├── ForecastSummary.jsx      # KPI cards, model info, validation MAE, volatility
│   │   ├── ForecastChart.jsx        # Recharts observed vs predicted price line chart
│   │   ├── DailyForecastTable.jsx   # Responsive daily predicted price breakdown table
│   │   ├── SellWaitForm.jsx         # Mandi, crop, quantity, storage cost, max wait days
│   │   ├── SellWaitResult.jsx       # Decision card (SELL_NOW / WAIT / HOLD / INSUFFICIENT_DATA)
│   │   ├── RevenueComparison.jsx    # Side-by-side revenue cards and Recharts bar chart
│   │   ├── HowItWorks.jsx           # 4-step workflow, formulas, farmer advisory
│   │   ├── Loader.jsx               # Accessible animated loading spinner
│   │   ├── ErrorMessage.jsx         # Contextual error display with retry trigger
│   │   ├── EmptyState.jsx           # Friendly fallback for zero-match searches
│   │   └── Footer.jsx               # Attributions (Agmarknet, OSM, OSRM) and disclaimer
│   │
│   ├── pages/
│   │   └── Home.jsx                 # Central page coordinating state and workflows
│   │
│   ├── utils/
│   │   ├── formatters.js            # INR currency, distance, duration, and date formatters
│   │   └── validators.js            # Coordinate, quantity, radius, and rate validators
│   │
│   ├── styles/
│   │   └── global.css               # Agricultural design tokens and responsive layout
│   │
│   ├── App.jsx                      # Root application wrapper
│   └── main.jsx                     # Application entry point with Leaflet CSS
│
├── .env                             # Active local environment variables
├── .env.example                     # Reference environment configuration
├── .gitignore
├── index.html                       # Semantic HTML5 template
├── package.json
├── vite.config.js
└── README.md
```

---

## Prerequisites

- **Node.js:** v18.0.0 or higher (v20+ recommended)
- **npm:** v9.0.0 or higher
- **Backend:** Spring Boot backend running on `http://localhost:8080` (Java 21, MySQL 8.x)

---

## Installation & Setup

1. Navigate to the frontend directory:

```bash
cd smart-mandi-frontend
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:

Ensure `.env` exists with the backend API base URL:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

*(See `.env.example` for reference)*

---

## Running the Application

### 1. Start the Spring Boot Backend

From the backend project directory (`smart-mandi/`):

```bash
mvn spring-boot:run
```

Ensure MySQL is running and the database `smart_mandi` is created and populated with mandis and commodity prices. The backend runs on `http://localhost:8080`.

### 2. Start the React Frontend

From `smart-mandi-frontend/`:

```bash
npm run dev
```

Open your browser at `http://localhost:5173`.

---

## Available Scripts

- `npm run dev` — Starts the local Vite development server with Hot Module Replacement (HMR).
- `npm run build` — Bundles and optimizes the production build in the `dist/` directory.
- `npm run preview` — Locally previews the generated production build.
- `npm run lint` — Runs `oxlint` to enforce code quality, clean imports, and React best practices.

---

## REST API Endpoint Summary

All calls route through the Spring Boot backend (`http://localhost:8080/api`):

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/commodities` | `GET` | Fetches available commodities for the primary dropdown |
| `/api/commodities/varieties?commodity={}` | `GET` | Fetches varieties for the selected commodity |
| `/api/commodities/grades?commodity={}&variety={}` | `GET` | Fetches grades for the selected commodity & variety |
| `/api/recommendations` | `GET` | Calculates ranked mandis based on location, crop, quantity, and transport rate |
| `/api/mandis/{mandiId}/route?latitude={}&longitude={}` | `GET` | Retrieves OSRM road route geometry, road distance, and travel duration |
| `/api/mandis/nearby` | `GET` | Retrieves mandis based on straight-line radius |
| `/api/mandis/nearby/prices` | `GET` | Retrieves nearby mandis with commodity modal prices |
| `/api/forecast` | `GET` | Generates 1–7 day statistical price forecast (Linear Regression / Moving Average) |
| `/api/sell-wait` | `POST` | Evaluates SELL_NOW, WAIT, HOLD, or INSUFFICIENT_DATA using forecast and storage costs |
| `/api/transport/options` | `GET` | Nearby transport providers with round-trip cost estimates to a mandi |
| `/api/warehouses/nearby` | `GET` | Compatible nearby warehouses with daily and total storage costs |

---

## Recommendation & Financial Model

The backend computes the following economic metrics displayed on the frontend:

```text
Gross Revenue = Modal Price × Crop Quantity

Transportation Cost = 2 × Road Distance × Cost Per Km  (Estimated Round Trip)

Estimated Net Revenue = Gross Revenue − Transportation Cost
```

- **Ranking Priority:**
  1. Highest Estimated Net Revenue
  2. Shortest Road Distance (tie-breaker)
  3. Mandi ID (final tie-breaker)
- The mandi marked `recommended: true` receives distinct visual prominence and the Best Recommendation badge.
- Action buttons allow instant road route display on the map or opening Google Maps turn-by-turn navigation in a new tab:
  `https://www.google.com/maps/dir/?api=1&destination={latitude},{longitude}&travelmode=driving&dir_action=navigate`

---

## Production Deployment

### Building for Production

```bash
npm run build
```

This generates optimized static HTML, CSS, and JS assets inside `dist/`.

### Deployment Platforms (Vercel, Netlify, Cloudflare Pages)

1. Set the **Build Command** to `npm run build`.
2. Set the **Output Directory** to `dist`.
3. Set the environment variable:
   - `VITE_API_BASE_URL` = `<YOUR_HOSTED_SPRING_BOOT_API_URL>/api`
4. In the Spring Boot backend, set the environment variable:
   - `FRONTEND_URL` = `<YOUR_DEPLOYED_FRONTEND_ORIGIN>` (e.g. `https://smart-mandi.vercel.app`) to permit CORS requests.

---

## Known Backend Limitations & UI Handling

1. **Approximate Coordinates:** Some mandi locations in the database reflect town centers or approximate market yards rather than exact entry gates. The UI displays an advisory prompting farmers to verify gates locally.
2. **Recent Window Prices:** Agricultural prices reflect recent 7-day windows synchronized from AGMARKNET. The actual arrival date returned by the backend is displayed without substituting today's date.
3. **OSRM Availability:** If public OSRM servers experience temporary downtime, the frontend displays a non-blocking route advisory without wiping recommendation cards.
4. **Regional Coverage:** Current primary dataset coverage centers around Madhya Pradesh and adjacent agricultural belts.
