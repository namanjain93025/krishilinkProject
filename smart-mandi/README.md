# Smart Mandi

Smart Mandi helps farmers decide **where** and **when** to sell:

**Select crop & location → Find best mandi → Forecast prices → Sell or Wait → Transportation / Warehousing**

| Part | Path | Stack |
|---|---|---|
| Backend | `smart-mandi/` | Java 17, Spring Boot, Spring Data JPA, MySQL 8 |
| Frontend | `smart-mandi-frontend/` | React 19 (Vite), Axios, Leaflet, Recharts, Lucide React, plain CSS |

No new dependencies were added. No authentication, payments, booking or tracking.

---

## Setup

### 1. Database

```sql
CREATE DATABASE smart_mandi;
```

Hibernate (`ddl-auto=update`) creates/updates tables at startup. To create the new tables explicitly
(non-destructive, existing tables and price history untouched):

```bash
mysql -u <user> -p smart_mandi < smart-mandi/database/01_transport_warehouse_schema.sql
```

Optional **development-only** demo data (fictional; names start with `[DEMO]`, phones with `DEMO-`).
Run it after commodities exist, never in production:

```bash
mysql -u <user> -p smart_mandi < smart-mandi/database/02_demo_data_DEVELOPMENT_ONLY.sql
```

### 2. Backend

Credentials are read from environment variables (no secrets in `application.properties`):

| Variable | Default | Purpose |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/smart_mandi` | JDBC URL |
| `DB_USERNAME` | `root` | DB user |
| `DB_PASSWORD` | *(empty)* | DB password |
| `AGMARKNET_API_KEY` | *(empty)* | data.gov.in key for scheduled price sync |
| `FRONTEND_URL` | `http://localhost:5173` | Allowed CORS origin |

```bash
cd smart-mandi
export DB_USERNAME=... DB_PASSWORD=... AGMARKNET_API_KEY=...
./mvnw spring-boot:run        # http://localhost:8080
./mvnw test                   # needs a reachable MySQL (context-load test)
```

### 3. Frontend

```bash
cd smart-mandi-frontend
cp .env.example .env          # VITE_API_BASE_URL=http://localhost:8080/api
npm install
npm run dev                   # http://localhost:5173
npm run lint && npm run build
```

---

## API

### Existing (unchanged contracts)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/commodities`, `/api/commodities/varieties`, `/api/commodities/grades` | Crop dropdowns |
| GET | `/api/recommendations` | Mandis ranked by estimated net revenue |
| GET | `/api/mandis/nearby`, `/api/mandis/nearby/prices` | Nearby mandis |
| GET | `/api/mandis/{mandiId}/route` | OSRM road route |
| GET | `/api/forecast` | 1–7 day forecast (Linear Regression / Moving Average). **Additive:** response now also contains `historicalPrices` (`[{date, price}]`), the real aggregated daily prices the model used, so the chart never invents history |
| POST | `/api/sell-wait` | `SELL_NOW` / `WAIT` / `HOLD` / `INSUFFICIENT_DATA` |

### New

**`GET /api/transport/options`**

| Param | Required | Notes |
|---|---|---|
| `latitude`, `longitude` | yes | Farmer pickup location |
| `mandiId` | yes | Destination mandi |
| `quantity` | yes | Quintals, > 0 and ≤ 100000 |
| `radius` | no (50) | Provider search radius, km (> 0, ≤ 200) |
| `vehicleType` | no | `MINI_TRUCK`, `PICKUP`, `TRACTOR_TROLLEY`, `TRUCK` |

```text
requiredTrips   = ceil(quantity / vehicle capacity)
estimatedCost   = OSRM road distance × 2 × cost per km × requiredTrips   (round trip)
costPerQuintal  = estimatedCost / quantity
```

BigDecimal, HALF_UP to 2 decimals. Sorted by estimated cost (then provider distance). The cheapest option has
`lowestCost=true`. Pickup charges, tolls and loading/unloading are **not** included.

**`GET /api/warehouses/nearby`**

| Param | Required | Notes |
|---|---|---|
| `latitude`, `longitude` | yes | Farmer location |
| `commodity` | yes | Must exist in `commodities` |
| `quantity` | yes | Quintals, > 0 and ≤ 100000 |
| `days` | no (7) | Storage duration, 1–90 |
| `radius` | no (50) | km (> 0, ≤ 200) |
| `warehouseType` | no | `GENERAL`, `COLD_STORAGE` |

```text
dailyStorageCost = quantity × storage rate per quintal per day
totalStorageCost = dailyStorageCost × days
```

Only active warehouses linked to the commodity in `warehouse_commodities` are returned, sorted by total cost.
Capacity handling:

- Capacity reported within the last 30 days and ≥ quantity → `AVAILABLE` (reported, not reserved).
- Capacity reported within 30 days but < quantity → excluded (count in `excludedForInsufficientCapacity`).
- Capacity missing or older than 30 days → `CONFIRMATION_REQUIRED`, never shown as guaranteed.

Example: 20 quintals at ₹2/quintal/day → `dailyStorageCost = ₹40`; 7 days → `₹280`.

---

## Database changes

Only three new tables (see `database/01_transport_warehouse_schema.sql`):

