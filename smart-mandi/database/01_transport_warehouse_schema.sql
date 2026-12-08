-- Smart Mandi: transportation and warehousing tables.
-- Non-destructive: only creates tables that do not already exist.
-- Existing tables (mandis, commodities, crop_prices, ...) are not touched.
-- Hibernate (ddl-auto=update) creates the same tables automatically;
-- run this script manually if you prefer explicit setup.

CREATE TABLE IF NOT EXISTS transport_providers (
    id                BIGINT        NOT NULL AUTO_INCREMENT,
    provider_name     VARCHAR(150)  NOT NULL,
    phone_number      VARCHAR(30)   NOT NULL,
    vehicle_type      VARCHAR(30)   NOT NULL,   -- MINI_TRUCK | PICKUP | TRACTOR_TROLLEY | TRUCK
    capacity_quintals DECIMAL(10,2) NOT NULL,
    cost_per_km       DECIMAL(10,2) NOT NULL,   -- rupees per km
    latitude          DOUBLE        NOT NULL,
    longitude         DOUBLE        NOT NULL,
    active            BIT(1)        NOT NULL DEFAULT b'1',
    PRIMARY KEY (id),
    INDEX idx_transport_active (active)
);

CREATE TABLE IF NOT EXISTS warehouses (
    id                          BIGINT        NOT NULL AUTO_INCREMENT,
    warehouse_name              VARCHAR(150)  NOT NULL,
    phone_number                VARCHAR(30)   NOT NULL,
    warehouse_type              VARCHAR(30)   NOT NULL,   -- GENERAL | COLD_STORAGE
    available_capacity_quintals DECIMAL(12,2) NULL,       -- NULL = unknown
    capacity_updated_on         DATE          NULL,       -- NULL = unknown
    storage_rate                DECIMAL(10,2) NOT NULL,   -- rupees per quintal per day
    latitude                    DOUBLE        NOT NULL,
    longitude                   DOUBLE        NOT NULL,
    active                      BIT(1)        NOT NULL DEFAULT b'1',
    PRIMARY KEY (id),
    INDEX idx_warehouse_active (active)
);

CREATE TABLE IF NOT EXISTS warehouse_commodities (
    warehouse_id BIGINT NOT NULL,
    commodity_id BIGINT NOT NULL,
    PRIMARY KEY (warehouse_id, commodity_id),
    CONSTRAINT fk_wc_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses (id),
    CONSTRAINT fk_wc_commodity FOREIGN KEY (commodity_id) REFERENCES commodities (id)
);
