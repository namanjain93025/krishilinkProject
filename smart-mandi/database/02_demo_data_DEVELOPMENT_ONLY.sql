-- ============================================================
-- DEVELOPMENT / DEMONSTRATION DATA ONLY - DO NOT USE IN PRODUCTION
-- ============================================================
-- These providers and warehouses are fictional. Names start with
-- "[DEMO]" and phone numbers start with "DEMO-" so the frontend shows
-- them as demo records and disables calling. Rates and capacities are
-- illustrative placeholders, not real quotations or availability.
-- Locations are around Indore, MP (the app's default location).
-- Safe to re-run: each insert is skipped if the record already exists.

INSERT INTO transport_providers
    (provider_name, phone_number, vehicle_type, capacity_quintals, cost_per_km, latitude, longitude, active)
SELECT * FROM (
    SELECT '[DEMO] Pickup Provider A' AS n, 'DEMO-0001' AS p, 'PICKUP' AS v, 15.00 AS c, 18.00 AS r, 22.7310 AS la, 75.8650 AS lo, b'1' AS a
    UNION ALL SELECT '[DEMO] Mini Truck Provider B', 'DEMO-0002', 'MINI_TRUCK', 25.00, 24.00, 22.7000, 75.8400, b'1'
    UNION ALL SELECT '[DEMO] Tractor Trolley Provider C', 'DEMO-0003', 'TRACTOR_TROLLEY', 40.00, 30.00, 22.7600, 75.9000, b'1'
    UNION ALL SELECT '[DEMO] Truck Provider D', 'DEMO-0004', 'TRUCK', 100.00, 45.00, 22.6900, 75.8700, b'1'
    UNION ALL SELECT '[DEMO] Mini Truck Provider E', 'DEMO-0005', 'MINI_TRUCK', 30.00, 26.00, 22.9600, 76.0500, b'1'
    UNION ALL SELECT '[DEMO] Inactive Pickup Provider F', 'DEMO-0006', 'PICKUP', 12.00, 15.00, 22.7200, 75.8600, b'0'
) demo
WHERE NOT EXISTS (
    SELECT 1 FROM transport_providers tp WHERE tp.phone_number = demo.p
);

INSERT INTO warehouses
    (warehouse_name, phone_number, warehouse_type, available_capacity_quintals, capacity_updated_on, storage_rate, latitude, longitude, active)
SELECT * FROM (
    SELECT '[DEMO] General Warehouse A' AS n, 'DEMO-1001' AS p, 'GENERAL' AS t, 500.00 AS cap, CURDATE() AS upd, 2.00 AS r, 22.7400 AS la, 75.8800 AS lo, b'1' AS a
    UNION ALL SELECT '[DEMO] General Warehouse B', 'DEMO-1002', 'GENERAL', NULL, NULL, 1.50, 22.6800, 75.8200, b'1'
    UNION ALL SELECT '[DEMO] Cold Storage C', 'DEMO-1003', 'COLD_STORAGE', 300.00, CURDATE(), 4.00, 22.7700, 75.9200, b'1'
    UNION ALL SELECT '[DEMO] Cold Storage D (outdated capacity)', 'DEMO-1004', 'COLD_STORAGE', 800.00, DATE_SUB(CURDATE(), INTERVAL 90 DAY), 3.50, 22.7100, 75.8000, b'1'
    UNION ALL SELECT '[DEMO] General Warehouse E (small)', 'DEMO-1005', 'GENERAL', 10.00, CURDATE(), 1.00, 22.7250, 75.8500, b'1'
) demo
WHERE NOT EXISTS (
    SELECT 1 FROM warehouses w WHERE w.phone_number = demo.p
);

-- General demo warehouses accept every commodity already in the database.
INSERT IGNORE INTO warehouse_commodities (warehouse_id, commodity_id)
SELECT w.id, c.id
FROM warehouses w
CROSS JOIN commodities c
WHERE w.phone_number IN ('DEMO-1001', 'DEMO-1002', 'DEMO-1005');

-- Cold storage demo warehouses accept perishable commodities only.
INSERT IGNORE INTO warehouse_commodities (warehouse_id, commodity_id)
SELECT w.id, c.id
FROM warehouses w
JOIN commodities c
  ON LOWER(c.name) IN ('onion', 'potato', 'tomato', 'apple', 'banana', 'grapes', 'orange', 'garlic', 'cabbage', 'cauliflower')
WHERE w.phone_number IN ('DEMO-1003', 'DEMO-1004');