- `transport_providers` — provider name, phone, vehicle type, capacity (qtl), cost per km, location, active
- `warehouses` — name, phone, type, available capacity (nullable), capacity updated date (nullable), storage rate, location, active
- `warehouse_commodities` — warehouse ↔ commodity join

Existing tables (`commodities`, `crop_prices`, `mandis`, `states`, `districts`, `sync_logs`) are not modified.

---

## Frontend features

- Six pages with hash routing (no router dependency): Home, Find Mandi, Price Forecast, Sell or Wait, Transportation, Warehousing.
- Shared React context (`src/context/AppState.jsx`) carries location, crop, quantity, selected mandi, transport estimate and storage cost between pages. Results are marked stale and dimmed when relevant inputs change.
- Find Mandi: sort (net revenue, price, distance, transport cost), distance filter, positive-net filter, expandable cost breakdown, revenue bar compared with the top mandi, actions for route, forecast, sell-or-wait, transport and warehouses.
- Forecast: chart of real observed daily prices plus dashed predictions (toggle history), KPIs, daily table.
- Sell or Wait: existing result view with revenue comparison; storage cost can come from a warehouse.
- Transportation: pickup location, destination mandi, quantity, radius, vehicle filter, sorting, map with provider markers, lowest-cost highlight, saving vs. default estimate. **Use this estimate** replaces (never adds to) the default transport cost on that mandi's card, only while mandi, quantity and location match.
- Warehousing: commodity, quantity, radius, type filter, duration slider/presets (costs refresh from the backend), map, capacity status, **Use Storage Cost in Sell-or-Wait** (passes `dailyStorageCost`).
- Toasts, loading skeletons, empty/error states, responsive layouts (mobile menu under 1080 px).
- Demo records show a "Demo data" badge and no call button.

---

## Modified / added files

Backend
- `src/main/resources/application.properties` — credentials via env vars
- `dto/ForecastResponse.java`, `service/PriceForecastService.java` — additive `historicalPrices`
- New: `entity/TransportProvider.java`, `entity/Warehouse.java`, `enums/{VehicleType,WarehouseType,CapacityStatus}.java`,
  `repository/{TransportProviderRepository,WarehouseRepository}.java`, `service/{TransportService,WarehouseService}.java`,
  `controller/{TransportController,WarehouseController}.java`, DTOs (`TransportOption*`, `Warehouse*`, `Nearby*View`, `HistoricalPricePoint`)
- New: `database/01_transport_warehouse_schema.sql`, `database/02_demo_data_DEVELOPMENT_ONLY.sql`
- New tests: `service/TransportServiceTest.java`, `service/WarehouseServiceTest.java`

Frontend
- `App.jsx`, `main.jsx`, `index.html`, `styles/global.css` (palette), new `styles/app.css`
- New: `context/AppState.jsx`, `hooks/useHashRoute.js`, `api/{transportApi,warehouseApi}.js`, `utils/contact.js`
- New pages: `FindMandiPage`, `ForecastPage`, `SellWaitPage`, `TransportPage`, `WarehousingPage`; `Home.jsx` rewritten as landing page
- New components: `PageHeader`, `SelectionBar`, `Skeleton`, `ToastViewport`, `LocationsMap`, `ContactButton`, `navigation.js`
- Updated: `Navbar`, `Footer`, `MandiCard`, `RecommendationList`, `ForecastChart`, `CropForm`, `ForecastForm`, `SellWaitForm`
- Removed (replaced): `HeroSection`, `HowItWorks`, `Loader`
- Images in `src/assets/images/` (Unsplash)

---

## Test results (local run)

| Check | Result |
|---|---|
| `./mvnw test` (with local MySQL) | 37 tests, 0 failures, 0 errors (includes 6 new transport/warehouse tests) |
| `npm run lint` (oxlint) | 0 warnings, 0 errors |
| `npm run build` | Success (Vite warns the JS bundle is > 500 kB) |
| Smoke test, MySQL 8 + local test rows | `/api/recommendations`, `/api/forecast` (21 `historicalPrices`), `/api/sell-wait` (`WAIT`), `/api/transport/options` (5 options, cheapest 1 trip ₹2,141.40 for 35.69 km × 2 × ₹30), invalid quantity → HTTP 400, `/api/warehouses/nearby` (20 qtl × ₹2 = ₹40/day, ₹280/7 days; 1 excluded for capacity; unknown/outdated capacity → `CONFIRMATION_REQUIRED`) |
| Demo SQL re-run | Idempotent (no duplicate rows) |
| Browser check (desktop 1366 px, mobile 390 px) | All six pages render; transport estimate replaces default cost on mandi card; storage cost transfers to Sell-or-Wait |

The smoke test used a few local-only commodity/mandi/price rows; they are not part of the repository.

## Limitations

- Transport and storage figures are estimates. Real fares, tolls, loading, and warehouse availability must be confirmed with the provider.
- The repository ships no real provider or warehouse data. The demo SQL is fictional and for development only.
- Provider/warehouse search uses straight-line distance (MySQL `ST_Distance_Sphere`); only the mandi trip uses OSRM road distance.
- Public OSRM can be slow or unavailable; transport options then return an error.
- Forecasts need at least 14 recent daily prices and are statistical estimates.
