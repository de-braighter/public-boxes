-- SpecYard Zero-Downtime Expand Migration Template
-- Phase: EXPAND (additive, backwards-compatible with currently running N-1 application instances)

BEGIN;
SET LOCAL lock_timeout = '2s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE example_orders
  ADD COLUMN IF NOT EXISTS settlement_currency VARCHAR(3);

COMMIT;

-- Note: Run CREATE INDEX CONCURRENTLY outside an explicit transaction block:
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_example_orders_currency ON example_orders (settlement_currency);
